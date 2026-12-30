"use server";

import { randomBytes } from "node:crypto";
import { ObjectId, type Collection } from "mongodb";
import { refresh, updateTag } from "next/cache";
import { getDb } from "@/lib/db";
import { endSession, isAdmin, passwordMatches, startSession, underLimit } from "@/lib/admin-auth";
import { SHOWCASE_TAG, dropUnused, slugify, type SubmissionDoc } from "@/lib/showcase-db";
import { SHOWCASE } from "@/content/showcase";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!(await underLimit("login", 10))) return { error: "Too many attempts. Try again in an hour." };
  if (!passwordMatches(String(form.get("password") ?? ""))) return { error: "Wrong password." };
  await startSession();
  refresh();
  return {};
}

export async function logout() {
  await endSession();
  refresh();
}

// Paths under /showcase that a project slug must never take.
const RESERVED = new Set(["submit", "media", "edit", "cv", "qr", "_"]);

async function uniqueSlug(title: string, col: Collection<SubmissionDoc>) {
  const base = slugify(title);
  const taken = new Set(SHOWCASE.map((e) => e.slug));
  for (let i = 1; i < 100; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (RESERVED.has(slug) || taken.has(slug)) continue;
    if (!(await col.findOne({ slug }))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function review(form: FormData) {
  if (!(await isAdmin())) return;
  const db = await getDb();
  if (!db) return;
  const id = String(form.get("id") ?? "");
  const action = String(form.get("action") ?? "");
  if (!ObjectId.isValid(id)) return;
  const _id = new ObjectId(id);
  const col = db.collection<SubmissionDoc>("submissions");
  const doc = await col.findOne({ _id });
  if (!doc) return;

  if (action === "approve") {
    const slug = doc.slug ?? (await uniqueSlug(doc.title, col));
    await col.updateOne({ _id }, { $set: { status: "approved", slug, reviewedAt: new Date() } });
  } else if (action === "reject") {
    await col.updateOne({ _id }, { $set: { status: "rejected", reviewedAt: new Date() } });
  } else if (action === "pending") {
    await col.updateOne({ _id }, { $set: { status: "pending" }, $unset: { reviewedAt: "" } });
  } else if (action === "delete") {
    await dropUnused(db, [doc, doc.draft], []);
    await col.deleteOne({ _id });
  } else if (action === "apply" && doc.draft) {
    // The team's changes replace the published version. The address stays the same.
    const { at: _at, ...next } = doc.draft;
    void _at;
    const gone = (["company", "teamName", "imageId"] as const).filter((k) => next[k] === undefined);
    await col.updateOne({ _id }, { $set: { ...next, reviewedAt: doc.reviewedAt ?? new Date() }, $unset: { draft: "", ...Object.fromEntries(gone.map((k) => [k, ""])) } });
    await dropUnused(db, [doc], [next]);
  } else if (action === "discard" && doc.draft) {
    await col.updateOne({ _id }, { $unset: { draft: "" } });
    await dropUnused(db, [doc.draft], [doc]);
  } else if (action === "newlink") {
    await col.updateOne({ _id }, { $set: { editToken: randomBytes(24).toString("base64url") } });
  } else {
    return;
  }
  // The public showcase, its entry pages and the sitemap all read through this tag.
  updateTag(SHOWCASE_TAG);
}
