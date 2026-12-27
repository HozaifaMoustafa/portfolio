"use client";

import { useEffect, useRef } from "react";
import { music } from "@/lib/halcyon/music";

const COLORS = ["#ffe9d2", "#ffe9d2", "#ffb870", "#ee9282"];
let landed = false; // the long flight happens once per visit

/** The night above the map. It opens as a flight through the stars, then rests; each note of the music lights a star. */
export default function StarFlight() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const x = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = c.parentElement!;
    const quick = landed || still;
    if (quick) root.classList.add("hc-landed");
    landed = true;
    const n = innerWidth < 700 ? 320 : 640;
    const stars = Array.from({ length: n }, () => ({ a: (Math.random() - 0.5) * 2.6, b: (Math.random() - 0.5) * 2.6, z: Math.random(), c: COLORS[Math.floor(Math.random() * 4)], s: 0.5 + Math.random() * 1.4, lit: 0 }));
    const t0 = performance.now();
    let raf = 0;
    let before = t0;
    const off = music.onNote(() => {
      const s = stars[Math.floor(Math.random() * n)];
      s.lit = 1;
    });
    const skip = () => root.classList.add("hc-landed");
    addEventListener("pointerdown", skip, { once: true });
    addEventListener("keydown", skip, { once: true });
    const draw = (now: number) => {
      const d = Math.min(2, devicePixelRatio);
      const W = innerWidth;
      const H = innerHeight;
      if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
        c.width = Math.round(W * d);
        c.height = Math.round(H * d);
      }
      const t = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      // slow drift, a rush between 1.7 s and 3.4 s, once the mark has been seen, then almost still
      const fast = root.classList.contains("hc-landed") ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 1.5) / 2.1)) * Math.PI)) ** 2;
      const v = still ? 0 : 0.004 + fast * 0.85;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      const f = Math.max(W, H) * 0.42;
      for (const s of stars) {
        const old = s.z;
        s.z -= v * dt;
        if (s.z < 0.05) {
          s.z = 1;
          continue;
        }
        const px = W / 2 + (s.a / s.z) * f;
        const py = H / 2 + (s.b / s.z) * f;
        if (px < -40 || py < -40 || px > W + 40 || py > H + 40) {
          if (fast) s.z = 0.6 + Math.random() * 0.4;
          continue;
        }
        const size = s.s * (1.15 - s.z) * 1.7;
        x.globalAlpha = Math.min(1, (1.15 - s.z) * (0.72 + 0.28 * Math.sin(t * 1.7 + s.a * 40)));
        if (fast > 0.03) {
          const q = old + v * 0.035;
          x.strokeStyle = s.c;
          x.lineWidth = size;
          x.beginPath();
          x.moveTo(W / 2 + (s.a / q) * f, H / 2 + (s.b / q) * f);
          x.lineTo(px, py);
          x.stroke();
        } else {
          x.fillStyle = s.c;
          x.beginPath();
          x.arc(px, py, size, 0, 7);
          x.fill();
        }
        if (s.lit > 0.01) {
          const r = 26 * s.lit;
          x.globalAlpha = s.lit;
          x.fillStyle = "#fff3dc";
          x.beginPath();
          for (let k = 0; k < 8; k++) {
            const m = k % 2 ? r * 0.09 : r;
            x.lineTo(px + Math.cos((k * Math.PI) / 4) * m, py + Math.sin((k * Math.PI) / 4) * m);
          }
          x.fill();
          s.lit *= 0.965;
        }
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      off();
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
    };
  }, []);
  return <canvas ref={ref} className="hc-stars" aria-hidden />;
}
