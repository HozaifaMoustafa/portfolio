import type { Metadata } from "next";
import Link from "next/link";
import { ObjectId } from "mongodb";
import AdminShell from "@/components/admin/AdminShell";
import ChapterEditor from "@/components/admin/ChapterEditor";
import { getDb } from "@/lib/db";
import { BOOK_ID, coverUrl, type BookDoc, type ChapterDoc } from "@/lib/novel-db";

export const metadata: Metadata = { title: "Edit chapter · Admin", robots: { index: false, follow: false } };

export default function EditChapterPage({ params }: PageProps<"/admin/novel/[id]">) {
  return (
    <AdminShell tab="novel" title="Edit chapter">
      <Editor params={params} />
    </AdminShell>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/novel/[id]">["params"] }) {
  const { id } = await params;
  const db = await getDb();
  const doc = db && ObjectId.isValid(id) ? await db.collection<ChapterDoc>("chapters").findOne({ _id: new ObjectId(id) }) : null;
  if (!db || !doc)
    return (
      <p className="mt-8 text-muted">
        This chapter doesn&apos;t exist (maybe it was deleted).{" "}
        <Link href="/admin/novel" className="text-feather-soft hover:underline">
          Back to the chapters
        </Link>
      </p>
    );
  const book = await db.collection<BookDoc>("settings").findOne({ _id: BOOK_ID });
  return <ChapterEditor id={id} book={book?.title ?? { ar: "", en: "" }} cover={coverUrl(book)} chapter={{ number: doc.number, scene: doc.scene, status: doc.status, ar: doc.ar, en: doc.en, autoEn: Boolean(doc.autoEn) }} />;
}
