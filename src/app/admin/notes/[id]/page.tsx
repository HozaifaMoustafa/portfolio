import type { Metadata } from "next";
import Link from "next/link";
import { ObjectId } from "mongodb";
import AdminShell from "@/components/admin/AdminShell";
import NoteEditor from "@/components/admin/NoteEditor";
import { getDb } from "@/lib/db";
import type { NoteDoc } from "@/lib/notes-db";

export const metadata: Metadata = { title: "Edit note · Admin", robots: { index: false, follow: false } };

export default function EditNotePage({ params }: PageProps<"/admin/notes/[id]">) {
  return (
    <AdminShell tab="notes" title="Edit note">
      <Editor params={params} />
    </AdminShell>
  );
}

// Rendered inside the shell's Suspense and login gate, so params and the DB are only read for the admin.
async function Editor({ params }: { params: PageProps<"/admin/notes/[id]">["params"] }) {
  const { id } = await params;
  const db = await getDb();
  const doc = db && ObjectId.isValid(id) ? await db.collection<NoteDoc>("notes").findOne({ _id: new ObjectId(id) }) : null;
  if (!doc) {
    return (
      <p className="mt-8 text-muted">
        This note doesn&apos;t exist (maybe it was deleted).{" "}
        <Link href="/admin/notes" className="text-feather-soft hover:underline">
          Back to notes
        </Link>
      </p>
    );
  }
  return (
    <NoteEditor
      note={{
        id,
        title: doc.title,
        summary: doc.summary,
        body: doc.body,
        tags: doc.tags.join(", "),
        status: doc.status,
        slug: doc.slug,
      }}
    />
  );
}
