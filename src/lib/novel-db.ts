import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { excerptOf, type BookTitle, type Chapter, type SceneId } from "@/lib/halcyon/manuscript";

/*
 * The novel, in MongoDB: collection "chapters", plus one "settings" document for the title on the cover.
 * Hozaifa writes it at /admin/novel. This repo is public, so no part of the story is ever kept in the code.
 * hidden: only in /admin. excerpt: the public gets what comes before ::end::. full: all of it.
 */
export type ChapterStatus = "hidden" | "excerpt" | "full";
export type ChapterDoc = {
  _id: ObjectId;
  number: number;
  status: ChapterStatus;
  scene: SceneId;
  ar: { title: string; body: string };
  en: { title: string; body: string };
  /** The English was translated by AI, not written by the author. */
  autoEn?: boolean;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  /** The version before the last change made through /api/novel. */
  previous?: { scene: SceneId; ar: { title: string; body: string }; en: { title: string; body: string }; at: Date };
};
/** `cover` is the id of the picture on the front, in "images" (with `cover: true`). */
export type BookDoc = { _id: string; title?: BookTitle; cover?: string };
export const NOVEL_TAG = "novel";
export const BOOK_ID = "novel";

export const coverUrl = (book: BookDoc | null) => (book?.cover ? `/media/${book.cover}` : undefined);

export async function getNovel(): Promise<{ title: BookTitle; cover?: string; chapters: Chapter[] }> {
  "use cache";
  cacheTag(NOVEL_TAG);
  cacheLife("days");
  const none = { title: { ar: "", en: "" }, chapters: [] };
  try {
    const db = await getDb();
    if (!db) return none;
    const [book, docs] = await Promise.all([
      db.collection<BookDoc>("settings").findOne({ _id: BOOK_ID }),
      db.collection<ChapterDoc>("chapters").find({ status: { $in: ["excerpt", "full"] } }).sort({ number: 1 }).toArray(),
    ]);
    const chapters = docs.map((d) => {
      const c: Chapter = { number: d.number, scene: d.scene, excerpt: d.status === "excerpt", autoEn: Boolean(d.autoEn) };
      for (const l of ["ar", "en"] as const) {
        const body = d.status === "excerpt" ? excerptOf(d[l].body) : d[l].body.trim();
        if (body) c[l] = { title: d[l].title, body };
      }
      return c;
    });
    return { title: book?.title ?? none.title, cover: coverUrl(book), chapters: chapters.filter((c) => c.ar || c.en) };
  } catch {
    return none;
  }
}
