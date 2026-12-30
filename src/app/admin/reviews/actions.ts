"use server";

import { ObjectId } from "mongodb";
import { refresh, updateTag } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { REVIEWS_TAG, type ReviewDoc } from "@/lib/reviews-db";

/** action: "publish" | "hide" | "delete" */
export async function updateReview(form: FormData) {
  if (!(await isAdmin())) return;
  const db = await getDb();
  const id = String(form.get("id") ?? "");
  if (!db || !ObjectId.isValid(id)) return;
  const _id = new ObjectId(id);
  const col = db.collection<ReviewDoc>("reviews");
  const action = String(form.get("action"));
  if (action === "delete") await col.deleteOne({ _id });
  else if (action === "publish") await col.updateOne({ _id }, { $set: { status: "published", publishedAt: new Date() } });
  else if (action === "hide") await col.updateOne({ _id }, { $set: { status: "pending" }, $unset: { publishedAt: "" } });
  else return;
  updateTag(REVIEWS_TAG);
  refresh();
}
