"use client";

import { useState } from "react";
import Link from "next/link";

/* The list on /notes, with tag filter chips. Gets card data only (no bodies), from the server page. */

export type NoteCard = { slug: string; title: string; summary: string; tags: string[]; date: string; minutes: number; cover?: string };

export default function NotesIndex({ notes }: { notes: NoteCard[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(notes.flatMap((n) => n.tags))].sort();
  const shown = tag ? notes.filter((n) => n.tags.includes(tag)) : notes;

  return (
    <div className="mt-12">
      {tags.length > 1 && (
        <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {[null, ...tags].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={`min-h-11 rounded-full border px-4 py-1.5 text-sm transition-colors ${
                tag === t ? "border-feather bg-feather-deep/30 text-starlight" : "border-line text-muted hover:border-feather hover:text-starlight"
              }`}
            >
              {t ?? "All"}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {shown.map((n) => (
          <li key={n.slug}>
            <Link href={`/notes/${n.slug}`} className="group grid gap-2 py-8 md:grid-cols-[160px_1fr] md:gap-8">
              <span className="pt-1.5 text-sm text-dim">
                {n.date} · {n.minutes} min
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-[clamp(22px,2.4vw,30px)] font-semibold leading-tight tracking-tight transition-colors group-hover:text-feather-soft" dir="auto">
                  {n.title}
                </span>
                <span className="mt-2 block max-w-[65ch] text-base leading-relaxed text-muted" dir="auto">
                  {n.summary}
                </span>
                {n.tags.length > 0 && (
                  <span className="mt-3 flex flex-wrap gap-2">
                    {n.tags.map((t) => (
                      <span key={t} className="rounded-full bg-night-raised px-2.5 py-0.5 text-xs text-dim">
                        {t}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
