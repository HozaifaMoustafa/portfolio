import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import type { SubmissionDoc } from "@/lib/showcase-db";

/*
 * Serves a showcase screenshot stored in MongoDB. Public only once its project is approved;
 * screenshots of pending or rejected submissions are visible to the admin alone.
 */

export async function GET(_req: Request, ctx: RouteContext<"/showcase/media/[id]">) {
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return new Response("Not found", { status: 404 });
  const db = await getDb().catch(() => null);
  if (!db) return new Response("Not found", { status: 404 });

  const imageId = new ObjectId(id);
  const owner = await db.collection<SubmissionDoc>("submissions").findOne({ imageId }, { projection: { status: 1 } });
  if (!owner) return new Response("Not found", { status: 404 });
  const isPublic = owner.status === "approved";
  if (!isPublic && !(await isAdmin())) return new Response("Not found", { status: 404 });

  const img = await db.collection("images").findOne({ _id: imageId });
  if (!img) return new Response("Not found", { status: 404 });
  const bytes = new Uint8Array(img.data.buffer);
  return new Response(bytes, {
    headers: {
      "Content-Type": String(img.type),
      "Content-Length": String(bytes.length),
      "Cache-Control": isPublic ? "public, max-age=86400, s-maxage=604800" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
