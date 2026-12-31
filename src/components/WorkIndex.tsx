"use client";

import { useState } from "react";
import { DISCIPLINES, SELECTED, SIDE, withFacts, type Discipline, type ProjectFacts } from "@/content/projects";
import { SelectedCard, SideRow } from "@/components/Work";
import WorkSky from "@/components/sky/WorkSky";

/*
 * /work: every project, filterable by discipline. Case studies first, then the rest.
 * The filter is plain state: no URL params, nothing to break.
 */

export default function WorkIndex({ stars = {}, facts }: { stars?: Record<string, number>; facts?: Record<string, ProjectFacts> }) {
  const [filter, setFilter] = useState<Discipline | "All">("All");
  const keep = (d: Discipline[]) => filter === "All" || d.includes(filter);
  const selected = SELECTED.filter((p) => keep(p.disciplines));
  const side = SIDE.filter((p) => keep(p.disciplines));

  return (
    <>
      <WorkSky filter={filter} onFilter={setFilter} facts={facts}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by discipline">
        {(["All", ...DISCIPLINES] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setFilter(d)}
            aria-pressed={filter === d}
            className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
              filter === d
                ? "border-feather bg-feather/15 text-starlight"
                : "border-line text-muted hover:border-feather hover:text-starlight"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      </WorkSky>

      <section aria-labelledby="case-studies" className="mt-12">
        <h2 id="case-studies" className="text-sm font-medium text-dim">
          Case studies <span className="tabular-nums">({selected.length})</span>
        </h2>
        {selected.length > 0 ? (
          <ul className="mt-6 grid gap-6 lg:grid-cols-3">
            {selected.map((p) => (
              <li key={p.slug}>
                <SelectedCard project={withFacts(p, facts)} stars={p.repo ? stars[p.repo] : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-muted">No case study in this discipline yet.</p>
        )}
      </section>

      <section aria-labelledby="side-projects" className="mt-16">
        <h2 id="side-projects" className="text-sm font-medium text-dim">
          More projects <span className="tabular-nums">({side.length})</span>
        </h2>
        {side.length > 0 ? (
          <ul className="mt-6 border-t border-line">
            {side.map((p) => (
              <li key={p.slug}>
                <SideRow project={withFacts(p, facts)} stars={p.repo ? stars[p.repo] : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-muted">No other project in this discipline yet.</p>
        )}
      </section>
    </>
  );
}
