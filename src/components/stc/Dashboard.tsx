"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import LineChart from "./LineChart";

type Cls = "movies" | "series";
type Pick = "all" | Cls;
type Monthly = (number | null)[];
export type DashboardData = {
  months: string[];
  minViewers: number;
  minCell: number;
  sessionsTotal: number;
  start: string;
  daily: Record<Cls, (number | null)[]>;
  viewers: Record<Pick, number[][]>;
  lengthLabels: string[];
  lengths: Record<Cls, number[][]>;
  hdHours: Record<Cls, number[]>;
  genres: Record<Cls, Record<string, Monthly>>;
  titles: { t: string; c: string; g: string; v: number; s: number; h: number; m: Monthly; next: number[] }[];
  forecast: { start: string; actual: (number | null)[]; predicted: number[] };
};

const DAY = 86_400_000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const n1 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sum = (a: (number | null)[]) => a.reduce<number>((s, v) => s + (v ?? 0), 0);
const monthName = (m: string, long = false) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-US", { month: long ? "long" : "short", year: long ? "numeric" : undefined, timeZone: "UTC" });

function Panel({ title, note, children, className = "" }: { title: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-night-raised/40 p-5 sm:p-7 ${className}`}>
      <h2 className="font-sans text-xl font-semibold tracking-tight">{title}</h2>
      {note && <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

type Row = { key: string; label: string; value: number; display: string; on?: boolean };

/** Horizontal bars with the value written beside each one. With `onPick`, every row is a button. */
function Rows({ rows, onPick, max }: { rows: Row[]; onPick?: (key: string) => void; max?: number }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  const anyOn = rows.some((r) => r.on);
  return (
    <ul>
      {rows.map((r) => {
        const inner = (
          <>
            <span className="flex items-baseline justify-between gap-4 text-sm">
              <span className={`min-w-0 truncate ${r.on ? "font-medium text-starlight" : "text-muted group-hover:text-starlight"}`}>{r.label}</span>
              <span className="shrink-0 font-mono tabular-nums text-starlight">{r.display}</span>
            </span>
            <span
              aria-hidden
              className={`mt-1.5 block h-2 rounded-r-[4px] ${!anyOn ? "bg-feather" : r.on ? "bg-(--pick)" : "bg-dust"}`}
              style={{ width: `max(2px, ${((r.value / top) * 100).toFixed(2)}%)` }}
            />
          </>
        );
        return (
          <li key={r.key}>
            {onPick ? (
              <button type="button" aria-pressed={!!r.on} onClick={() => onPick(r.key)} className="group block min-h-11 w-full cursor-pointer py-1.5 text-left">
                {inner}
              </button>
            ) : (
              <div className="py-1.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** The months as bars, which are also the date filter: click one month, or drag across several. */
function MonthPicker({ months, perDay, from, to, onChange }: { months: string[]; perDay: number[]; from: number; to: number; onChange: (a: number, b: number) => void }) {
  const drag = useRef<number | null>(null);
  const top = Math.max(...perDay);
  const whole = from === 0 && to === months.length - 1;
  const at = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-month]");
    return el ? Number(el.dataset.month) : null;
  };
  return (
    <div
      className="flex touch-pan-y select-none items-end gap-[3px] sm:gap-2"
      onPointerMove={(e) => {
        if (drag.current === null) return;
        const k = at(e.clientX, e.clientY);
        if (k !== null) onChange(Math.min(drag.current, k), Math.max(drag.current, k));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      {months.map((m, i) => {
        const on = i >= from && i <= to;
        return (
          <button
            key={m}
            type="button"
            data-month={i}
            aria-pressed={on}
            aria-label={`${monthName(m, true)}: ${n0(perDay[i])} hours a day. Show only this month`}
            onPointerDown={(e) => {
              e.currentTarget.releasePointerCapture(e.pointerId);
              drag.current = i;
            }}
            onClick={() => onChange(i, i)}
            className="group min-w-0 flex-1 cursor-pointer"
          >
            <span className="block text-center font-mono text-[10px] tabular-nums text-muted max-sm:hidden">{n0(perDay[i])}</span>
            <span className="mt-1 flex h-28 items-end">
              <span
                className={`block w-full rounded-t-[4px] transition-colors ${whole ? "bg-feather group-hover:bg-feather-soft" : on ? "bg-(--pick)" : "bg-dust/50 group-hover:bg-dust"}`}
                style={{ height: `${((perDay[i] / top) * 100).toFixed(1)}%` }}
              />
            </span>
            <span className={`mt-1.5 block text-center text-[11px] leading-tight sm:text-xs ${on ? "text-starlight" : "text-dim"}`}>
              <span className="sm:hidden">{monthName(m).slice(0, 1)}</span>
              <span className="max-sm:hidden">{monthName(m)}</span>
              <span className="block h-3 text-[10px] leading-3 text-dim">{i === 0 || m.endsWith("-01") ? m.slice(0, 4) : ""}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function Dashboard({ data: d }: { data: DashboardData }) {
  const last = d.months.length - 1;
  const [cls, setCls] = useState<Pick>("all");
  const [[from, to], setRange] = useState<[number, number]>([0, last]);
  const [genre, setGenre] = useState<string | null>(null);
  const [title, setTitle] = useState(() => Math.max(0, d.titles.findIndex((t) => t.t === "Moana")));
  const [query, setQuery] = useState("");

  const t0 = Date.parse(`${d.start}T00:00:00Z`);
  const classes = useMemo<Cls[]>(() => (cls === "all" ? ["movies", "series"] : [cls]), [cls]);

  /** Every day with its month index, weekday and hours for the chosen type. */
  const days = useMemo(
    () =>
      d.daily.movies.map((_, i) => {
        const date = new Date(t0 + i * DAY);
        const vals = classes.map((c) => d.daily[c][i]);
        return {
          month: d.months.indexOf(date.toISOString().slice(0, 7)),
          weekday: date.getUTCDay(),
          hours: vals.every((v) => v === null) ? null : sum(vals),
        };
      }),
    [d, t0, classes],
  );

  const perDay = useMemo(
    () =>
      d.months.map((_, m) => {
        const v = days.filter((x) => x.month === m && x.hours !== null).map((x) => x.hours!);
        return sum(v) / Math.max(1, v.length);
      }),
    [d, days],
  );

  const view = useMemo(() => {
    const first = days.findIndex((x) => x.month === from);
    const inside = days.filter((x) => x.month >= from && x.month <= to);
    const seen = inside.filter((x) => x.hours !== null);
    const hours = sum(seen.map((x) => x.hours));
    // The average of the 7 days ending on each day, using days before the range where there are any.
    const average = inside.map((_, k) => {
      const w = days.slice(Math.max(0, first + k - 6), first + k + 1).filter((x) => x.hours !== null);
      return w.length < 4 ? null : sum(w.map((x) => x.hours)) / w.length;
    });
    const cut = (a: Monthly) => a.slice(from, to + 1);
    const weekday = WEEKDAYS.map((label, k) => {
      const v = seen.filter((x) => x.weekday === k);
      return { key: label, label, value: sum(v.map((x) => x.hours)) / Math.max(1, v.length) };
    });
    const lengths = d.lengthLabels.map((_, k) => sum(classes.flatMap((c) => d.lengths[c].slice(from, to + 1).map((r) => r[k]))));
    const genres = new Map<string, number>();
    for (const c of classes) for (const [g, m] of Object.entries(d.genres[c])) genres.set(g, (genres.get(g) ?? 0) + sum(cut(m)));
    const classHours = (c: Cls) => sum(d.daily[c].filter((_, i) => days[i].month >= from && days[i].month <= to));
    return {
      start: t0 + first * DAY,
      hours,
      daysSeen: seen.length,
      viewers: d.viewers[cls][from][to - from],
      daily: inside.map((x) => x.hours),
      average,
      weekday,
      lengths,
      genres: [...genres].filter(([, h]) => h > 0).sort((a, b) => b[1] - a[1]),
      hd: classes.map((c) => ({ c, share: sum(d.hdHours[c].slice(from, to + 1)) / Math.max(1, classHours(c)) })),
      seriesShare: classHours("series") / Math.max(1, classHours("series") + classHours("movies")),
    };
  }, [d, days, from, to, cls, classes, t0]);

  const ranked = useMemo(() => {
    const whole = from === 0 && to === last;
    return d.titles
      .map((t, i) => ({ i, t, h: whole ? t.h : sum(t.m.slice(from, to + 1)) }))
      .filter((x) => (cls === "all" || x.t.c === cls) && (!genre || x.t.g === genre) && x.h > 0)
      .sort((a, b) => b.h - a.h)
      .slice(0, 10);
  }, [d, from, to, last, cls, genre]);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? d.titles.map((t, i) => ({ t, i })).filter((x) => x.t.t.toLowerCase().includes(q)).slice(0, 6) : [];
  }, [d, query]);

  const chosen = d.titles[title];
  const totalLengths = sum(view.lengths);
  const filtered = cls !== "all" || genre !== null || from !== 0 || to !== last;
  const period = from === to ? monthName(d.months[from], true) : `${monthName(d.months[from], true)} to ${monthName(d.months[to], true)}`;
  const kpis = [
    { label: "hours watched", value: n0(view.hours) },
    { label: "viewers", value: n0(view.viewers) },
    { label: "hours per viewer", value: n1(view.hours / Math.max(1, view.viewers)) },
    { label: "hours a day", value: n0(view.hours / Math.max(1, view.daysSeen)) },
  ];
  const pickTitle = (i: number) => {
    setTitle(i);
    setQuery("");
  };
  const select = "min-h-11 rounded-lg border border-line bg-night-raised px-3 text-sm text-starlight";

  return (
    <div className="grid gap-5">
      <div className="sticky top-[72px] z-20 -mx-2 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-night px-4 py-3 max-md:static">
        <div role="group" aria-label="Type" className="flex rounded-full border border-line p-1">
          {(["all", "movies", "series"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cls === c}
              onClick={() => {
                setCls(c);
                if (genre && c !== "all" && !d.genres[c][genre]) setGenre(null);
              }}
              className={`min-h-9 cursor-pointer rounded-full px-4 text-sm font-medium capitalize transition-colors max-sm:min-h-11 ${cls === c ? "bg-feather-deep text-on-accent" : "text-muted hover:text-starlight"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          <label htmlFor="from">From</label>
          <select id="from" className={select} value={from} onChange={(e) => setRange([+e.target.value, Math.max(+e.target.value, to)])}>
            {d.months.map((m, i) => (
              <option key={m} value={i}>{`${monthName(m)} ${m.slice(0, 4)}`}</option>
            ))}
          </select>
          <label htmlFor="to">to</label>
          <select id="to" className={select} value={to} onChange={(e) => setRange([Math.min(from, +e.target.value), +e.target.value])}>
            {d.months.map((m, i) => (
              <option key={m} value={i}>{`${monthName(m)} ${m.slice(0, 4)}`}</option>
            ))}
          </select>
        </div>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setCls("all");
              setRange([0, last]);
              setGenre(null);
            }}
            className="min-h-11 cursor-pointer text-sm font-medium text-feather-soft hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <dl aria-live="polite" className="grid grid-cols-2 gap-x-6 gap-y-6 px-2 py-4 md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col-reverse">
            <dt className="mt-1 text-sm text-muted">{k.label}</dt>
            <dd className="font-sans text-[clamp(30px,4vw,46px)] font-semibold leading-none tracking-tight">{k.value}</dd>
          </div>
        ))}
      </dl>

      <Panel title="Hours watched per day, by month" note="Click a month to see only that month, or drag across a few.">
        <MonthPicker months={d.months} perDay={perDay} from={from} to={to} onChange={(a, b) => setRange([a, b])} />
      </Panel>

      <Panel title={`Day by day, ${period}`}>
        <LineChart
          start={view.start}
          label={`Hours watched per day, ${period}`}
          lines={[
            { name: "7-day average", values: view.average, tone: "accent" },
            { name: "Each day", values: view.daily, tone: "quiet" },
          ]}
        />
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Panel title={genre ? `Most-watched titles in ${genre.toLowerCase()}` : "Most-watched titles"} note="Hours, with episodes counted under their show. Pick one to see more about it below.">
          {ranked.length ? (
            <Rows
              rows={ranked.map((x) => ({ key: String(x.i), label: x.t.t, value: x.h, display: n0(x.h), on: x.i === title }))}
              onPick={(k) => pickTitle(+k)}
            />
          ) : (
            <p className="text-sm text-muted">No title has enough viewers here. Try a longer period or another genre.</p>
          )}
        </Panel>
        <Panel title="Genres" note="Hours. Pick one to filter the titles.">
          <Rows
            rows={view.genres.map(([g, h]) => ({ key: g, label: g, value: h, display: n0(h), on: g === genre }))}
            onPick={(g) => setGenre(g === genre ? null : g)}
          />
        </Panel>
      </div>

      <Panel title="If you watched this, watch next" note="Suggestions from the item-KNN recommender: titles watched by the same people. This part covers all 14 months.">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <label htmlFor="find" className="text-sm text-muted">
              Find a title
            </label>
            <input
              id="find"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && found[0]) pickTitle(found[0].i);
              }}
              autoComplete="off"
              placeholder="e.g. Vikings"
              className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-night-raised px-3 text-base text-starlight placeholder:text-dim"
            />
            {query.trim() && (
              <ul className="mt-2">
                {found.map((x) => (
                  <li key={x.i}>
                    <button type="button" onClick={() => pickTitle(x.i)} className="min-h-11 w-full cursor-pointer border-b border-line text-left text-sm hover:text-feather-soft">
                      {x.t.t}
                    </button>
                  </li>
                ))}
                {!found.length && <li className="py-3 text-sm text-muted">Not found. Only titles with {d.minViewers} viewers or more are here.</li>}
              </ul>
            )}
            <p className="mt-7 text-balance font-sans text-2xl font-semibold tracking-tight">{chosen.t}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {chosen.c === "series" ? "Series" : "Movie"}, {chosen.g.toLowerCase()}. {n0(chosen.v)} viewers watched {n0(chosen.h)} hours, {n1(chosen.h / chosen.v)} each.
            </p>
          </div>
          <div aria-live="polite">
            <p className="text-sm text-muted">Watch next</p>
            {chosen.next.length ? (
              <ol className="mt-2 border-t border-line">
                {chosen.next.map((k) => (
                  <li key={k} className="border-b border-line">
                    <button type="button" onClick={() => pickTitle(k)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 text-left hover:text-feather-soft">
                      <span className="font-medium">{d.titles[k].t}</span>
                      <span className="shrink-0 text-sm text-muted">{d.titles[k].g}</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-muted">Too few viewers in common with other titles to suggest anything.</p>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Day of the week" note="Average hours a day.">
          <Rows rows={view.weekday.map((r) => ({ ...r, display: n0(r.value) }))} />
        </Panel>
        <Panel title="How long a session lasts" note="Share of sessions over a minute.">
          <Rows
            max={1}
            rows={d.lengthLabels.map((l, k) => ({ key: l, label: l, value: view.lengths[k] / Math.max(1, totalLengths), display: `${Math.round((view.lengths[k] / Math.max(1, totalLengths)) * 100)}%` }))}
          />
        </Panel>
        <Panel title="Hours watched in HD" note="Each episode was available in one quality only, so for series this is the catalogue, not a choice.">
          <Rows max={1} rows={view.hd.map((x) => ({ key: x.c, label: x.c === "movies" ? "Movies" : "Series", value: x.share, display: `${Math.round(x.share * 100)}%` }))} />
          {cls === "all" && <p className="mt-5 text-sm leading-relaxed text-muted">Series are {Math.round(view.seriesShare * 100)}% of all hours in this period.</p>}
        </Panel>
      </div>

      <Panel title="Forecast against what happened" note="The last 12 weeks. Each week was predicted from the days before it, and was off by about 10% on average. The filters above don't change this chart.">
        <LineChart
          start={Date.parse(`${d.forecast.start}T00:00:00Z`)}
          label="Forecast and actual hours per day"
          lines={[
            { name: "Forecast (Holt-Winters)", values: d.forecast.predicted, tone: "accent" },
            { name: "Actual", values: d.forecast.actual, tone: "quiet" },
          ]}
        />
      </Panel>

      <details className="group rounded-2xl border border-line p-5 sm:px-7">
        <summary className="cursor-pointer text-sm font-medium text-feather-soft">Show the monthly numbers as a table</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Month</th>
                <th scope="col" className="py-2 pr-4 font-medium">Viewers</th>
                <th scope="col" className="py-2 font-medium">Hours a day</th>
              </tr>
            </thead>
            <tbody>
              {d.months.map((m, i) => (
                <tr key={m} className="border-b border-line/60">
                  <th scope="row" className="py-2 pr-4 text-left font-normal">{monthName(m, true)}</th>
                  <td className="py-2 pr-4 font-mono tabular-nums">{n0(d.viewers[cls][i][0])}</td>
                  <td className="py-2 font-mono tabular-nums">{n0(perDay[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
