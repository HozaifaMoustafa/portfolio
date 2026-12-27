import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ARTICLES, type Article } from "@/content/articles";

/*
 * Notes (short articles) stored in MongoDB, collection "notes". Hozaifa writes them at /admin/notes.
 * Public pages only ever read published notes, through the cached getPublishedNotes().
 * Images inside a note live in "images" with noteId set, served by /media/[id]. The first image is the cover.
 */

export type NoteStatus = "draft" | "published";

export type NoteDoc = {
  _id: ObjectId;
  status: NoteStatus;
  title: string;
  /** Set on first publish and kept after that, so shared links never break. */
  slug?: string;
  summary: string;
  body: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  /** Set when the note was emailed to subscribers (only ever once). */
  emailedAt?: Date;
  emailedCount?: number;
};

export type Note = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  tags: string[];
  cover?: string;
  publishedAt: string;
  updatedAt: string;
  minutes: number;
  /** Where it was first published, for articles from src/content/articles.ts. */
  source?: { name: string; url: string };
};

export const NOTES_TAG = "notes";

/** Paths under /notes that a slug must never take. */
export const NOTE_RESERVED = new Set(["rss.xml", "feed", "tag", "_", ...ARTICLES.map((a) => a.slug)]);

export function readingMinutes(body: string): number {
  const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** The first image in the Markdown, used as the note's cover on cards. */
export function firstImage(body: string): string | undefined {
  return body.match(/!\[[^\]]*\]\((\S+?)(?:\s+"[^"]*")?\)/)?.[1];
}

export function toNote(d: NoteDoc): Note {
  return {
    slug: d.slug!,
    title: d.title,
    summary: d.summary,
    body: d.body,
    tags: d.tags,
    cover: firstImage(d.body),
    publishedAt: (d.publishedAt ?? d.createdAt).toISOString(),
    updatedAt: d.updatedAt.toISOString(),
    minutes: readingMinutes(d.body),
  };
}

const fromArticle = (a: Article): Note => ({ ...a, cover: firstImage(a.body), minutes: readingMinutes(a.body) });

const newestFirst = (a: Note, b: Note) => b.publishedAt.localeCompare(a.publishedAt);

/** Published notes, newest first. Cached until a note is saved, published or deleted. */
export async function getPublishedNotes(): Promise<Note[]> {
  "use cache";
  cacheTag(NOTES_TAG);
  cacheLife("days");
  const db = await getDb().catch(() => null);
  const articles = ARTICLES.map(fromArticle).sort(newestFirst);
  if (!db) return articles;
  try {
    const docs = await db
      .collection<NoteDoc>("notes")
      .find({ status: "published", slug: { $type: "string" } })
      .sort({ publishedAt: -1 })
      .toArray();
    return [...docs.map(toNote), ...articles].sort(newestFirst);
  } catch {
    return articles;
  }
}

/**
 * One published note by slug. Cached per slug (a new cache key for each note), so the first visit to a
 * just-published note never reuses list data captured at build time.
 */
export async function getNoteBySlug(slug: string): Promise<Note | null> {
  "use cache";
  cacheTag(NOTES_TAG);
  cacheLife("days");
  const article = ARTICLES.find((a) => a.slug === slug);
  if (article) return fromArticle(article);
  const db = await getDb().catch(() => null);
  if (!db) return null;
  try {
    const doc = await db.collection<NoteDoc>("notes").findOne({ status: "published", slug });
    return doc ? toNote(doc) : null;
  } catch {
    return null;
  }
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
