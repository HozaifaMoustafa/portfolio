"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DashboardData } from "./Dashboard";

/*
 * The most-watched titles, month by month, on a TV. Animation is coral and everything else is lilac, so you see
 * the cartoons take the screen over. It plays once, stops off screen, and has a pause button. With reduced motion
 * nothing starts by itself and the rows change without sliding.
 */

const TOP = 8;
const STEP_MS = 1700;
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const longMonth = (m: string) => new Date(`${m}-15T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function PlayMonths({ data }: { data: Pick<DashboardData, "months" | "titles"> }) {
  const { months, titles } = data;
  const last = months.length - 1;
  const box = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState(last);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  /** Counts the starts: each one switches the screen on again. */
  const [starts, setStarts] = useState(0);

  const charts = useMemo(
    () =>
      months.map((_, i) =>
        titles
          .filter((t) => t.m[i] !== null)
          .sort((a, b) => (b.m[i] ?? 0) - (a.m[i] ?? 0))
          .slice(0, TOP)
          .map((t) => ({ key: `${t.c}:${t.t}`, name: t.t, cartoon: t.g === "Animation", hours: t.m[i] ?? 0 })),
      ),
    [months, titles],
  );
  // Every title that is ever in the chart keeps its own row, so a row slides to its new place instead of being replaced.
  const everyone = useMemo(() => [...new Map(charts.flat().map((r) => [r.key, r])).values()], [charts]);
  const now = charts[month];
  const cartoons = now.filter((r) => r.cartoon).length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let first = true;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (!e.isIntersecting || !first || still) return;
        first = false;
        setMonth(0);
        setStarts(1);
        setPlaying(true);
      },
      { threshold: 0.5 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => (month >= last ? setPlaying(false) : setMonth(month + 1)), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, visible, month, last]);

  const ended = !playing && month === last;
  const toggle = () => {
    if (ended) {
      setMonth(0);
      setStarts(starts + 1);
    }
    setPlaying(!playing);
  };

  return (
    <section aria-labelledby="months-title">
      <h2 id="months-title" className="text-balance font-sans text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1] tracking-tight">
        Watch the cartoons take over
      </h2>
      <p className="mt-2 max-w-[62ch] text-muted">The eight titles watched for the most hours in each month.</p>

      <div ref={box} className="mt-6 rounded-3xl border border-line bg-[#12011f] p-2.5 text-[#ffffff] sm:p-4">
        <div className="overflow-hidden rounded-2xl bg-[#2a0a47]">
          <div key={starts} className={starts ? "tv-on" : undefined}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 px-4 pt-5 sm:px-8 sm:pt-7">
              <p className="text-[clamp(26px,3.6vw,44px)] font-bold leading-none tracking-tight tabular-nums">{longMonth(months[month])}</p>
              <p className="text-base text-[#e6d5f5]">
                <strong className="text-xl font-bold tabular-nums text-[#ff8fa3]">{cartoons}</strong> of {TOP} are animation
              </p>
            </div>
            <div aria-hidden className="relative mx-4 mt-5 mb-4 sm:mx-8 sm:mb-6" style={{ height: `${TOP * 2.75}rem` }}>
              {everyone.map((r) => {
                const at = now.findIndex((x) => x.key === r.key);
                const on = at >= 0;
                return (
                  <div
                    key={r.key}
                    className="absolute inset-x-0 top-0 grid h-11 grid-cols-[minmax(0,8.5rem)_1fr_3.2rem] items-center gap-3 transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none sm:grid-cols-[minmax(0,15rem)_1fr_4rem]"
                    style={{ transform: `translateY(${(on ? at : TOP) * 2.75}rem)`, opacity: on ? 1 : 0 }}
                  >
                    <span className="truncate text-sm sm:text-base">{r.name}</span>
                    <span
                      className={`block h-6 origin-left rounded-r-[5px] transition-transform duration-700 ease-out motion-reduce:transition-none ${r.cartoon ? "bg-[#ff375e]" : "bg-[#a98bc9]"}`}
                      style={{ transform: `scaleX(${on ? (now[at].hours / now[0].hours).toFixed(4) : 0})` }}
                    />
                    <span className="text-right text-sm tabular-nums text-[#e6d5f5]">{on ? n0(now[at].hours) : ""}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-2 pt-3 sm:flex-nowrap sm:px-4">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-12 min-w-32 shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#ffffff] px-6 text-base font-bold text-[#4f008c] transition-colors hover:bg-[#e6d5f5]"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
              {playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1.5v13l11-6.5z" />}
            </svg>
            {playing ? "Pause" : ended ? "Play again" : "Play"}
          </button>
          <input
            type="range"
            min={0}
            max={last}
            step={1}
            value={month}
            onChange={(e) => {
              setPlaying(false);
              setMonth(Number(e.target.value));
            }}
            aria-label="Month"
            aria-valuetext={`${longMonth(months[month])}, ${cartoons} of ${TOP} are animation`}
            className="day-slider block h-11 w-full cursor-pointer [--thumb-edge:#12011f] [--thumb:#ffffff]"
          />
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 px-2 pt-1 pb-2 text-sm text-[#e6d5f5] sm:px-4">
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[3px] bg-[#ff375e]" /> Animation
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[3px] bg-[#a98bc9]" /> Everything else
          </li>
          <li>Hours watched. March 2017 starts on the 14th.</li>
        </ul>
      </div>
      <ol className="sr-only" aria-label={`Most watched in ${longMonth(months[month])}`}>
        {now.map((r) => (
          <li key={r.key}>
            {r.name}, {n0(r.hours)} hours{r.cartoon ? ", animation" : ""}
          </li>
        ))}
      </ol>
    </section>
  );
}
