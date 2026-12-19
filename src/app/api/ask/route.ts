import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import { ASK_MODEL, ASK_PER_HOUR, ASK_SYSTEM, askDailyCap, askEnabled } from "@/lib/ask/config";
import { siteContext } from "@/lib/ask/context";
import { SITE } from "@/lib/site";

/*
 * POST { question, history? } → a plain-text stream of the answer (Markdown).
 * Limits: ASK_PER_HOUR per visitor (IP hash, never stored in clear), a daily cap across everyone,
 * short questions and answers. Each question and answer is logged in "questions" (no IP) for /admin/questions.
 */

const Body = z.object({
  question: z.string().trim().min(3, "Ask a slightly longer question.").max(500, "Keep the question under 500 characters."),
  history: z
    .array(z.object({ q: z.string().max(500), a: z.string().max(2000) }))
    .max(2)
    .optional(),
});

const json = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const client = new Anthropic({ maxRetries: 1, timeout: 60_000 });

export async function POST(req: Request) {
  if (!askEnabled()) return json(404, "Not available.");
  let parsed;
  try {
    parsed = Body.safeParse(await req.json());
  } catch {
    return json(400, "Send a question.");
  }
  if (!parsed.success) return json(400, parsed.error.issues[0]?.message ?? "Send a question.");
  const { question, history = [] } = parsed.data;

  const db = await getDb().catch(() => null);
  if (!db) return json(503, `This isn't available right now. You can email ${SITE.email}.`);
  if (!(await underLimit("ask", ASK_PER_HOUR))) {
    return json(429, `That's ${ASK_PER_HOUR} questions this hour, the limit. Try again later, or email ${SITE.email}.`);
  }
  const day = new Date().toISOString().slice(0, 10);
  const counter = await db
    .collection<{ _id: string; n: number }>("askdaily")
    .findOneAndUpdate({ _id: day }, { $inc: { n: 1 } }, { upsert: true, returnDocument: "after" });
  if ((counter?.n ?? 0) > askDailyCap()) {
    return json(429, `Lots of questions today, so it's paused until tomorrow. You can email ${SITE.email}.`);
  }

  const context = await siteContext();
  const messages: Anthropic.MessageParam[] = [
    ...history.flatMap((h): Anthropic.MessageParam[] => [
      { role: "user", content: h.q },
      { role: "assistant", content: h.a },
    ]),
    { role: "user", content: question },
  ];

  const stream = client.messages.stream({
    model: ASK_MODEL,
    max_tokens: 2000,
    thinking: { type: "adaptive" },
    output_config: { effort: "low" },
    system: [{ type: "text", text: `${ASK_SYSTEM}\n\n<site_content>\n${context}\n</site_content>`, cache_control: { type: "ephemeral" } }],
    messages,
  });

  const enc = new TextEncoder();
  let answer = "";
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (t: string) => {
        answer += t;
        try {
          controller.enqueue(enc.encode(t));
        } catch {
          // the visitor left; keep collecting for the log
        }
      };
      stream.on("text", send);
      let stopReason: string | null = null;
      let usage: Anthropic.Usage | undefined;
      try {
        const final = await stream.finalMessage();
        stopReason = final.stop_reason;
        usage = final.usage;
        if (final.stop_reason === "refusal") {
          send(`${answer ? "\n\n" : ""}I can't help with that one. Try a question about Hozaifa's projects or teaching.`);
        } else if (final.stop_reason === "max_tokens") {
          send("…");
        }
      } catch (err) {
        stopReason = "error";
        if (err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError) {
          send(`${answer ? "\n\n" : ""}The model is busy right now. Please try again in a minute.`);
        } else if (!(err instanceof Anthropic.APIUserAbortError)) {
          console.error("ask failed", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          send(`${answer ? "\n\n" : ""}Something went wrong. Please try again, or email ${SITE.email}.`);
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed by a cancel
        }
        await db
          .collection("questions")
          .insertOne({
            question,
            answer,
            followUp: history.length > 0,
            stopReason,
            model: ASK_MODEL,
            inputTokens: usage?.input_tokens,
            cacheReadTokens: usage?.cache_read_input_tokens ?? undefined,
            outputTokens: usage?.output_tokens,
            createdAt: new Date(),
          })
          .catch(() => {});
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
