import "server-only";
import { Binary, type Db } from "mongodb";
import { z } from "zod";
import { SCENE_IDS } from "@/lib/halcyon/manuscript";
import { BOOK_ID, type BookDoc } from "@/lib/novel-db";

/* What /admin/novel and /api/novel share. Callers check who is asking first. */
export const ChapterText = z.object({ title: z.string().trim().max(160, "Keep the title under 160 characters."), body: z.string().max(300_000, "That's over 300,000 characters. Split it into two chapters.") });
export const ChapterNumber = z.number().int("Use a whole number.").min(0).max(999);
export const ChapterScene = z.enum(SCENE_IDS);

/** Puts a picture on the front of the book and removes the one before it. Returns what is wrong, if anything. */
export async function storeCover(db: Db, file: FormDataEntryValue | null): Promise<string | undefined> {
  if (!(file instanceof File) || !["image/webp", "image/jpeg", "image/png"].includes(file.type)) return "Use a PNG, JPG or WebP picture.";
  if (file.size > 1.5 * 1024 * 1024) return "This picture is too large, even after shrinking. Try a smaller one.";
  const data = Buffer.from(await file.arrayBuffer());
  const images = db.collection("images");
  const { insertedId } = await images.insertOne({ data: new Binary(data), type: file.type, size: data.length, cover: true, createdAt: new Date() });
  await db.collection<BookDoc>("settings").updateOne({ _id: BOOK_ID }, { $set: { cover: insertedId.toHexString() } }, { upsert: true });
  await images.deleteMany({ cover: true, _id: { $ne: insertedId } });
}
