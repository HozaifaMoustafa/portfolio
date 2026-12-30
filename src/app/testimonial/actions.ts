"use server";

import { z } from "zod";
import { RELATIONS } from "@/content/reviews";
import { underLimit } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { alertHozaifa } from "@/lib/email";
import type { ReviewDoc } from "@/lib/reviews-db";
import { SITE } from "@/lib/site";

export type ReviewState = { status: "idle" } | { status: "ok" } | { status: "error"; message: string; fields?: Record<string, string> };

const optional = (max: number) => z.string().trim().max(max, "This is too long.");

const schema = z.object({
  quote: z.string().trim().min(30, "Write at least one full sentence.").max(700, "Keep it under 700 characters."),
  name: z.string().trim().min(2, "Add your name.").max(80, "This is too long."),
  role: z.string().trim().min(2, "Add your job.").max(80, "This is too long."),
  org: optional(80),
  relation: z.enum(RELATIONS, { error: "Choose one." }),
  context: optional(80),
  linkedin: z
    .string()
    .trim()
    .max(200, "This is too long.")
    .transform((s) => (s && !/^https?:\/\//i.test(s) ? `https://${s}` : s))
    .refine((s) => !s || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/?#]+/i.test(s), "Use your profile link, like linkedin.com/in/your-name."),
  email: z.string().trim().max(120, "This is too long.").email("This email doesn’t look right."),
  consent: z.literal("on", { error: "Without this I can't publish it." }),
});

/** /testimonial: saved as pending, shown to Hozaifa at /admin/reviews. */
export async function sendReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  // Bots fill the hidden field or send instantly.
  if (String(form.get("website") ?? "") !== "") return { status: "ok" };
  const text = (k: string) => String(form.get(k) ?? "");
  const parsed = schema.safeParse({
    quote: text("quote"),
    name: text("name"),
    role: text("role"),
    org: text("org"),
    relation: text("relation"),
    context: text("context"),
    linkedin: text("linkedin"),
    email: text("email"),
    consent: form.get("consent"),
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Some answers need a fix.", fields };
  }
  const started = Number(form.get("started") ?? 0);
  if (!started || Date.now() - started < 3000) return { status: "error", message: "That was quick. Please check the form and send it again." };

  try {
    const db = await getDb();
    if (!db) return { status: "error", message: "The form isn't working right now. Please send me your words directly." };
    if (!(await underLimit("review", 20))) return { status: "error", message: "Too many submissions from this connection. Please try again in an hour." };
    const d = parsed.data;
    const now = new Date();
    await db.collection<Omit<ReviewDoc, "_id">>("reviews").insertOne(
      {
        quote: d.quote,
        name: d.name,
        role: d.role,
        org: d.org || undefined,
        relation: d.relation,
        context: d.context || undefined,
        linkedin: d.linkedin || undefined,
        email: d.email.toLowerCase(),
        lang: form.get("lang") === "ar" ? "ar" : "en",
        consentAt: now,
        createdAt: now,
        status: "pending",
      },
      { ignoreUndefined: true },
    );
    await alertHozaifa(`${d.name} wrote you a testimonial`, `${d.quote}\n\n${d.name}, ${d.role}${d.org ? `, ${d.org}` : ""} (${d.relation})\n\nPublish it or delete it: ${SITE.url}/admin/reviews`, d.email);
    return { status: "ok" };
  } catch {
    return { status: "error", message: "The form isn't working right now. Please send me your words directly." };
  }
}
