"use server";

import { ObjectId } from "mongodb";
import { refresh } from "next/cache";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { canMailSubscribers, sendBatch } from "@/lib/email";
import { confirmationMail, noteMail } from "@/lib/newsletter";
import type { MessageDoc, SubscriberDoc } from "@/lib/inbox";
import type { NoteDoc } from "@/lib/notes-db";

/* Admin actions for Messages, Subscribers and emailing a note. Every one checks the admin session first. */

async function adminDb() {
  if (!(await isAdmin())) return null;
  return getDb();
}

function idOf(form: FormData) {
  const id = String(form.get("id") ?? "");
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

/** action: "read" | "unread" | "delete" */
export async function updateMessage(form: FormData) {
  const db = await adminDb();
  const _id = idOf(form);
  if (!db || !_id) return;
  const col = db.collection<MessageDoc>("messages");
  const action = String(form.get("action"));
  if (action === "delete") await col.deleteOne({ _id });
  else await col.updateOne({ _id }, { $set: { read: action === "read" } });
  refresh();
}

export async function deleteSubscriber(form: FormData) {
  const db = await adminDb();
  const _id = idOf(form);
  if (!db || !_id) return;
  await db.collection<SubscriberDoc>("subscribers").deleteOne({ _id });
  refresh();
}

/** Sends the confirmation email to every pending sign-up that never got one (needs a verified sender). */
export async function invitePending() {
  const db = await adminDb();
  if (!db || !canMailSubscribers()) return;
  const col = db.collection<SubscriberDoc>("subscribers");
  const pending = await col.find({ status: "pending", invitedAt: { $exists: false } }).limit(200).toArray();
  for (const s of pending) {
    if (await confirmationMail(s)) await col.updateOne({ _id: s._id }, { $set: { invitedAt: new Date() } });
  }
  refresh();
}

/** Emails a published note to confirmed subscribers, once. */
export async function emailNote(form: FormData) {
  const db = await adminDb();
  const _id = idOf(form);
  if (!db || !_id || !canMailSubscribers()) return;
  const notes = db.collection<NoteDoc>("notes");
  // Claim the send first, so a double click can't email everyone twice.
  const note = await notes.findOneAndUpdate(
    { _id, status: "published", slug: { $type: "string" }, emailedAt: { $exists: false } },
    { $set: { emailedAt: new Date() } },
  );
  if (!note?.slug) return;
  const subs = await db.collection<SubscriberDoc>("subscribers").find({ status: "confirmed" }).toArray();
  const sent = await sendBatch(subs.map((s) => noteMail(s, { title: note.title, summary: note.summary, slug: note.slug! })));
  await notes.updateOne({ _id }, { $set: { emailedCount: sent } });
  refresh();
}
