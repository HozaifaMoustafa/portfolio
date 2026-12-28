"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Every review is a dot. They arrive mixed, then sort into the two groups the page is about, so 17% is something you see.
 * Runs once (and again on request). With reduced motion the dots are already sorted.
 */

const ROWS = 47;
const SECONDS = 3.4;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

export default function SortReviews({ total, unhappy }: { total: number; unhappy: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [run, setRun] = useState(0);
  const other = total - unhappy;
  const wide = Math.ceil(other / ROWS);
  const narrow = Math.ceil(unhappy / ROWS);
  const columns = wide + 3 + narrow;

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    // A fixed shuffle: which dot is unhappy, and where each one starts.
    let seed = 29;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const order = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const dots = order.map((slot, i) => {
      const bad = i < unhappy;
      const place = bad ? i : i - unhappy;
      return {
        bad,
        // Mixed: anywhere on the board. Sorted: its place in its own block, filled from the bottom.
        fromX: ((slot % columns) + 0.5) / columns,
        fromY: (Math.floor(slot / columns) + 0.5) / Math.ceil(total / columns),
        toX: ((bad ? wide + 3 : 0) + Math.floor(place / ROWS) + 0.5) / columns,
        toY: 1 - ((place % ROWS) + 0.5) / ROWS,
        wait: random() * 0.45,
      };
    });
    let width = 0;
    let height = 0;
    let at = 0;
    const draw = () => {
      c.clearRect(0, 0, width, height);
      const r = Math.min(width / columns, height / ROWS) * 0.36;
      for (const bad of [false, true]) {
        c.fillStyle = bad ? "#ff9900" : "#cfe1f8";
        c.beginPath();
        for (const d of dots) {
          if (d.bad !== bad) continue;
          const p = ease(Math.max(0, Math.min(1, (at - d.wait) / 0.55)));
          const x = (d.fromX + (d.toX - d.fromX) * p) * width;
          const y = (d.fromY + (d.toY - d.fromY) * p) * height;
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, 7);
        }
        c.fill();
      }
    };
    const size = () => {
      const ratio = Math.min(2, devicePixelRatio);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const watch = new ResizeObserver(size);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) at = 1;
    size();
    watch.observe(el);
    let frame = 0;
    let started = 0;
    const tick = (now: number) => {
      started ||= now;
      // Half a second mixed first, so the eye sees one crowd before it splits.
      at = Math.min(1, Math.max(0, (now - started) / 1000 - 0.5) / SECONDS);
      draw();
      if (at < 1) frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || at === 1) return;
        seen.disconnect();
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      seen.disconnect();
    };
  }, [run, total, unhappy, columns, wide]);

  const n = (v: number) => v.toLocaleString("en-US");
  return (
    <figure className="w-full max-w-md lg:max-w-none">
      <canvas ref={canvas} role="img" aria-label={`${n(total)} dots, one for each review, sorted into two blocks: ${n(other)} and ${n(unhappy)}.`} className="block w-full" style={{ aspectRatio: `${columns} / ${ROWS}` }} />
      <figcaption className="mt-4 flex items-start justify-between gap-6 text-sm leading-snug">
        <span>
          <strong className="block text-xl font-bold tabular-nums">{n(other)}</strong> gave 3 to 5 stars
        </span>
        <span className="text-right">
          <strong className="block text-xl font-bold tabular-nums text-[#ffb84d]">{n(unhappy)}</strong> gave 1 or 2
        </span>
      </figcaption>
      <button type="button" onClick={() => setRun(run + 1)} className="mt-1 min-h-11 cursor-pointer text-sm font-medium text-[#d3e2f5] underline-offset-4 hover:underline motion-reduce:hidden">
        Mix and sort again
      </button>
    </figure>
  );
}
