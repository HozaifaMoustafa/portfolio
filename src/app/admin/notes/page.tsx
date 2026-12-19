import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import { formatDate, readingMinutes, type NoteDoc } from "@/lib/notes-db";
import { createNote } from "./actions";

export const metadata: Metadata = { title: "Notes · Admin", robots: { index: false, follow: false } };

export default function AdminNotesPage() {
  return (
    <AdminShell tab="notes" title="Notes">
      <NotesList />
    </AdminShell>
  );
}

async function NotesList() {
  const db = await getDb();
  const notes = db
    ? await db.collection<NoteDoc>("notes").find({}, { projection: { body: 1, title: 1, status: 1, slug: 1, updatedAt: 1, publishedAt: 1, tags: 1 } }).sort({ updatedAt: -1 }).limit(300).toArray()
    : [];
  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <form action={createNote}>
          <button className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather">
            + New note
          </button>
        </form>
        <Link href="/notes" className="text-sm text-muted hover:text-starlight">
          Public notes page <span aria-hidden>↗</span>
        </Link>
      </div>
      {notes.length === 0 ? (
        <p className="mt-10 max-w-[60ch] text-muted">
          No notes yet. Notes are short articles: what you learned on a project, a technique you teach, a mistake worth
          sharing. Write in Markdown; Arabic works too.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {notes.map((n) => (
            <li key={n._id.toHexString()}>
              <Link href={`/admin/notes/${n._id.toHexString()}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4 hover:bg-night-raised/40">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    n.status === "published" ? "bg-feather-deep/40 text-feather-soft" : "bg-night-raised text-dim"
                  }`}
                >
                  {n.status === "published" ? "Live" : "Draft"}
                </span>
                <span className="min-w-0 flex-1 font-serif text-lg font-semibold tracking-tight" dir="auto">
                  {n.title}
                </span>
                <span className="text-xs text-dim">
                  {readingMinutes(n.body)} min · edited {formatDate(n.updatedAt.toISOString())}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
