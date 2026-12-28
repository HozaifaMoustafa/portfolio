"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import data from "@/content/taxi-hours.json";

/*
 * A day of New York taxis in 24 seconds. One cab on the road is 100 rides an hour, so the road fills and empties
 * exactly as the data does, and rain or snow changes the traffic by the project's own answer.
 * The motion plays once, stops off screen, and has a pause button. With reduced motion the cabs stand still
 * and nothing starts by itself.
 */

type Sky = "dry" | "rain" | "snow";
const PER_CAB = 100;
const SECONDS_PER_HOUR = 1;
const MONTHS = Object.entries(data.months).sort((a, b) => a[1].month.localeCompare(b[1].month));
const BUSIEST = Math.max(...MONTHS.flatMap(([, m]) => [...m.weekday, ...m.weekend])) * (1 + data.effect.rain.best / 100);
const CABS = Math.ceil(BUSIEST / PER_CAB);

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const signed = (v: number) => `${v > 0 ? "+" : "−"}${Math.abs(v)}%`;
const clock = (t: number) => `${String(Math.floor(t) % 24).padStart(2, "0")}:${String(Math.floor((t % 1) * 60)).padStart(2, "0")}`;
const monthName = (m: string) => new Date(`${m}-15T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** Rides an hour at any moment, sliding between the middles of the hours so the traffic never jumps. */
function flow(hours: number[], t: number) {
  const x = t - 0.5;
  const a = Math.floor(x);
  const at = (h: number) => hours[Math.min(23, Math.max(0, h))];
  return at(a) + (at(a + 1) - at(a)) * (x - a);
}

/** The same shuffle every time, so cabs join and leave all over the road. */
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = 11;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Road = { lanes: number; perLane: number; laneHeight: number; order: number[] };
function roadFor(width: number): Road {
  const perLane = Math.max(4, Math.min(Math.floor((width + 60) / 48), Math.ceil(CABS / 6)));
  const lanes = Math.ceil(CABS / perLane);
  return { lanes, perLane, laneHeight: lanes > 8 ? 24 : 36, order: shuffled(lanes * perLane) };
}

function drawCab(c: CanvasRenderingContext2D, x: number, y: number, dir: number, alpha: number, dark: number) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  if (dark > 0.05) {
    const beam = c.createLinearGradient(16, 0, 46, 0);
    beam.addColorStop(0, `rgba(255,240,190,${0.5 * dark * alpha})`);
    beam.addColorStop(1, "rgba(255,240,190,0)");
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(16, -5);
    c.lineTo(46, -10);
    c.lineTo(46, 10);
    c.lineTo(16, 5);
    c.fill();
  }
  c.globalAlpha = alpha;
  c.fillStyle = "#f7b500";
  c.beginPath();
  c.roundRect(-17, -8, 34, 16, 5);
  c.fill();
  c.fillStyle = "#161204";
  c.beginPath();
  c.roundRect(5, -6, 5, 12, 1.5);
  c.roundRect(-12, -5.5, 4, 11, 1.5);
  c.fill();
  c.fillStyle = "#fffbe9";
  c.fillRect(-3.5, -3, 4, 6);
  c.restore();
}

export default function PlayTheDay() {
  const [monthKey, setMonthKey] = useState(MONTHS[MONTHS.length - 1][0]);
  const [weekend, setWeekend] = useState(false);
  const [sky, setSky] = useState<Sky>("dry");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(8);

  const month = data.months[monthKey as keyof typeof data.months];
  const effect = sky === "dry" ? null : data.effect[sky];
  const hours = useMemo(() => (weekend ? month.weekend : month.weekday).map((v) => v * (1 + (effect?.best ?? 0) / 100)), [month, weekend, effect]);
  const hour = Math.min(23, Math.floor(time));
  const usual = weekend ? month.weekend : month.weekday;
  // One scale for all three skies, so rain and snow really move the bars.
  const top = Math.max(...usual) * (1 + data.effect.rain.best / 100);
  const cabs = Math.abs(Math.round((Math.max(...usual) * (effect?.best ?? 0)) / 100 / PER_CAB));

  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  /** What the drawing loop reads: kept outside React so 60 frames a second don't re-render the page. */
  const live = useRef({ t: 8, hours, sky, drift: 0, alpha: new Float32Array(CABS * 2), draw: () => {} });

  // The road: draws itself once per change, and by the loop below while the day plays.
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const s = live.current;
    let road = roadFor(el.clientWidth);
    let width = 0;
    const size = () => {
      width = el.clientWidth;
      road = roadFor(width);
      const ratio = Math.min(2, devicePixelRatio);
      const height = road.lanes * road.laneHeight + 24;
      el.style.height = `${height}px`;
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    s.draw = () => {
      const { lanes, perLane, laneHeight, order } = road;
      const height = lanes * laneHeight + 24;
      // Dark before 6 and after 19, with an hour of dusk and dawn: only the headlights use it.
      const dark = Math.max(0, Math.min(1, Math.max(6.5 - s.t, s.t - 18)));
      c.fillStyle = "#1b1b19";
      c.fillRect(0, 0, width, height);
      c.strokeStyle = "rgba(255,251,233,.22)";
      c.lineWidth = 2;
      c.setLineDash([14, 16]);
      for (let l = 1; l < lanes; l++) {
        const middle = l === Math.floor(lanes / 2);
        c.save();
        if (middle) {
          c.setLineDash([]);
          c.strokeStyle = "rgba(247,181,0,.75)";
        }
        c.beginPath();
        c.moveTo(0, 12 + l * laneHeight);
        c.lineTo(width, 12 + l * laneHeight);
        c.stroke();
        c.restore();
      }
      c.setLineDash([]);
      const loop = width + 60;
      const gap = loop / perLane;
      for (let k = 0; k < order.length; k++) {
        const a = s.alpha[k];
        if (a < 0.02) continue;
        const lane = order[k] % lanes;
        const slot = Math.floor(order[k] / lanes);
        const dir = lane < Math.floor(lanes / 2) ? -1 : 1;
        const speed = 46 + ((lane * 37) % 30);
        const nudge = (((k * 53) % 17) / 17 - 0.5) * Math.max(0, gap - 40);
        const x = (((slot * gap + nudge + dir * speed * s.drift) % loop) + loop) % loop;
        drawCab(c, x - 30, 12 + (lane + 0.5) * laneHeight, dir, a, dark);
      }
      if (s.sky !== "dry") {
        const snow = s.sky === "snow";
        c.fillStyle = "rgba(255,255,255,.85)";
        c.strokeStyle = "rgba(160,200,255,.6)";
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i < Math.round(width / 9); i++) {
          const fall = snow ? 38 + (i % 5) * 9 : 330 + (i % 7) * 26;
          const x = ((i * 97.3 + s.drift * (snow ? 12 : 60)) % (width + 20)) - 10;
          const y = ((i * 61.7 + s.drift * fall) % (height + 20)) - 10;
          if (snow) {
            c.moveTo(x + 2, y);
            c.arc(x, y, 1.4 + (i % 3) * 0.5, 0, 7);
          } else {
            c.moveTo(x, y);
            c.lineTo(x + 2.5, y + 13);
          }
        }
        if (snow) c.fill();
        else c.stroke();
      }
    };
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      size();
      s.draw();
    });
    size();
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // Paused: show the right number of cabs at once.
  useEffect(() => {
    const s = live.current;
    s.hours = hours;
    s.sky = sky;
    if (playing) return;
    s.t = time;
    const on = Math.round(flow(hours, time) / PER_CAB);
    s.alpha.forEach((_, k) => (s.alpha[k] = k < on ? 1 : 0));
    s.draw();
  }, [hours, sky, time, playing]);

  // Playing: the clock, the cabs and the weather move together, only while the road is on screen.
  useEffect(() => {
    if (!playing || !box.current) return;
    const s = live.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let before = 0;
    let shown = -1;
    let visible = true;
    const tick = (now: number) => {
      const dt = before ? Math.min(0.05, (now - before) / 1000) : 0;
      before = now;
      s.t = Math.min(23.999, s.t + dt / SECONDS_PER_HOUR);
      if (!still) s.drift += dt;
      const on = Math.round(flow(s.hours, s.t) / PER_CAB);
      for (let k = 0; k < s.alpha.length; k++) s.alpha[k] = still ? Number(k < on) : s.alpha[k] + (Number(k < on) - s.alpha[k]) * Math.min(1, dt * 5);
      s.draw();
      const quarter = Math.floor(s.t * 4) / 4;
      if (quarter !== shown) {
        shown = quarter;
        setTime(quarter);
      }
      if (s.t >= 23.999) setPlaying(false);
      else if (visible) frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      before = 0;
      if (visible) frame = requestAnimationFrame(tick);
    });
    seen.observe(box.current);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [playing]);

  // The day plays by itself once, the first time most of the road is on screen.
  useEffect(() => {
    if (!box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const once = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        once.disconnect();
        live.current.t = 5;
        setTime(5);
        setPlaying(true);
      },
      { threshold: 0.6 },
    );
    once.observe(box.current);
    return () => once.disconnect();
  }, []);

  const ended = !playing && time >= 23.75;
  const toggle = () => {
    if (ended) {
      live.current.t = 0;
      setTime(0);
    }
    setPlaying(!playing);
  };
  const move = (t: number) => {
    setPlaying(false);
    setTime(t);
  };
  const pick = "min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors";
  const select = "min-h-11 rounded-lg border border-line bg-night-raised px-3 text-sm text-starlight";

  return (
    <section aria-labelledby="day-title" className="px-[max(5vw,16px)] pt-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 id="day-title" className="font-sans text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1] tracking-tight">
              A day in 24 seconds
            </h2>
            <p className="mt-2 text-muted">Each cab on the road is {PER_CAB} rides an hour.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Weather" className="flex rounded-full border border-line p-1">
              {(["dry", "rain", "snow"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={sky === k} onClick={() => setSky(k)} className={`${pick} capitalize ${sky === k ? "bg-(--cab) text-[#161204]" : "text-muted hover:text-starlight"}`}>
                  {k}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Kind of day" className="flex rounded-full border border-line p-1">
              {[false, true].map((k) => (
                <button key={String(k)} type="button" aria-pressed={weekend === k} onClick={() => setWeekend(k)} className={`${pick} ${weekend === k ? "bg-(--cab) text-[#161204]" : "text-muted hover:text-starlight"}`}>
                  {k ? "Weekend" : "Weekday"}
                </button>
              ))}
            </div>
            <label className="sr-only" htmlFor="day-month">
              Month
            </label>
            <select id="day-month" className={select} value={monthKey} onChange={(e) => setMonthKey(e.target.value)}>
              {MONTHS.map(([k, m]) => (
                <option key={k} value={k}>
                  {monthName(m.month)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div ref={box} className="mt-6 overflow-hidden rounded-3xl border border-line bg-[#1b1b19] text-[#fbf7ea]">
          <div aria-hidden className="checker" />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 p-5 sm:px-8 sm:py-6">
            <button
              type="button"
              onClick={toggle}
              className="inline-flex min-h-12 min-w-32 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#f7b500] px-6 text-base font-bold text-[#161204] transition-colors hover:bg-[#ffc938]"
            >
              <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
                {playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1.5v13l11-6.5z" />}
              </svg>
              {playing ? "Pause" : ended ? "Play again" : "Play"}
            </button>
            <p className="rounded-xl border-2 border-[#fbf7ea] bg-[#fffbe9] px-4 py-2 text-4xl font-bold leading-none tracking-tight tabular-nums text-[#161204]">{clock(time)}</p>
            <p className="text-lg leading-snug">
              <strong className="text-2xl font-bold tabular-nums text-[#ffc938]">{n0(hours[hour])}</strong> rides start between {hour}:00 and {hour + 1}:00
            </p>
          </div>
          <canvas ref={canvas} role="img" aria-label="Yellow cabs driving on a road. More of them appear in the busy hours and fewer at night." className="block h-60 w-full" />
          <div className="p-5 sm:px-8 sm:py-6">
            <div aria-hidden className="flex h-16 items-end gap-[2px] sm:gap-1">
              {hours.map((v, h) => (
                <span key={h} className={`flex-1 rounded-t-[3px] ${h <= hour ? "bg-[#f7b500]" : "bg-[#fbf7ea]/25"}`} style={{ height: `${((v / top) * 100).toFixed(1)}%` }} />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={23.75}
              step={0.25}
              value={time}
              onChange={(e) => move(Number(e.target.value))}
              aria-label="Time of day"
              aria-valuetext={`${clock(time)}, ${n0(hours[hour])} rides in this hour`}
              className="day-slider mt-1 block h-11 w-full cursor-pointer"
            />
            <p aria-hidden className="flex justify-between text-xs tabular-nums text-[#bdb8a7]">
              <span>midnight</span>
              <span>6:00</span>
              <span>noon</span>
              <span>18:00</span>
              <span>midnight</span>
            </p>
          </div>
        </div>

        <p aria-live="polite" className="mt-5 max-w-[72ch] leading-relaxed text-muted">
          {effect ? (
            <>
              <strong className="font-semibold text-starlight">
                {sky === "rain" ? "Rain" : "Snow"}: {signed(effect.best)} rides.
              </strong>{" "}
              That is the project&apos;s best answer, spread evenly over the day. The truth could be anywhere from {signed(effect.low)} to {signed(effect.high)}
. In the busiest hour, the best answer is {cabs} {sky === "rain" ? "more" : "fewer"} cabs on this road.
            </>
          ) : (
            <>Average rides on a {weekend ? "weekend day" : "weekday"} in {monthName(month.month)}. Try rain or snow and watch the traffic.</>
          )}
        </p>
      </div>
    </section>
  );
}
