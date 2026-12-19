"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { canMailSubscribers } from "@/lib/email";
import { confirmationMail } from "@/lib/newsletter";
import type { SubscriberDoc } from "@/lib/inbox";

/*
 * Newsletter with double opt-in. A sign-up is "pending" until the person clicks the link in the
 * confirmation email and presses Confirm. Until a verified sender exists (EMAIL_FROM), no email can
 * reach subscribers, so sign-ups wait as pending and get their confirmation email later (/admin/subscribers).
 */

export type SubscribeState = { status: "idle" | "ok" | "error"; message?: string };

const Email = z.string().trim().toLowerCase().email("Enter a valid email.").max(120);

export async function subscribe(_prev: SubscribeState, form: FormData): Promise<SubscribeState> {
  if (String(form.get("website") ?? "") !== "") return { status: "ok", message: "Thanks!" };
  const parsed = Email.safeParse(form.get("email"));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const db = await getDb().catch(() => null);
  if (!db) return { status: "error", message: "Sign-ups are closed right now." };
  if (!(await underLimit("subscribe", 5))) return { status: "error", message: "Too many tries. Please try again in an hour." };

  const col = db.collection<Omit<SubscriberDoc, "_id">>("subscribers");
  const email = parsed.data;
  const existing = await col.findOne({ email });
  if (existing?.status === "confirmed") return { status: "ok", message: "You're already subscribed." };

  const doc = existing ?? { email, status: "pending" as const, token: randomBytes(24).toString("base64url"), createdAt: new Date() };
  if (!existing) await col.insertOne(doc);

  if (!canMailSubscribers()) {
    return { status: "ok", message: "You're on the list. You'll get one email to confirm when the first issue is ready." };
  }
  // Don't resend more than once every 10 minutes.
  if (existing?.invitedAt && Date.now() - existing.invitedAt.getTime() < 600_000) {
    return { status: "ok", message: "Check your inbox for the confirmation link." };
  }
  if (await confirmationMail(doc)) {
    await col.updateOne({ email }, { $set: { invitedAt: new Date() } });
    return { status: "ok", message: "Almost done: check your inbox and confirm." };
  }
  return { status: "ok", message: "You're on the list. The confirmation email is delayed; it'll arrive soon." };
}

const Token = z.string().regex(/^[A-Za-z0-9_-]{20,64}$/);

/** Confirm button on /subscribe/confirm. A button (not the link itself) so email scanners can't confirm for people. */
export async function confirmSubscription(form: FormData): Promise<void> {
  const t = Token.safeParse(form.get("t"));
  const db = await getDb().catch(() => null);
  if (!t.success || !db) redirect("/subscribe/confirm?r=invalid");
  const res = await db
    .collection<SubscriberDoc>("subscribers")
    .findOneAndUpdate({ token: t.data }, { $set: { status: "confirmed" }, $min: { confirmedAt: new Date() } });
  redirect(`/subscribe/confirm?r=${res ? "done" : "invalid"}`);
}

/** Unsubscribe button on /subscribe/unsubscribe. Deletes the address completely. */
export async function unsubscribe(form: FormData): Promise<void> {
  const t = Token.safeParse(form.get("t"));
  const db = await getDb().catch(() => null);
  if (t.success && db) await db.collection<SubscriberDoc>("subscribers").deleteOne({ token: t.data });
  redirect("/subscribe/unsubscribe?r=done");
}
