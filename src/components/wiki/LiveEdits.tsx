"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANES, languageName, openFeed, type Edit } from "@/lib/wiki-feed";

/*
 * The last minute of Wikipedia, live: each dot is one real edit, on its language's line, moving left as it gets older.
 * The feed is heavy (about 4 MB a minute), so it runs only while it is on screen, stops after two minutes,
 * and waits for a tap on phones, on "save data" and with reduced motion.
 */

const WINDOW = 60_000;
const STOP_AFTER = 120;
const LANE_H = 34;
type Dot = { t: number; lane: number; bot: boolean; r: number };
type Totals = { edits: number; bots: number; languages: number; seconds: number };
type State = "idle" | "connecting" | "live" | "down" | "rested";

const size = (bytes: number) => 2.5 + Math.min(9, Math.sqrt(Math.abs(bytes)) / 7);
const signed = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toLocaleString("en-US")}`;

export default function LiveEdits() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [state, setState] = useState<State>("idle");
  const [wanted, setWanted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [totals, setTotals] = useState<Totals>({ edits: 0, bots: 0, languages: 0, seconds: 0 });
  const [counts, setCounts] = useState<number[]>(() => LANES.map(() => 0));
  const [latest, setLatest] = useState<Edit[]>([]);
  const feed = useRef({ dots: [] as Dot[], edits: 0, bots: 0, langs: new Set<string>(), counts: LANES.map(() => 0), people: [] as Edit[], seconds: 0, spell: 0 });
  const running = wanted && visible;

  const draw = useCallback(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const ratio = Math.min(2, devicePixelRatio);
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
    }
    const css = getComputedStyle(el);
    const people = css.getPropertyValue("--feather");
    const bots = css.getPropertyValue("--bot");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    c.strokeStyle = css.getPropertyValue("--line");
    c.beginPath();
    for (let l = 0; l < LANES.length; l++) {
      c.moveTo(0, (l + 0.5) * LANE_H);
      c.lineTo(w, (l + 0.5) * LANE_H);
    }
    c.stroke();
    const now = performance.now();
    const dots = feed.current.dots;
    while (dots.length && now - dots[0].t > WINDOW) dots.shift();
    // Newest edits land a little inside the right edge, so the whole dot and its ring are seen.
    const edge = w - 22;
    for (const d of dots) {
      const age = now - d.t;
      const x = edge - (age / WINDOW) * edge;
      const y = (d.lane + 0.5) * LANE_H;
      c.fillStyle = c.strokeStyle = d.bot ? bots : people;
      c.globalAlpha = Math.min(0.85, (1 - age / WINDOW) * 6);
      c.beginPath();
      c.arc(x, y, d.r, 0, 7);
      c.fill();
      if (age < 900) {
        c.globalAlpha = 0.7 * (1 - age / 900);
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x, y, d.r + (age / 900) * 11, 0, 7);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    c.lineWidth = 1;
  }, []);

  // Start by itself where that is fair to the visitor; everywhere else the button does it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    draw();
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const auto = !saving && !matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)").matches;
    let first = true;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting && first && auto) {
          first = false;
          setWanted(true);
        }
      },
      { threshold: 0.25 },
    );
    const resized = new ResizeObserver(draw);
    seen.observe(el);
    resized.observe(el);
    return () => {
      seen.disconnect();
      resized.disconnect();
    };
  }, [draw]);

  useEffect(() => {
    if (!running) return;
    const f = feed.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let up = false;
    let frame = 0;
    const close = openFeed(
      (e) => {
        f.dots.push({ t: performance.now(), lane: e.lane, bot: e.bot, r: size(e.bytes) });
        f.edits++;
        if (e.bot) f.bots++;
        else if (e.url && e.bytes) f.people = [e, ...f.people].slice(0, 5);
        f.langs.add(e.lang);
        f.counts[e.lane]++;
      },
      () => {
        up = true;
        setState("live");
      },
      () => {
        up = false;
        setState("down");
      },
    );
    let beats = 0;
    const beat = setInterval(() => {
      if (document.hidden) return;
      if (up) {
        f.seconds++;
        f.spell++;
      }
      setTotals({ edits: f.edits, bots: f.bots, languages: f.langs.size, seconds: f.seconds });
      setCounts([...f.counts]);
      // The list waits while someone is on it, so a link never moves away from under a pointer.
      if (++beats % 3 === 1 && !list.current?.matches(":hover, :focus-within")) setLatest(f.people);
      if (still) draw();
      if (f.spell >= STOP_AFTER) {
        f.spell = 0;
        setWanted(false);
        setState("rested");
      }
    }, 1000);
    const tick = () => {
      draw();
      frame = requestAnimationFrame(tick);
    };
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      close();
      clearInterval(beat);
      cancelAnimationFrame(frame);
    };
  }, [running, draw]);

  const toggle = () => {
    feed.current.spell = 0;
    setState(wanted ? "idle" : "connecting");
    setWanted(!wanted);
  };
  const says = !wanted
    ? state === "rested"
      ? "Resting, to save your data"
      : totals.edits
        ? "Paused"
        : "Uses about 4 MB a minute"
    : state === "live"
      ? "Live from Wikimedia"
      : state === "down"
        ? "The feed isn't answering. Trying again…"
        : "Connecting…";
  const figures = [
    { v: totals.edits.toLocaleString("en-US"), k: "article edits since you arrived" },
    { v: totals.seconds >= 5 ? (totals.edits / totals.seconds).toFixed(1) : "–", k: "edits a second" },
    { v: totals.edits >= 20 ? `${Math.round((totals.bots / totals.edits) * 100)}%` : "–", k: "made by bots" },
    { v: String(totals.languages), k: "languages so far" },
  ];

  return (
    <section aria-labelledby="live-title">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="live-title" className="font-serif text-[clamp(28px,3.4vw,42px)] font-semibold leading-[1.1] tracking-tight">
            The last minute, as it happens
          </h2>
          <p className="mt-2 max-w-[60ch] text-muted">Each dot is one real edit to an article. The bigger the dot, the more text changed.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p role="status" className="flex items-center gap-2 text-sm text-muted">
            <span aria-hidden className={`size-2.5 rounded-full ${running && state === "live" ? "bg-feather" : "border border-dim"}`} />
            {says}
          </p>
          <button type="button" onClick={toggle} className="min-h-12 min-w-28 cursor-pointer rounded-full bg-feather-deep px-6 text-base font-medium text-[#ffffff] transition-colors hover:bg-[#2a4b8d]">
            {wanted ? "Pause" : totals.edits ? "Keep watching" : "Start the feed"}
          </button>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
        {figures.map((x) => (
          <div key={x.k} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{x.k}</dt>
            <dd className="text-[clamp(30px,3.6vw,44px)] font-semibold leading-none tracking-tight tabular-nums">{x.v}</dd>
          </div>
        ))}
      </dl>

      <div ref={box} className="mt-8 border-y border-line py-4">
        <div className="flex gap-3 sm:gap-6">
          <ul className="w-36 shrink-0 text-sm sm:w-48" aria-label="Edits by language since you arrived">
            {LANES.map((l, i) => (
              <li key={l.name} className="flex items-center justify-between gap-2" style={{ height: LANE_H }}>
                <span className="truncate">{l.name}</span>
                <span className="tabular-nums text-dim">{counts[i]}</span>
              </li>
            ))}
          </ul>
          <canvas ref={canvas} role="img" aria-label="Dots appear on the right, on the line of their language, and move left as they get older." className="block min-w-0 flex-1" style={{ height: LANES.length * LANE_H }} />
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-muted">
          <ul className="flex gap-6">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded-full bg-feather" /> A person
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded-full bg-(--bot)" /> A bot
            </li>
          </ul>
          <p>One minute ago, on the left, to now</p>
        </div>
      </div>

      <h3 className="mt-10 text-lg font-semibold">Just changed by a person</h3>
      <ul ref={list} className="mt-3 min-h-60 max-w-2xl">
        {latest.length === 0 && <li className="text-muted">The newest edits appear here once the feed is running.</li>}
        {latest.map((e) => (
          <li key={e.id} className="grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-6 border-b border-line sm:grid-cols-[1fr_10rem_auto]">
            <span>{languageName(e.lang)}</span>
            <span className="hidden tabular-nums text-muted sm:block">{signed(e.bytes)} bytes</span>
            {e.url && (
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-feather-soft underline underline-offset-4">
                See the change&nbsp;<span aria-hidden>↗</span>
                <span className="sr-only"> on Wikipedia (opens in a new tab)</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
