import { randomBytes } from "node:crypto";
import { Binary } from "mongodb";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import type { FileDoc } from "@/lib/showcase-db";
import { MAX_CV } from "@/content/showcase";

/*
 * Takes one CV while the student fills in the form, so a big team never hits the size limit of one request.
 * The file waits a day for its project. If the form is never sent, MongoDB deletes it.
 */
const no = (message: string, status = 400) => Response.json({ message }, { status });

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") && req.headers.get("sec-fetch-site") !== "same-origin") return no("Not allowed.", 403);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_CV + 20_000) return no("The CV is too large. Keep it under 2 MB.", 413);
  const db = await getDb().catch(() => null);
  if (!db) return no("Uploads are closed right now.", 503);
  const file = await req
    .formData()
    .then((f) => f.get("cv"))
    .catch(() => null);
  if (!(file instanceof File) || !file.size) return no("Choose a PDF file.");
  if (file.size > MAX_CV) return no("The CV is too large. Keep it under 2 MB.", 413);
  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") return no("The CV must be a PDF. In Word: File, Save as, PDF.");
  const files = db.collection<FileDoc>("files");
  // The free database is small: a room full of students fits, a flood doesn't.
  if ((await files.countDocuments({ expiresAt: { $exists: true } })) >= 100 || !(await underLimit("cv", 200))) return no("Too many uploads right now. Please try again in an hour.", 429);
  const name = file.name.replace(/[^\p{L}\p{N} ._()-]/gu, "").slice(-100) || "cv.pdf";
  const _id = randomBytes(18).toString("base64url");
  await files.insertOne({ _id, data: new Binary(data), name, size: data.length, createdAt: new Date(), expiresAt: new Date(Date.now() + 864e5) });
  return Response.json({ id: _id, name });
}
