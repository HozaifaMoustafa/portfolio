import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import NotesIndex from "@/components/notes/NotesIndex";
import { formatDate, getPublishedNotes } from "@/lib/notes-db";
import SubscribeBox from "@/components/notes/SubscribeBox";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Notes",
  description: "Short notes by Hozaifa Moustafa on data pipelines, analysis, machine learning and teaching: what worked, what didn't, and why.",
  alternates: { canonical: "/notes", types: { "application/rss+xml": "/notes/rss.xml" } },
};

export default async function NotesPage() {
  const notes = await getPublishedNotes();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-dim">Notes</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            What I learn while building and teaching.
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">
            Short write-ups from real projects and classes: the problem, what I tried, and what I&apos;d do next time.
          </p>
          {notes.length === 0 ? (
            <p className="mt-16 max-w-[55ch] border-t border-line pt-10 text-base text-muted">
              The first notes are on their way. Meanwhile, the{" "}
              <Link href="/work" className="text-feather-soft hover:underline">
                case studies
              </Link>{" "}
              go through whole projects step by step.
            </p>
          ) : (
            <NotesIndex
              notes={notes.map((n) => ({
                slug: n.slug,
                title: n.title,
                summary: n.summary,
                tags: n.tags,
                date: formatDate(n.publishedAt),
                minutes: n.minutes,
              }))}
            />
          )}
          {hasDb() && <SubscribeBox className="mt-16 max-w-2xl" />}
          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link href="/" className="text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Home
            </Link>
            <a href="/notes/rss.xml" className="text-dim transition-colors hover:text-feather-soft">
              RSS feed
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
