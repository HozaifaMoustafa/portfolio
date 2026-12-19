"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { NOW_TAG, type NowDoc } from "@/lib/now-db";

export type NowState = { status: "idle" | "ok" | "error"; message?: string; at?: number; live?: boolean };

const Body = z.string().trim().min(40, "Write at least a couple of sentences.").max(10_000, "Keep it under 10,000 characters.");

/** intent: "save" (draft only) | "publish" (draft becomes live) | "unpublish" (the page goes back to the approved fallback, or 404). */
export async function saveNow(_prev: NowState, form: FormData): Promise<NowState> {
  if (!(await isAdmin())) return { status: "error", message: "Your session ended. Log in again." };
  const db = await getDb();
  if (!db) return { status: "error", message: "The database isn't set up." };
  const intent = String(form.get("intent") ?? "save");
  const col = db.collection<NowDoc>("pages");
  const now = new Date();

  if (intent === "unpublish") {
    await col.updateOne({ _id: "now" }, { $unset: { live: "", liveAt: "" } });
    updateTag(NOW_TAG);
    return { status: "ok", message: "Taken down.", at: Date.now(), live: false };
  }

  const parsed = Body.safeParse(form.get("body"));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the text." };
  const set: Partial<NowDoc> = { draft: parsed.data, draftAt: now };
  if (intent === "publish") Object.assign(set, { live: parsed.data, liveAt: now });
  await col.updateOne({ _id: "now" }, { $set: set }, { upsert: true });
  if (intent === "publish") {
    updateTag(NOW_TAG);
    return { status: "ok", message: "Published.", at: Date.now(), live: true };
  }
  const doc = await col.findOne({ _id: "now" }, { projection: { live: 1 } });
  return { status: "ok", message: "Draft saved.", at: Date.now(), live: Boolean(doc?.live) };
}
