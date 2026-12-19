import Link from "next/link";
import { formatDate, type Note } from "@/lib/notes-db";

/* Home: the three newest notes. Renders nothing until the first note is published. */

export default function LatestNotes({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return null;
  const shown = notes.slice(0, 3);
  return (
    <section id="notes" aria-labelledby="notes-title" className="border-t border-line bg-night px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-dim">Notes</p>
            <h2 id="notes-title" className="mt-3 font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
              Lately, in writing.
            </h2>
          </div>
          <Link href="/notes" className="text-sm font-medium text-feather-soft hover:underline">
            All notes <span aria-hidden>→</span>
          </Link>
        </div>
        <ul className={`mt-10 grid gap-5 ${shown.length > 1 ? "md:grid-cols-3" : ""}`}>
          {shown.map((n) => (
            <li key={n.slug}>
              <Link href={`/notes/${n.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-night-raised/30 p-6 transition-colors hover:border-feather">
                <span className="text-xs text-dim">
                  {formatDate(n.publishedAt)} · {n.minutes} min
                </span>
                <span className="mt-2 font-serif text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-feather-soft" dir="auto">
                  {n.title}
                </span>
                <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted" dir="auto">
                  {n.summary}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
