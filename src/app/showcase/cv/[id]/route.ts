import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { membersOf, sharedCv, type FileDoc, type SubmissionDoc } from "@/lib/showcase-db";

/* One CV. Public only while its project is published and its owner shares it; otherwise Hozaifa alone can open it. */
export async function GET(_req: Request, ctx: RouteContext<"/showcase/cv/[id]">) {
  const { id } = await ctx.params;
  const missing = new Response("Not found", { status: 404 });
  const db = await getDb().catch(() => null);
  if (!db) return missing;
  const owner = await db.collection<SubmissionDoc>("submissions").findOne({ status: "approved", "members.cv.id": id });
  const open = owner && membersOf(owner).some((m) => sharedCv(owner, m)?.id === id);
  if (!open && !(await isAdmin())) return missing;
  const file = await db.collection<FileDoc>("files").findOne({ _id: id });
  if (!file) return missing;
  const bytes = new Uint8Array(file.data.buffer);
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(bytes.length),
      "Content-Disposition": `inline; filename="cv.pdf"; filename*=UTF-8''${encodeURIComponent(file.name).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))}`,
      // A student can take a CV down at any time, so no copy is kept anywhere, and search engines stay out.
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
