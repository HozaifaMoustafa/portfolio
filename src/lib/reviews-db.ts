import "server-only";
import type { ObjectId } from "mongodb";
import { cacheLife, cacheTag } from "next/cache";
import { REVIEWS, type Relation, type Review } from "@/content/reviews";
import { getDb } from "@/lib/db";

/*
 * Reviews people send at /testimonial ("reviews" in the database). Nothing shows on the site until Hozaifa
 * publishes it at /admin/reviews. The words are never edited here: only shown, hidden or deleted.
 */

export type ReviewDoc = {
  _id: ObjectId;
  quote: string;
  name: string;
  role: string;
  org?: string;
  relation: Relation;
  context?: string;
  linkedin?: string;
  /** To check who wrote it. Never shown. */
  email: string;
  lang: "en" | "ar";
  consentAt: Date;
  createdAt: Date;
  status: "pending" | "published";
  publishedAt?: Date;
};

export const REVIEWS_TAG = "reviews";

/** Reviews on the site: the ones in src/content/reviews.ts, then the published ones, newest first. */
export async function getReviews(): Promise<Review[]> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife("days");
  const db = await getDb().catch(() => null);
  if (!db) return REVIEWS;
  try {
    const docs = await db.collection<ReviewDoc>("reviews").find({ status: "published" }).sort({ publishedAt: -1 }).limit(60).toArray();
    return [
      ...REVIEWS,
      ...docs.map((d) => ({
        quote: d.quote,
        name: d.name,
        role: d.role,
        org: d.org ?? "",
        relation: d.relation,
        context: d.context,
        source: d.linkedin ? { label: "LinkedIn", href: d.linkedin } : undefined,
        consent: { date: d.consentAt.toISOString().slice(0, 10), via: "The form at /testimonial" },
      })),
    ];
  } catch {
    return REVIEWS;
  }
}
