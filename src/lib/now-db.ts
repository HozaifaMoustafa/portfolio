import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { NOW_DRAFT } from "@/content/now";

/*
 * The /now page. One document in "pages" with _id "now", edited at /admin/now.
 * `draft` is what the editor saves; `live` is what /now shows, copied from the draft on Publish.
 * Without a published version, /now falls back to src/content/now.ts, but only once that text is approved.
 */

export type NowDoc = {
  _id: "now";
  draft: string;
  draftAt: Date;
  live?: string;
  liveAt?: Date;
};

export type NowPage = { body: string; updated: string; source: "db" | "static" };

export const NOW_TAG = "now";

/** What /now shows, or null when there is nothing approved yet (the page then 404s and is left out of the sitemap). */
export async function getNow(): Promise<NowPage | null> {
  "use cache";
  cacheTag(NOW_TAG);
  cacheLife("days");
  const db = await getDb().catch(() => null);
  if (db) {
    try {
      const doc = await db.collection<NowDoc>("pages").findOne({ _id: "now" });
      if (doc?.live && doc.liveAt) return { body: doc.live, updated: doc.liveAt.toISOString(), source: "db" };
    } catch {
      // fall through to the static text
    }
  }
  if (NOW_DRAFT.approved) return { body: NOW_DRAFT.body, updated: new Date(`${NOW_DRAFT.updated}T12:00:00Z`).toISOString(), source: "static" };
  return null;
}
