"use client";

import { useEffect, useRef, useState } from "react";
import { SCENES, type SceneKind } from "./scenes";

/** Plays a scene once while `active`, then holds its last frame. Reduced motion shows only that frame. */
export default function SceneCanvas({ kind, active, className = "", button = true }: { kind: SceneKind; active: boolean; className?: string; button?: boolean }) {
  const scene = SCENES[kind];
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useRef(scene.seconds);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const font = getComputedStyle(el).fontFamily;
    const draw = () => {
      const ratio = Math.min(2, devicePixelRatio);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, w, h);
      scene.paint(c, w, h, at.current, font);
    };
    draw();
    const resized = new ResizeObserver(draw);
    resized.observe(el);
    let frame = 0;
    let before = 0;
    const tick = (now: number) => {
      at.current = Math.min(scene.seconds, at.current + (before ? Math.min(0.05, (now - before) / 1000) : 0));
      before = now;
      draw();
      if (at.current < scene.seconds) frame = requestAnimationFrame(tick);
      else setDone(true);
    };
    const asked = run > 0;
    if (active && !paused && (asked || !matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      if (at.current >= scene.seconds) at.current = 0;
      frame = requestAnimationFrame((now) => {
        setDone(false);
        tick(now);
      });
    }
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
    };
  }, [scene, active, paused, run]);

  const playing = active && !paused && !done;
  return (
    <figure className={`flex min-h-0 flex-col ${className}`}>
      <canvas ref={canvas} role="img" aria-label={scene.describe} className="block min-h-0 w-full flex-1 rounded-xl" />
      <figcaption className="mt-3 flex min-h-11 items-center justify-between gap-4 text-sm leading-snug">
        <span>{scene.caption}</span>
        {button && (
          <button
            type="button"
            onClick={() => {
              if (playing) return setPaused(true);
              setPaused(false);
              setRun(run + 1);
            }}
            className="min-h-11 shrink-0 cursor-pointer px-2 font-medium underline-offset-4 hover:underline"
          >
            {playing ? "Pause" : paused ? "Play" : "Replay"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
