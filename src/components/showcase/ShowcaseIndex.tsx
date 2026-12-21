"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DOMAINS, TOOLS, type Domain, type ShowcaseEntry, type Tool } from "@/content/showcase";

/* The showcase grid with domain and tool filters. Shows a designed empty state until real entries exist. */

function Chips<T extends string>({
  label,
  all,
  value,
  onChange,
}: {
  label: string;
  all: readonly T[];
  value: T | "All";
  onChange: (v: T | "All") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="mr-1 text-sm text-dim">{label}</span>
      {(["All", ...all] as const).map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onChange(d)}
          aria-pressed={value === d}
          className={`min-h-11 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
            value === d ? "border-feather bg-feather/15 text-starlight" : "border-line text-muted hover:border-feather hover:text-starlight"
          }`}
        >
          {d}
        </button>
      ))}
    </div>
  );
}

export default function ShowcaseIndex({ entries }: { entries: ShowcaseEntry[] }) {
  const [domain, setDomain] = useState<Domain | "All">("All");
  const [tool, setTool] = useState<Tool | "All">("All");
  const items = entries.filter((e) => (domain === "All" || e.domain === domain) && (tool === "All" || e.tool === tool));

  if (entries.length === 0) {
    return (
      <div className="mt-12 rounded-3xl border border-dashed border-line bg-night-raised/40 p-8 md:p-12">
        <p className="font-serif text-2xl font-semibold tracking-tight">The first projects are on their way.</p>
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
          They come from the current EraaSoft cohort as each team finishes its capstone. Every project appears only with
          its team&apos;s consent.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map((d) => (
            <li key={d} className="flex items-center gap-3 rounded-2xl border border-line px-5 py-4">
              <span className="h-1.5 w-1.5 rounded-full bg-dust" aria-hidden />
              <span className="text-sm text-muted">{d}</span>
              <span className="ml-auto text-xs text-dim">soon</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 grid gap-3">
        <Chips label="Domain" all={DOMAINS} value={domain} onChange={setDomain} />
        <Chips label="Tool" all={TOOLS} value={tool} onChange={setTool} />
      </div>
      {items.length === 0 ? (
        <p className="mt-10 text-muted">No projects for this pair yet.</p>
      ) : (
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((e) => (
            <li key={e.slug}>
              <Link
                href={`/showcase/${e.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-night-raised transition-colors hover:border-feather"
              >
                <div className="relative aspect-[16/10] bg-night-deep">
                  {e.cover && <Image src={e.cover} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" unoptimized={e.cover.startsWith("/showcase/media/")} />}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm text-dim">
                    {e.domain} · {e.company}
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold tracking-tight">{e.title}</p>
                  <p className="mt-2 text-sm text-muted">{e.team.join(", ")}</p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{e.tool}</span>
                    <span className="text-sm font-medium text-feather-soft group-hover:underline">
                      View project <span aria-hidden>→</span>
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
