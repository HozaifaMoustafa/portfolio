import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { SHOWCASE, type DataKind, type Domain, type ShowcaseEntry, type Tool } from "@/content/showcase";
import { detectEmbed } from "@/lib/showcase-link";

/*
 * Student showcase submissions stored in MongoDB (collection "submissions", screenshots in "images").
 * Students submit at /showcase/submit (status "pending"); Hozaifa approves at /admin, which gives the entry
 * a slug and puts it on /showcase. Public pages only ever see approved entries, and never the email.
 */

export type Credit = "full" | "first" | "team";
export type Status = "pending" | "approved" | "rejected";

export type SubmissionDoc = {
  _id: ObjectId;
  status: Status;
  createdAt: Date;
  reviewedAt?: Date;
  slug?: string;
  title: string;
  domain: Domain;
  tool: Tool;
  company?: string;
  /** Missing on submissions from before 2026-12-28; read it with dataOf(). */
  data?: { kind: DataKind; source?: string; url?: string };
  summary: string;
  findings: string[];
  /** Empty for a project on the course files (screenshot only). */
  link: string;
  team: string[];
  credit: Credit;
  teamName?: string;
  cohort: string;
  /** Private: only shown on /admin. */
  email: string;
  imageId?: ObjectId;
  consent: { publish: true; dataOk: true; at: Date };
};

export const SHOWCASE_TAG = "showcase";

/** Early submissions were all course capstones. */
export const dataOf = (doc: Pick<SubmissionDoc, "data">) => doc.data ?? { kind: "course" as const };

export function creditNames(doc: Pick<SubmissionDoc, "team" | "credit" | "teamName">): string[] {
  if (doc.credit === "team" && doc.teamName) return [doc.teamName];
  if (doc.credit === "first") return doc.team.map((n) => n.trim().split(/\s+/)[0]);
  return doc.team;
}

function linkLabel(link: string): string {
  try {
    const host = new URL(link).hostname;
    if (host.includes("github.com")) return "Code on GitHub";
    if (host.includes("kaggle.com")) return "Notebook on Kaggle";
    if (host.includes("powerbi.com")) return "Open the Power BI report";
    if (host.includes("tableau.com")) return "Open on Tableau Public";
    if (host.includes("lookerstudio.google.com")) return "Open the Looker Studio report";
    return "Open the project";
  } catch {
    return "Open the project";
  }
}

export function toEntry(doc: SubmissionDoc): ShowcaseEntry {
  // The course files stay private, so nothing that opens them is ever published.
  const shareable = dataOf(doc).kind !== "course" && !!doc.link;
  const found = shareable ? detectEmbed(doc.link) : undefined;
  const embed = found && { kind: found.kind, url: doc.link };
  const names = creditNames(doc);
  return {
    slug: doc.slug!,
    title: doc.title,
    team: names,
    cohort: doc.cohort,
    domain: doc.domain,
    tool: doc.tool,
    company: doc.company,
    data: dataOf(doc),
    summary: doc.summary,
    findings: doc.findings.length ? doc.findings : undefined,
    embed,
    cover: doc.imageId ? `/showcase/media/${doc.imageId.toHexString()}` : undefined,
    links: shareable ? [{ label: linkLabel(doc.link), url: doc.link }] : undefined,
    consent: { by: names.join(", "), date: doc.consent.at.toISOString().slice(0, 10) },
  };
}

/** Approved entries from the database, newest first. Cached until an approval changes them. */
async function getApprovedFromDb(): Promise<ShowcaseEntry[]> {
  "use cache";
  cacheTag(SHOWCASE_TAG);
  cacheLife("days");
  const db = await getDb().catch(() => null);
  if (!db) return [];
  try {
    const docs = await db
      .collection<SubmissionDoc>("submissions")
      .find({ status: "approved", slug: { $type: "string" } })
      .sort({ reviewedAt: -1 })
      .toArray();
    return docs.map(toEntry);
  } catch {
    return [];
  }
}

/** Everything on /showcase: hand-added entries (src/content/showcase.ts) plus approved submissions. */
export async function getShowcase(): Promise<ShowcaseEntry[]> {
  const fromDb = await getApprovedFromDb();
  const seen = new Set(SHOWCASE.map((e) => e.slug));
  return [...SHOWCASE, ...fromDb.filter((e) => !seen.has(e.slug))];
}

/**
 * One entry by slug. Cached per slug (a new cache key for each entry), so the first visit to a
 * just-approved project never reuses list data captured at build time.
 */
export async function getShowcaseEntry(slug: string): Promise<ShowcaseEntry | null> {
  "use cache";
  cacheTag(SHOWCASE_TAG);
  cacheLife("days");
  const fixed = SHOWCASE.find((e) => e.slug === slug);
  if (fixed) return fixed;
  const db = await getDb().catch(() => null);
  if (!db) return null;
  try {
    const doc = await db.collection<SubmissionDoc>("submissions").findOne({ status: "approved", slug });
    return doc ? toEntry(doc) : null;
  } catch {
    return null;
  }
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "project"
  );
}
