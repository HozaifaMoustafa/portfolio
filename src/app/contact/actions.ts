"use server";

import { z } from "zod";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import { alertHozaifa } from "@/lib/email";
import { SITE } from "@/lib/site";
import type { MessageDoc } from "@/lib/inbox";

export type ContactState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string; fields?: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(2, "Add your name.").max(80, "Keep your name under 80 characters."),
  email: z.string().trim().email("Enter a valid email, so I can reply.").max(120),
  message: z.string().trim().min(10, "Write a little more.").max(4000, "Keep it under 4,000 characters."),
});

/** The contact form: saved to "messages" (shown at /admin/messages) and emailed to Hozaifa when email is on. */
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Bots fill the hidden field or send instantly.
  if (String(form.get("website") ?? "") !== "") return { status: "ok" };
  const parsed = schema.safeParse({ name: form.get("name"), email: form.get("email"), message: form.get("message") });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Some fields need a fix.", fields };
  }

  const started = Number(form.get("started") ?? 0);
  if (!started || Date.now() - started < 3000) {
    return { status: "error", message: "That was quick. Please check your message and send it again." };
  }

  const db = await getDb().catch(() => null);
  if (!db) return { status: "error", message: `The form isn't working right now. Please email ${SITE.email}.` };
  if (!(await underLimit("contact", 5))) {
    return { status: "error", message: `Too many messages from this connection. Please email ${SITE.email}.` };
  }

  const d = parsed.data;
  const res = await db.collection<Omit<MessageDoc, "_id">>("messages").insertOne({
    name: d.name,
    email: d.email.toLowerCase(),
    message: d.message,
    createdAt: new Date(),
    read: false,
    alerted: false,
  });
  const alerted = await alertHozaifa(
    `New message from ${d.name}`,
    `${d.message}\n\n— ${d.name} <${d.email}>\n\nReply to this email to answer. All messages: ${SITE.url}/admin/messages`,
    d.email,
  );
  if (alerted) await db.collection("messages").updateOne({ _id: res.insertedId }, { $set: { alerted: true } });
  return { status: "ok" };
}
