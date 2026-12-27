import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { underLimit } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { excerptOf } from "@/lib/halcyon/manuscript";
import { NOVEL_TAG, type ChapterDoc } from "@/lib/novel-db";
import { ChapterNumber, ChapterScene, ChapterText, storeCover } from "@/lib/novel-write";

/*
 * A narrow door for Hozaifa's assistant, opened with NOVEL_KEY (Vercel only, sent as "Authorization: Bearer").
 * It reads and writes the novel's chapters and cover, nothing else in the database.
 * It can't publish, hide or delete a chapter: a new one is always hidden, and the status changes only in /admin/novel.
 * Remove NOVEL_KEY from Vercel and redeploy to shut it.
 *
 *   GET                             every chapter, with its text
 *   PUT  {number, ar?, en?, scene?, autoEn?} adds that chapter (hidden), or changes only the parts sent
 *   POST form "image"               the cover, public at once
 */
const say = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const hash = (s: string) => createHash("sha256").update(s).digest();

async function enter(req: Request) {
  const key = process.env.NOVEL_KEY?.trim() ?? "";
  if (key.length < 24) return { no: say(404, { error: key ? "Off: NOVEL_KEY is shorter than 24 characters." : "Off: NOVEL_KEY is not set for this deployment." }) };
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!timingSafeEqual(hash(given), hash(key))) {
    const again = await underLimit("novel-key", 20).catch(() => true);
    return { no: again ? say(401, { error: "Wrong key." }) : say(429, { error: "Too many tries. Wait an hour." }) };
  }
  const db = await getDb();
  return db ? { db } : { no: say(503, { error: "No database." }) };
}

const Put = z.strictObject({ number: ChapterNumber, scene: ChapterScene.optional(), ar: ChapterText.optional(), en: ChapterText.optional(), autoEn: z.boolean().optional() });

export async function GET(req: Request) {
  const { db, no } = await enter(req);
  if (!db) return no;
  const list = await db.collection<ChapterDoc>("chapters").find({}, { projection: { _id: 0, number: 1, status: 1, scene: 1, ar: 1, en: 1, autoEn: 1, updatedAt: 1 } }).sort({ number: 1 }).toArray();
  return say(200, { chapters: list });
}

export async function PUT(req: Request) {
  const { db, no } = await enter(req);
  if (!db) return no;
  const p = Put.safeParse(await req.json().catch(() => null));
  if (!p.success) return say(400, { error: p.error.issues[0].message });
  const { number, ...sent } = p.data;
  // English that comes through here is a translation unless the caller says the author wrote it.
  if (sent.en) sent.autoEn ??= true;
  const col = db.collection<Omit<ChapterDoc, "_id">>("chapters");
  const old = await col.findOne({ number });
  const now = new Date();
  if (!old) {
    const blank = { title: "", body: "" };
    await col.insertOne({ status: "hidden", scene: "desert", ar: blank, en: blank, ...sent, number, createdAt: now, updatedAt: now });
    return say(201, { number, status: "hidden", added: true });
  }
  // A chapter people can already read must stay readable.
  for (const l of ["ar", "en"] as const) {
    const next = sent[l];
    const shown = (t: string) => (old.status === "excerpt" ? excerptOf(t) : t.trim());
    if (next && old.status !== "hidden" && shown(old[l].body) && (!shown(next.body) || !next.title)) return say(409, { error: `Chapter ${number} is published: this would leave readers without its text or title.` });
  }
  // The version before this one is kept, in case a change was a mistake.
  await col.updateOne({ _id: old._id }, { $set: { ...sent, updatedAt: now, previous: { scene: old.scene, ar: old.ar, en: old.en, at: old.updatedAt } } });
  if (old.status !== "hidden") revalidateTag(NOVEL_TAG, { expire: 0 });
  return say(200, { number, status: old.status, added: false });
}

export async function POST(req: Request) {
  const { db, no } = await enter(req);
  if (!db) return no;
  const form = await req.formData().catch(() => null);
  const error = await storeCover(db, form?.get("image") ?? null);
  if (error) return say(400, { error });
  revalidateTag(NOVEL_TAG, { expire: 0 });
  return say(200, { cover: true });
}
