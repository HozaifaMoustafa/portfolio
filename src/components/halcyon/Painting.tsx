"use client";

import { useEffect, useRef } from "react";
import alone from "@/lib/halcyon/scenes/alone";
import history from "@/lib/halcyon/scenes/history";
import { ease, H, type G } from "@/lib/halcyon/scenes/kit";
import lost from "@/lib/halcyon/scenes/lost";
import march from "@/lib/halcyon/scenes/march";
import rain from "@/lib/halcyon/scenes/rain";
import shore from "@/lib/halcyon/scenes/shore";
import sixty from "@/lib/halcyon/scenes/sixty";

const SCENES: Record<string, (g: G) => void> = { shore, "sixty-seconds": sixty, rain, history, alone, march, lost };

function paint(c: HTMLCanvasElement, id: string, p: number, t: number, middle: boolean) {
  const x = c.getContext("2d")!;
  const k = c.height / H;
  const W = c.width / k;
  x.setTransform(k, 0, 0, k, 0, 0);
  x.globalAlpha = 1;
  SCENES[id]({ x, W, cx: middle || W < 1150 ? W / 2 : W * 0.31, t, on: (s) => ease((p - s + 1) / 0.85), font: getComputedStyle(c).fontFamily });
}
function fit(c: HTMLCanvasElement, max: number) {
  const d = Math.min(devicePixelRatio || 1, max);
  const [w, h] = [Math.round(c.clientWidth * d), Math.round(c.clientHeight * d)];
  if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h];
}

/** The picture behind a text. It follows the reader: every [data-step] that reaches the reading line adds its part. */
export function LivePainting({ id, alt }: { id: string; alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const steps = [...document.querySelectorAll<HTMLElement>("[data-step]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let p = -1;
    let last = 0;
    let seen = true;
    const where = () => {
      const eye = c.clientHeight < innerHeight * 0.8 ? c.clientHeight + (innerHeight - c.clientHeight) * 0.45 : innerHeight * 0.55;
      const mid = steps.map((s) => {
        const b = s.getBoundingClientRect();
        return b.top + Math.min(b.height / 2, innerHeight * 0.3);
      });
      let i = mid.findIndex((m) => m > eye);
      if (i < 0) i = mid.length;
      steps.forEach((s, k) => s.toggleAttribute("data-now", k === Math.max(0, i - 1)));
      const first = Number(steps[0].dataset.step);
      if (i === 0) return first - Math.min(1, (mid[0] - eye) / (innerHeight * 0.5));
      if (i === mid.length) return first + mid.length - 1;
      return first + i - 1 + (eye - mid[i - 1]) / (mid[i] - mid[i - 1]);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 32 || !seen || document.hidden) return;
      last = now;
      fit(c, 1.5);
      const to = Math.max(0, where());
      p = p < 0 || still ? to : p + (to - p) * 0.09;
      paint(c, id, p, still ? 5 : now / 1000, false);
    };
    const see = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    see.observe(c);
    void document.fonts.ready.then(() => (raf = requestAnimationFrame(frame)));
    return () => {
      cancelAnimationFrame(raf);
      see.disconnect();
    };
  }, [id]);
  return <canvas ref={ref} role="img" aria-label={alt} />;
}

/** One still from the picture, for the list. */
export function StillPainting({ id, step }: { id: string; step: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const draw = () => {
      if (!c.clientWidth) return;
      fit(c, 1.5);
      paint(c, id, step, 5, false);
    };
    const size = new ResizeObserver(draw);
    void document.fonts.ready.then(() => size.observe(c));
    return () => size.disconnect();
  }, [id, step]);
  return <canvas ref={ref} aria-hidden />;
}
