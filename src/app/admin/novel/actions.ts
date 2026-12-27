"use server";

import { Binary, ObjectId } from "mongodb";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { excerptOf, SCENE_IDS, type Lang } from "@/lib/halcyon/manuscript";
import { BOOK_ID, NOVEL_TAG, type BookDoc, type ChapterDoc, type ChapterStatus } from "@/lib/novel-db";

/* Server actions behind /admin/novel. Every one checks the admin session first. */
async function adminDb() {
  return (await isAdmin()) ? getDb() : null;
}
const OUT = "Your session ended. Log in again in another tab, then save.";
const Text = z.object({ title: z.string().trim().max(160, "Keep the title under 160 characters."), body: z.string().max(300_000, "That's over 300,000 characters. Split it into two chapters.") });
const Input = z.object({ number: z.number().int("Use a whole number.").min(0).max(999), scene: z.enum(SCENE_IDS), status: z.enum(["hidden", "excerpt", "full"]), ar: Text, en: Text });
export type ChapterInput = z.infer<typeof Input>;
export type Saved = { error?: string; at?: number; status?: ChapterStatus };

/** Makes a hidden chapter, empty or from a file, and gives back its id. */
export async function createChapter(from?: { lang: Lang; title: string; body: string }): Promise<{ id?: string; error?: string }> {
  const db = await adminDb();
  if (!db) return { error: OUT };
  const text = Text.safeParse(from ?? { title: "", body: "" });
  if (!text.success) return { error: text.error.issues[0].message };
  const col = db.collection<Omit<ChapterDoc, "_id">>("chapters");
  const last = await col.find().sort({ number: -1 }).limit(1).next();
  const now = new Date();
  const blank = { title: "", body: "" };
  const lang = from?.lang === "en" ? "en" : "ar";
  const res = await col.insertOne({ number: (last?.number ?? 0) + 1, status: "hidden", scene: "desert", ar: blank, en: blank, [lang]: text.data, createdAt: now, updatedAt: now });
  return { id: res.insertedId.toHexString() };
}
export async function newChapter() {
  const { id } = await createChapter();
  if (id) redirect(`/admin/novel/${id}`);
}

export async function saveChapter(id: string, input: ChapterInput): Promise<Saved> {
  const db = await adminDb();
  if (!db) return { error: OUT };
  if (!ObjectId.isValid(id)) return { error: "Unknown chapter." };
  const p = Input.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  if (d.status !== "hidden") {
    const ready = (["ar", "en"] as const).filter((l) => (d.status === "excerpt" ? excerptOf(d[l].body) : d[l].body.trim()));
    if (!ready.length) return { error: d.status === "excerpt" ? "Mark where the excerpt ends first: put the cursor there and press “End of excerpt”." : "There is no text to publish yet." };
    if (ready.some((l) => !d[l].title)) return { error: "Give the chapter a title before publishing." };
  }
  const _id = new ObjectId(id);
  const col = db.collection<ChapterDoc>("chapters");
  if (await col.findOne({ number: d.number, _id: { $ne: _id } })) return { error: `Chapter ${d.number} already exists. Choose another number.` };
  const old = await col.findOne({ _id });
  if (!old) return { error: "This chapter was deleted." };
  const now = new Date();
  await col.updateOne({ _id }, { $set: { ...d, updatedAt: now, ...(d.status !== "hidden" && !old.publishedAt ? { publishedAt: now } : {}) } });
  if (old.status !== "hidden" || d.status !== "hidden") updateTag(NOVEL_TAG);
  return { at: now.getTime(), status: d.status };
}

export async function deleteChapter(form: FormData) {
  const db = await adminDb();
  const id = String(form.get("id") ?? "");
  if (!db || !ObjectId.isValid(id)) return;
  await db.collection("chapters").deleteOne({ _id: new ObjectId(id) });
  updateTag(NOVEL_TAG);
  redirect("/admin/novel");
}

/** Puts a picture on the front of the book and removes the one before it. */
export async function saveCover(form: FormData): Promise<{ error?: string }> {
  const db = await adminDb();
  if (!db) return { error: OUT };
  const file = form.get("image");
  if (!(file instanceof File) || !["image/webp", "image/jpeg", "image/png"].includes(file.type)) return { error: "Use a PNG, JPG or WebP picture." };
  if (file.size > 1.5 * 1024 * 1024) return { error: "This picture is too large, even after shrinking. Try a smaller one." };
  const data = Buffer.from(await file.arrayBuffer());
  const images = db.collection("images");
  const { insertedId } = await images.insertOne({ data: new Binary(data), type: file.type, size: data.length, cover: true, createdAt: new Date() });
  await db.collection<BookDoc>("settings").updateOne({ _id: BOOK_ID }, { $set: { cover: insertedId.toHexString() } }, { upsert: true });
  await images.deleteMany({ cover: true, _id: { $ne: insertedId } });
  updateTag(NOVEL_TAG);
  return {};
}

export async function removeCover() {
  const db = await adminDb();
  if (!db) return;
  await db.collection<BookDoc>("settings").updateOne({ _id: BOOK_ID }, { $unset: { cover: "" } });
  await db.collection("images").deleteMany({ cover: true });
  updateTag(NOVEL_TAG);
}

export async function saveBookTitle(form: FormData) {
  const db = await adminDb();
  if (!db) return;
  const t = (k: string) => String(form.get(k) ?? "").trim().slice(0, 80);
  await db.collection<BookDoc>("settings").updateOne({ _id: BOOK_ID }, { $set: { title: { ar: t("ar"), en: t("en") } } }, { upsert: true });
  updateTag(NOVEL_TAG);
}
