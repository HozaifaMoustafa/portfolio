"use server";

import { Binary, ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/showcase-db";
import { NOTES_TAG, NOTE_RESERVED, type NoteDoc } from "@/lib/notes-db";

/* Server actions behind /admin/notes. Every one checks the admin session first. */

async function adminDb() {
  if (!(await isAdmin())) return null;
  return getDb();
}

/** "New note": creates an empty draft and opens it, so the editor always has an id (needed for images). */
export async function createNote() {
  const db = await adminDb();
  if (!db) return;
  const now = new Date();
  const res = await db.collection<Omit<NoteDoc, "_id">>("notes").insertOne({
    status: "draft",
    title: "Untitled",
    summary: "",
    body: "",
    tags: [],
    createdAt: now,
    updatedAt: now,
  });
  redirect(`/admin/notes/${res.insertedId.toHexString()}`);
}

const NoteInput = z.object({
  title: z.string().trim().min(3, "At least 3 characters.").max(120, "Keep it under 120 characters."),
  summary: z.string().trim().max(280, "Keep it under 280 characters."),
  body: z.string().max(60_000, "That's very long (60,000 characters max)."),
  tags: z
    .string()
    .transform((s) => [...new Set(s.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 6)),
});

export type SaveState = { status: "idle" | "ok" | "error"; message?: string; slug?: string; at?: number; noteStatus?: "draft" | "published" };

async function uniqueSlug(title: string, id: ObjectId) {
  const db = (await getDb())!;
  const base = slugify(title).replace(/^project$/, "note");
  for (let i = 1; i < 100; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (NOTE_RESERVED.has(slug)) continue;
    const other = await db.collection<NoteDoc>("notes").findOne({ slug, _id: { $ne: id } });
    if (!other) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Save (and optionally publish or unpublish) a note. intent: "save" | "publish" | "unpublish". */
export async function saveNote(_prev: SaveState, form: FormData): Promise<SaveState> {
  const db = await adminDb();
  if (!db) return { status: "error", message: "Your session ended. Log in again." };
  const id = String(form.get("id") ?? "");
  if (!ObjectId.isValid(id)) return { status: "error", message: "Unknown note." };
  const _id = new ObjectId(id);
  const col = db.collection<NoteDoc>("notes");
  const doc = await col.findOne({ _id });
  if (!doc) return { status: "error", message: "This note was deleted." };

  const parsed = NoteInput.safeParse({
    title: form.get("title") ?? "",
    summary: form.get("summary") ?? "",
    body: form.get("body") ?? "",
    tags: form.get("tags") ?? "",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the fields." };
  const intent = String(form.get("intent") ?? "save");
  const d = parsed.data;

  if (intent === "publish") {
    if (d.summary.length < 20) return { status: "error", message: "Add a summary (20+ characters) before publishing. It shows on cards and in search." };
    if (d.body.trim().length < 200) return { status: "error", message: "The note is too short to publish (200+ characters)." };
  }

  const now = new Date();
  const set: Partial<NoteDoc> = { title: d.title, summary: d.summary, body: d.body, tags: d.tags, updatedAt: now };
  if (intent === "publish") {
    set.status = "published";
    set.slug = doc.slug ?? (await uniqueSlug(d.title, _id));
    set.publishedAt = doc.publishedAt ?? now;
  } else if (intent === "unpublish") {
    set.status = "draft";
  }
  await col.updateOne({ _id }, { $set: set });
  if (doc.status === "published" || intent !== "save") updateTag(NOTES_TAG);
  return { status: "ok", slug: set.slug ?? doc.slug, at: now.getTime(), noteStatus: set.status ?? doc.status };
}

export async function deleteNote(form: FormData) {
  const db = await adminDb();
  if (!db) return;
  const id = String(form.get("id") ?? "");
  if (!ObjectId.isValid(id)) return;
  const _id = new ObjectId(id);
  await db.collection("images").deleteMany({ noteId: _id });
  await db.collection("notes").deleteOne({ _id });
  updateTag(NOTES_TAG);
  redirect("/admin/notes");
}

const IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png", "image/gif"];
const MAX_IMAGE = 1.5 * 1024 * 1024;

export type UploadResult = { url?: string; error?: string };

/** Uploads one image for a note; returns its /media URL for the Markdown. */
export async function uploadNoteImage(form: FormData): Promise<UploadResult> {
  const db = await adminDb();
  if (!db) return { error: "Your session ended. Log in again." };
  const id = String(form.get("id") ?? "");
  const file = form.get("image");
  if (!ObjectId.isValid(id)) return { error: "Unknown note." };
  if (!(file instanceof File) || file.size === 0) return { error: "Pick an image." };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Use a PNG, JPG, WebP or GIF." };
  if (file.size > MAX_IMAGE) return { error: "Image too large (max 1.5 MB after shrinking)." };
  const noteId = new ObjectId(id);
  if (!(await db.collection("notes").findOne({ _id: noteId }, { projection: { _id: 1 } }))) return { error: "Unknown note." };
  const data = Buffer.from(await file.arrayBuffer());
  const res = await db.collection("images").insertOne({
    data: new Binary(data),
    type: file.type,
    size: data.length,
    noteId,
    createdAt: new Date(),
  });
  return { url: `/media/${res.insertedId.toHexString()}` };
}
