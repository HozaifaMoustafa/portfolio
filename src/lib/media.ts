import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";

/*
 * Serves an image stored in MongoDB ("images"). An image is public only when what it belongs to is public:
 * a published note (noteId) or an approved showcase submission (submissions.imageId).
 * The novel's cover (cover: true) is always public: it is on the front of the book.
 * Anything else is visible to the admin alone; everyone else gets a 404.
 */

const notFound = () => new Response("Not found", { status: 404 });

export async function serveImage(id: string): Promise<Response> {
  if (!ObjectId.isValid(id)) return notFound();
  const db = await getDb().catch(() => null);
  if (!db) return notFound();

  const _id = new ObjectId(id);
  const img = await db.collection("images").findOne({ _id });
  if (!img) return notFound();

  let isPublic = false;
  if (img.cover) {
    isPublic = true;
  } else if (img.noteId) {
    const note = await db.collection("notes").findOne({ _id: img.noteId }, { projection: { status: 1 } });
    isPublic = note?.status === "published";
  } else {
    const owner = await db.collection("submissions").findOne({ $or: [{ imageId: _id }, { "draft.imageId": _id }] }, { projection: { status: 1, imageId: 1 } });
    if (!owner) return notFound();
    isPublic = owner.status === "approved" && _id.equals(owner.imageId); // a waiting change is not public yet
  }
  if (!isPublic && !(await isAdmin())) return notFound();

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
