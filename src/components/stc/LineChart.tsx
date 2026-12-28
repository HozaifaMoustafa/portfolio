"use client";

import { useEffect, useRef, useState } from "react";

export type Line = { name: string; values: (number | null)[]; tone: "accent" | "quiet" };

const TONE = {
  accent: { stroke: "var(--feather)", width: 2 },
  quiet: { stroke: "var(--dim)", width: 1.25 },
};
const H = 260;
const PAD = { l: 44, r: 10, t: 12, b: 26 };
const DAY = 86_400_000;

const fmtDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtTick = (d: Date, withDay: boolean) =>
  d.toLocaleDateString("en-US", withDay ? { day: "numeric", month: "short", timeZone: "UTC" } : { month: "short", timeZone: "UTC" }) +
  (withDay ? "" : ` ${d.getUTCFullYear()}`);

function niceStep(max: number) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
}

/** Daily values over time. Pointer or arrow keys move a crosshair that reads out the day. */
export default function LineChart({ start, lines, label }: { start: number; lines: Line[]; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = lines[0].values.length;
  const max = Math.max(1, ...lines.flatMap((l) => l.values.map((v) => v ?? 0)));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => PAD.l + (n < 2 ? 0 : (i / (n - 1)) * (w - PAD.l - PAD.r));
  const y = (v: number) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b);
  const day = (i: number) => new Date(start + i * DAY);
  const path = (vals: (number | null)[]) => {
    let d = "";
    let open = false;
    vals.forEach((v, i) => {
      if (v === null) {
        open = false;
        return;
      }
      d += `${open ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
      open = true;
    });
    return d;
  };

  const short = n <= 95;
  const all = Array.from({ length: n }, (_, i) => i).filter((i) => (short ? i % 7 === 0 : day(i).getUTCDate() === 1));
  const every = Math.max(1, Math.ceil(all.length / Math.max(2, Math.floor((w - PAD.l) / 70))));
  const ticks = all.filter((_, k) => k % every === 0 && x(all[k]) < w - 24);
  const i = at === null ? null : Math.min(at, n - 1);
  const read = (k: number) =>
    `${fmtDay(day(k))}: ${lines.map((l) => `${l.name} ${l.values[k] === null ? "no data" : `${Math.round(l.values[k]!)} hours`}`).join(", ")}`;

  return (
    <div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {lines.map((l) => (
          <li key={l.name} className="flex items-center gap-2">
            <span aria-hidden className="w-4 rounded-full" style={{ height: TONE[l.tone].width + 1, background: TONE[l.tone].stroke }} />
            {l.name}
          </li>
        ))}
      </ul>
      <div
        ref={box}
        className="relative mt-3 touch-pan-y rounded-sm"
        role="slider"
        tabIndex={0}
        aria-label={`${label}. Use the arrow keys to read each day`}
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={i ?? 0}
        aria-valuetext={read(i ?? 0)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const k = Math.round(((e.clientX - r.left - PAD.l) / (w - PAD.l - PAD.r)) * (n - 1));
          setAt(Math.max(0, Math.min(n - 1, k)));
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key];
          const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : by === undefined ? null : (i ?? 0) + by;
          if (to === null) return;
          e.preventDefault();
          setAt(Math.max(0, Math.min(n - 1, to)));
        }}
      >
        <svg width={w} height={H} aria-hidden className="block max-w-full">
          {Array.from({ length: Math.round(top / step) + 1 }, (_, k) => k * step).map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={w - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--dim)">
                {v.toLocaleString("en-US")}
              </text>
            </g>
          ))}
          {ticks.map((k) => (
            <text key={k} x={x(k)} y={H - 6} fontSize={12} fill="var(--dim)">
              {fmtTick(day(k), short)}
            </text>
          ))}
          {[...lines].sort((a) => (a.tone === "quiet" ? -1 : 1)).map((l) => (
            <path key={l.name} d={path(l.values)} fill="none" stroke={TONE[l.tone].stroke} strokeWidth={TONE[l.tone].width} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {i !== null && (
            <>
              <line x1={x(i)} x2={x(i)} y1={PAD.t} y2={H - PAD.b} stroke="var(--muted)" strokeWidth={1} />
              {lines.map((l) =>
                l.values[i] === null ? null : (
                  <circle key={l.name} cx={x(i)} cy={y(l.values[i]!)} r={4.5} fill={TONE[l.tone].stroke} stroke="var(--night-raised)" strokeWidth={2} />
                ),
              )}
            </>
          )}
        </svg>
        {i !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-1 z-10 w-max rounded-md border border-line bg-night-deep px-3 py-2 text-xs shadow-lg"
            style={x(i) < w / 2 ? { left: x(i) + 12 } : { right: w - x(i) + 12 }}
          >
            <p className="text-muted">{fmtDay(day(i))}</p>
            {lines.map((l) => (
              <p key={l.name} className="mt-1 flex justify-between gap-4 text-starlight">
                <span>{l.name}</span>
                <span className="font-mono tabular-nums">{l.values[i] === null ? "no data" : `${Math.round(l.values[i]!).toLocaleString("en-US")} h`}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
