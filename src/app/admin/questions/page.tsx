import type { Metadata } from "next";
import type { ObjectId } from "mongodb";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import { askDailyCap, askEnabled } from "@/lib/ask/config";

export const metadata: Metadata = { title: "Questions · Admin", robots: { index: false, follow: false } };

type QuestionDoc = {
  _id: ObjectId;
  question: string;
  answer: string;
  followUp: boolean;
  stopReason: string | null;
  inputTokens?: number;
  cacheReadTokens?: number;
  outputTokens?: number;
  createdAt: Date;
};

export default function QuestionsPage() {
  return (
    <AdminShell tab="questions" title="Questions">
      <List />
    </AdminShell>
  );
}

async function List() {
  const db = await getDb();
  const qs = db ? await db.collection<QuestionDoc>("questions").find({}).sort({ createdAt: -1 }).limit(200).toArray() : [];
  const today = new Date().toISOString().slice(0, 10);
  const counter = db ? await db.collection<{ _id: string; n: number }>("askdaily").findOne({ _id: today }) : null;
  return (
    <>
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">
        {askEnabled() ? (
          <>
            What visitors asked &quot;Ask my work&quot; at <a href="/ask" className="text-feather-soft hover:underline">/ask</a>. Today:{" "}
            {counter?.n ?? 0} of {askDailyCap()} allowed. No IP addresses are stored. A question the site can&apos;t answer is a
            hint about what to add.
          </>
        ) : (
          <>Off until ANTHROPIC_API_KEY is set in Vercel (it also needs the database).</>
        )}
      </p>
      {qs.length === 0 ? (
        <p className="mt-10 text-muted">No questions yet.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {qs.map((q) => (
            <li key={q._id.toHexString()} className="rounded-2xl border border-line p-5">
              <p className="text-xs text-dim">
                {q.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC{q.followUp ? " · follow-up" : ""} ·{" "}
                {q.stopReason ?? "unfinished"}
                {q.outputTokens !== undefined ? ` · ${q.inputTokens ?? 0} in (${q.cacheReadTokens ?? 0} cached) / ${q.outputTokens} out tokens` : ""}
              </p>
              <p className="mt-2 font-medium text-starlight" dir="auto">{q.question}</p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-feather-soft">Answer</summary>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted" dir="auto">{q.answer || "(empty)"}</p>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
