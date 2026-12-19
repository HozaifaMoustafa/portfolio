import type { Metadata } from "next";
import Link from "next/link";
import { ObjectId } from "mongodb";
import AdminShell from "@/components/admin/AdminShell";
import NoteEditor from "@/components/admin/NoteEditor";
import { getDb } from "@/lib/db";
import type { NoteDoc } from "@/lib/notes-db";
import type { SubscriberDoc } from "@/lib/inbox";
import { canMailSubscribers } from "@/lib/email";
import { emailNote } from "@/app/admin/inbox-actions";

export const metadata: Metadata = {
  title: "Edit note · Admin",
  robots: { index: false, follow: false },
};

export default function EditNotePage({
  params,
}: PageProps<"/admin/notes/[id]">) {
  return (
    <AdminShell tab="notes" title="Edit note">
      <Editor params={params} />
    </AdminShell>
  );
}

// Rendered inside the shell's Suspense and login gate, so params and the DB are only read for the admin.
async function Editor({
  params,
}: {
  params: PageProps<"/admin/notes/[id]">["params"];
}) {
  const { id } = await params;
  const db = await getDb();
  const doc =
    db && ObjectId.isValid(id)
      ? await db.collection<NoteDoc>("notes").findOne({ _id: new ObjectId(id) })
      : null;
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
  const confirmed =
    doc.status === "published"
      ? await db!
          .collection<SubscriberDoc>("subscribers")
          .countDocuments({ status: "confirmed" })
      : 0;
  return (
    <>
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
      {doc.status === "published" && (
        <section
          aria-label="Email subscribers"
          className="mt-10 rounded-2xl border border-line p-5 text-sm leading-relaxed text-muted"
        >
          <h2 className="font-serif text-lg font-semibold text-starlight">
            Email subscribers
          </h2>
          {doc.emailedAt ? (
            <p className="mt-2">
              Sent {doc.emailedAt.toISOString().slice(0, 16).replace("T", " ")}{" "}
              UTC
              {doc.emailedCount !== undefined
                ? ` to ${doc.emailedCount} ${doc.emailedCount === 1 ? "person" : "people"}`
                : " (sending…)"}
              . A note is only ever emailed once.
            </p>
          ) : !canMailSubscribers() ? (
            <p className="mt-2">
              Off until a domain is verified in Resend and EMAIL_FROM is set
              (see the Subscribers tab).
            </p>
          ) : confirmed === 0 ? (
            <p className="mt-2">No confirmed subscribers yet.</p>
          ) : (
            <form
              action={emailNote}
              className="mt-3 flex flex-wrap items-center gap-3"
            >
              <input type="hidden" name="id" value={id} />
              <button className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather">
                Email this note to {confirmed}{" "}
                {confirmed === 1 ? "subscriber" : "subscribers"}
              </button>
              <span>Title, summary and a link. Only once per note.</span>
            </form>
          )}
        </section>
      )}
    </>
  );
}
