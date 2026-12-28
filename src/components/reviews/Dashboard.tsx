"use client";

import { useMemo, useState } from "react";
import { Panel, Rows } from "@/components/dash/parts";

/** Counts by phone line, then year. Written by the amazon-review-sentiment repo. */
type Cube = number[][];
export type ReviewData = {
  lines: string[];
  years: number[];
  /** 1 star first. */
  stars: Cube[];
  topics: { name: string; all: Cube; unhappy: Cube }[];
  first: string;
  last: string;
};

/** Below this many reviews a percentage says little, so none is shown. */
const MIN = 30;
const n0 = (v: number) => v.toLocaleString("en-US");
/** How sure to be before saying two groups differ: 2.6 standard errors, about 99%, because eleven subjects are compared at once. */
const SURE = 2.6;
const pct = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;

export default function Dashboard({ data: d }: { data: ReviewData }) {
  const last = d.years.length - 1;
  const [line, setLine] = useState<number | null>(null);
  const [[from, to], setRange] = useState<[number, number]>([0, last]);

  const view = useMemo(() => {
    const add = (c: Cube, lines: number[], a: number, b: number) => lines.reduce((s, l) => s + c[l].slice(a, b + 1).reduce((x, y) => x + y, 0), 0);
    const lines = line === null ? d.lines.map((_, i) => i) : [line];
    const stars = d.stars.map((c) => add(c, lines, from, to));
    const total = stars.reduce((a, b) => a + b, 0);
    const unhappy = stars[0] + stars[1];
    return {
      stars,
      total,
      unhappy,
      average: stars.reduce((s, n, i) => s + n * (i + 1), 0) / Math.max(1, total),
      years: d.years.map((_, y) => d.stars.reduce((s, c) => s + add(c, lines, y, y), 0)),
      phones: d.lines.map((name, l) => {
        const n = d.stars.reduce((s, c) => s + add(c, [l], from, to), 0);
        return { name, l, n, bad: add(d.stars[0], [l], from, to) + add(d.stars[1], [l], from, to) };
      }),
      topics: d.topics.map((t) => {
        const all = add(t.all, lines, from, to);
        const bad = add(t.unhappy, lines, from, to);
        return { name: t.name, all, bad, other: all - bad };
      }),
    };
  }, [d, line, from, to]);

  const enough = view.total >= MIN;
  const compare = view.unhappy >= MIN && view.total - view.unhappy >= MIN;
  const good = view.total - view.unhappy;
  const topics = view.topics
    .map((t) => {
      const bad = t.bad / Math.max(1, view.unhappy);
      const other = t.other / Math.max(1, good);
      const p = t.all / Math.max(1, view.total);
      const error = Math.sqrt(p * (1 - p) * (1 / Math.max(1, view.unhappy) + 1 / Math.max(1, good)));
      const gap = bad - other;
      return { name: t.name, bad, other, gap, side: Math.abs(gap) <= SURE * error ? 0 : gap > 0 ? 1 : -1 };
    })
    .sort((x, y) => y.gap - x.gap);
  const topicMax = Math.max(0.01, ...topics.flatMap((t) => [t.bad, t.other]));
  const groups = [
    { title: "Unhappy buyers bring these up more", rows: topics.filter((t) => t.side === 1) },
    { title: "No clear difference", rows: topics.filter((t) => t.side === 0) },
    { title: "Everyone else brings these up more", rows: topics.filter((t) => t.side === -1) },
  ].filter((g) => g.rows.length);
  const lead = topics[0].side === 1 ? topics[0] : null;
  const filtered = line !== null || from !== 0 || to !== last;
  const whole = from === 0 && to === last;
  const yearTop = Math.max(1, ...view.years);
  const select = "min-h-11 rounded-lg border border-line bg-night-raised px-3 text-sm text-starlight";
  const kpis = [
    { label: "reviews", value: n0(view.total) },
    { label: "stars on average", value: enough ? view.average.toFixed(1) : "–" },
    { label: "unhappy buyers, 1 or 2 stars", value: enough ? pct(view.unhappy, view.total) : "–" },
    { label: "gave 5 stars", value: enough ? pct(view.stars[4], view.total) : "–" },
  ];

  return (
    <div className="grid gap-5">
      <div className="sticky top-[72px] z-20 -mx-2 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-night px-4 py-3 max-md:static">
        <div className="flex items-center gap-2 text-sm text-muted">
          <label htmlFor="phone">Phone</label>
          <select id="phone" className={select} value={line ?? ""} onChange={(e) => setLine(e.target.value === "" ? null : +e.target.value)}>
            <option value="">All Samsung phones</option>
            {d.lines.map((l, i) => (
              <option key={l} value={i}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          <label htmlFor="from">From</label>
          <select id="from" className={select} value={from} onChange={(e) => setRange([+e.target.value, Math.max(+e.target.value, to)])}>
            {d.years.map((y, i) => (
              <option key={y} value={i}>
                {y}
              </option>
            ))}
          </select>
          <label htmlFor="to">to</label>
          <select id="to" className={select} value={to} onChange={(e) => setRange([Math.min(from, +e.target.value), +e.target.value])}>
            {d.years.map((y, i) => (
              <option key={y} value={i}>
                {y}
              </option>
            ))}
          </select>
        </div>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setLine(null);
              setRange([0, last]);
            }}
            className="min-h-11 cursor-pointer text-sm font-medium text-feather-soft hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <dl aria-live="polite" className="grid grid-cols-2 gap-x-6 gap-y-6 px-2 py-4 md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{k.label}</dt>
            <dd className="font-sans text-[clamp(30px,4vw,46px)] font-semibold leading-none tracking-tight">{k.value}</dd>
          </div>
        ))}
      </dl>
      {!enough && <p className="-mt-2 px-2 text-sm text-muted">Fewer than {MIN} reviews here, too few for percentages. Choose more years or all phones.</p>}

      <Panel title="What unhappy buyers write about">
        {compare ? (
          <>
            <p aria-live="polite" className="max-w-[34ch] text-balance font-sans text-[clamp(22px,2.6vw,30px)] font-semibold leading-snug tracking-tight">
              {lead ? (
                <>
                  {lead.name}: <span className="text-(--bad-text)">{Math.round(lead.bad * 100)}%</span> of unhappy buyers bring it up, against {Math.round(lead.other * 100)}% of everyone else.
                </>
              ) : (
                "No subject clearly sets unhappy buyers apart here."
              )}
            </p>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-[3px] bg-(--bad)" /> {n0(view.unhappy)} unhappy buyers
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-[3px] bg-feather" /> {n0(good)} everyone else
              </span>
            </p>
            {groups.map((g) => (
              <div key={g.title} className="mt-8 border-t border-line pt-5">
                <h3 className="font-sans text-base font-semibold">{g.title}</h3>
                <ul className="mt-4 grid gap-5 md:gap-3">
                  {g.rows.map((t) => (
                    <li key={t.name} className="grid gap-x-8 md:grid-cols-[15rem_1fr] md:items-center">
                      <p className="text-sm">{t.name}</p>
                      <div>
                        {[
                          { k: "unhappy buyers", v: t.bad, c: "bg-(--bad)" },
                          { k: "everyone else", v: t.other, c: "bg-feather" },
                        ].map((b) => (
                          <p key={b.k} className="flex items-center gap-2.5 pr-12">
                            <span aria-hidden className={`block h-2 rounded-r-[4px] ${b.c}`} style={{ width: `max(2px, ${((b.v / topicMax) * 100).toFixed(1)}%)` }} />
                            <span className="-mr-12 w-10 shrink-0 font-mono text-sm leading-5 tabular-nums">{Math.round(b.v * 100)}%</span>
                            <span className="sr-only">of {b.k}</span>
                          </p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        ) : (
          <p className="text-sm text-muted">
            Only {n0(view.unhappy)} unhappy {view.unhappy === 1 ? "buyer" : "buyers"} here, and comparing takes at least {MIN}. Choose more years or all phones.
          </p>
        )}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Panel title="Unhappy buyers by phone" note="Share of reviews with 1 or 2 stars. Pick a phone to filter the page. A gap of a few points can be chance.">
          <Rows
            rows={view.phones
              .filter((p) => p.n >= MIN)
              .sort((a, b) => b.bad / b.n - a.bad / a.n)
              .map((p) => ({ key: String(p.l), label: p.name, value: p.bad / p.n, display: `${pct(p.bad, p.n)} of ${n0(p.n)}`, on: p.l === line, fill: "bg-(--bad)" }))}
            max={Math.max(0.01, ...view.phones.filter((p) => p.n >= MIN).map((p) => p.bad / p.n))}
            onPick={(k) => setLine(+k === line ? null : +k)}
          />
          <p className="mt-4 text-sm text-muted">Other Galaxy is the J3, Nexus, Express and XCover.</p>
          {view.phones.some((p) => p.n < MIN) && <p className="mt-1 text-sm text-muted">Phones with fewer than {MIN} reviews in these years are left out.</p>}
        </Panel>
        <Panel title="Stars given" note="1 and 2 stars are the unhappy buyers.">
          <Rows
            max={1}
            rows={[4, 3, 2, 1, 0].map((s) => ({
              key: String(s),
              label: s === 0 ? "1 star" : `${s + 1} stars`,
              value: view.stars[s] / Math.max(1, view.total),
              display: enough ? pct(view.stars[s], view.total) : n0(view.stars[s]),
              fill: s < 2 ? "bg-(--bad)" : undefined,
            }))}
          />
        </Panel>
      </div>

      <Panel title="Reviews by year" note="Click a year to see only that year. The files were collected in August 2024 and hold far more recent reviews than old ones, so 2024 weighs most.">
        <div className="flex items-end gap-[3px] sm:gap-2">
          {d.years.map((y, i) => {
            const on = i >= from && i <= to;
            return (
              <button key={y} type="button" aria-pressed={on} aria-label={`${y}: ${n0(view.years[i])} reviews. Show only this year`} onClick={() => setRange([i, i])} className="group min-w-0 flex-1 cursor-pointer">
                <span className="block text-center font-mono text-xs tabular-nums text-muted max-sm:hidden">{n0(view.years[i])}</span>
                <span className="mt-1 flex h-28 items-end">
                  <span
                    className={`block w-full rounded-t-[4px] transition-colors ${whole ? "bg-feather group-hover:bg-feather-soft" : on ? "bg-(--pick)" : "bg-dust/50 group-hover:bg-dust"}`}
                    style={{ height: `max(${view.years[i] ? 2 : 0}px, ${((view.years[i] / yearTop) * 100).toFixed(1)}%)` }}
                  />
                </span>
                <span className={`mt-1.5 block text-center text-[11px] sm:text-xs ${on ? "text-starlight" : "text-dim"}`}>
                  <span className="sm:hidden">{String(y).slice(2)}</span>
                  <span className="max-sm:hidden">{y}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Panel>

      <details className="group rounded-2xl border border-line p-5 sm:px-7">
        <summary className="-my-3 min-h-11 cursor-pointer py-3 text-sm font-medium text-feather-soft">Show the numbers by phone as a table</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Phone</th>
                <th scope="col" className="py-2 pr-4 font-medium">Reviews</th>
                <th scope="col" className="py-2 font-medium">1 or 2 stars</th>
              </tr>
            </thead>
            <tbody>
              {view.phones.map((p) => (
                <tr key={p.l} className="border-b border-line/60">
                  <th scope="row" className="py-2 pr-4 text-left font-normal">{p.name}</th>
                  <td className="py-2 pr-4 font-mono tabular-nums">{n0(p.n)}</td>
                  <td className="py-2 font-mono tabular-nums">{n0(p.bad)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
