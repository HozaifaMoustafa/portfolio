import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ChapterDrop from "@/components/admin/ChapterDrop";
import CoverBox from "@/components/admin/CoverBox";
import { getDb } from "@/lib/db";
import { countWords } from "@/lib/halcyon/manuscript";
import { formatDate } from "@/lib/notes-db";
import { BOOK_ID, coverUrl, type BookDoc, type ChapterDoc } from "@/lib/novel-db";
import { newChapter, saveBookTitle } from "./actions";

export const metadata: Metadata = { title: "Novel · Admin", robots: { index: false, follow: false } };

export default function AdminNovelPage() {
  return (
    <AdminShell tab="novel" title="The novel">
      <Chapters />
    </AdminShell>
  );
}

const STATUS = { hidden: "Hidden", excerpt: "Excerpt live", full: "Live" };

async function Chapters() {
  const db = await getDb();
  const [book, list] = db
    ? await Promise.all([db.collection<BookDoc>("settings").findOne({ _id: BOOK_ID }), db.collection<ChapterDoc>("chapters").find().sort({ number: 1 }).toArray()])
    : [null, []];
  const field = "w-full rounded-xl border border-line bg-night-deep px-4 py-2.5 text-base text-starlight placeholder:text-dust focus:border-feather focus:outline-none";
  return (
    <>
      <ChapterDrop />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <form action={newChapter}>
          <button className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-starlight hover:border-feather">Start an empty chapter</button>
        </form>
        <Link href="/halcyon/novel" className="text-sm text-muted hover:text-starlight">
          Open the public book <span aria-hidden>↗</span>
        </Link>
      </div>
      {list.length > 0 && (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {list.map((c) => (
            <li key={c._id.toHexString()}>
              <Link href={`/admin/novel/${c._id.toHexString()}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4 hover:bg-night-raised/40">
                <span className="w-8 font-serif text-lg text-dim">{c.number}</span>
                <span className="min-w-0 flex-1 font-serif text-lg font-semibold" dir="auto">
                  {c.ar.title || c.en.title || "Untitled"}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c.status === "hidden" ? "bg-night-raised text-dim" : "bg-feather-deep/40 text-feather-soft"}`}>{STATUS[c.status]}</span>
                <span className="text-xs text-dim">
                  {(["ar", "en"] as const).filter((l) => c[l].body.trim()).map((l) => `${l === "ar" ? "Arabic" : "English"} ${countWords(c[l].body).toLocaleString("en")} words`).join(", ") || "No text yet"}, edited {formatDate(c.updatedAt.toISOString())}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <CoverBox url={coverUrl(book)} />
      <form action={saveBookTitle} className="mt-12 grid max-w-2xl gap-4 sm:grid-cols-2">
        <h2 className="font-serif text-xl font-semibold sm:col-span-2">Title of the book</h2>
        <label className="grid gap-1.5 text-sm text-muted">
          Arabic
          <input name="ar" dir="rtl" lang="ar" maxLength={80} defaultValue={book?.title?.ar} placeholder="الرواية" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm text-muted">
          English
          <input name="en" maxLength={80} defaultValue={book?.title?.en} placeholder="The novel" className={field} />
        </label>
        <p className="text-sm text-dim sm:col-span-2">Saving makes it public straight away. It is written on the leather cover; with a cover picture, it is what screen readers say. Leave both empty to keep “الرواية / The novel”.</p>
        <button className="w-fit rounded-full border border-line px-5 py-2.5 text-sm font-medium text-starlight hover:border-feather">Save the title</button>
      </form>
    </>
  );
}
