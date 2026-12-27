"use client";

import { useEffect, useRef } from "react";
import type { SceneId } from "@/lib/halcyon/manuscript";

/*
 * Small moving pictures drawn in pixels, for the pages of the living book. Wordless on purpose:
 * they set the mood (a desert, an old city, a fire) and don't give away anything from the story.
 */

const W = 120;
const H = 156;
type Ctx = CanvasRenderingContext2D;
const px = (x: Ctx, c: string, a: number, b: number, w = 1, h = 1) => {
  x.fillStyle = c;
  x.fillRect(Math.round(a), Math.round(b), w, h);
};
const rnd = (i: number) => (((Math.sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;

function sky(x: Ctx, bands: string[], to: number) {
  const h = to / bands.length;
  bands.forEach((c, i) => {
    px(x, c, 0, Math.floor(i * h), W, Math.ceil(h) + 1);
    // dithered edge between two bands
    if (i) for (let a = 0; a < W; a++) for (let r = 0; r < 4; r++) if ((a + r * 2) % (r + 2) === 0) px(x, c, a, i * h - 1 - r);
  });
}
function stars(x: Ctx, t: number, n: number, to: number) {
  for (let i = 0; i < n; i++) if (Math.sin(t * 1.4 + i * 2.3) > -0.7) px(x, i % 4 ? "#ffe9c9" : "#ffb45e", rnd(i) * W, rnd(i + 90) * to);
}
function dune(x: Ctx, c: string, lit: string, y: number, amp: number, len: number, off: number) {
  for (let a = 0; a < W; a++) {
    const q = y - amp * Math.abs(Math.sin((a + off) / len)) ** 0.8 - amp * 0.3 * Math.sin((a + off) / (len * 0.37));
    px(x, c, a, q, 1, H - q);
    px(x, lit, a, q, 1, 1 + ((a + Math.floor(off)) % 3 === 0 ? 1 : 0));
  }
}
const CAMEL = ["..............##..", "....##........###.", "...####......##...", "..#######...##....", ".###########......", ".##########.......", ".#.#######........"];
function sprite(x: Ctx, rows: string[], c: string, a: number, b: number) {
  rows.forEach((r, j) => [...r].forEach((k, i) => k === "#" && px(x, c, a + i, b + j)));
}
function walker(x: Ctx, a: number, b: number, t: number) {
  const s = Math.floor(t * 4) % 2;
  px(x, "#1d0f16", a + 1, b - 13, 3, 3); // hood
  px(x, "#8e2a1b", a, b - 10, 5, 6); // cloak
  px(x, "#b8412a", a + 1, b - 10, 1, 6);
  px(x, "#8e2a1b", a - 1 - s, b - 6, 2, 3); // the hem blows back
  px(x, "#1d0f16", a + 1 - s, b - 4, 1, 4);
  px(x, "#1d0f16", a + 3 + s, b - 4, 1, 4);
  px(x, "#1d0f16", a + 5, b - 9, 3, 1);
  for (const [r, o] of [[9, 0.1], [6, 0.16], [3, 0.35]]) {
    x.globalAlpha = o;
    px(x, "#ffb45e", a + 8 - r, b - 6 - r, r * 2 + 1, r * 2 + 1);
  }
  x.globalAlpha = 1;
  px(x, "#fff0b8", a + 7, b - 8, 2, 3);
}

const SCENES: Record<SceneId, (x: Ctx, t: number) => void> = {
  desert(x, t) {
    sky(x, ["#150b26", "#23113a", "#3d1a47", "#6b2b4b", "#a5483f", "#d9793d"], 104);
    stars(x, t, 46, 62);
    x.fillStyle = "#fff0cf";
    x.beginPath();
    x.arc(88, 28, 9, 0, 7);
    x.fill();
    x.fillStyle = "#23113a";
    x.beginPath();
    x.arc(92, 25, 8.5, 0, 7);
    x.fill();
    dune(x, "#7a3440", "#b3563f", 106, 14, 31, t * 1.5 + 20);
    dune(x, "#54213a", "#93443a", 122, 12, 24, t * 4 + 70);
    dune(x, "#2c1127", "#7a3440", 141, 6, 40, t * 9);
    const b = 137 + Math.round(Math.sin(t * 0.8));
    const leg = Math.floor(t * 3) % 2;
    sprite(x, CAMEL, "#1d0f16", 34, b - 13);
    for (const [k, o] of [[36, 0], [38, 1], [43, 1], [45, 0]]) px(x, "#1d0f16", k + ((leg + o) % 2 ? 0 : 1), b - 6, 1, 6);
    px(x, "#a5483f", 39, b - 13, 5, 2);
    walker(x, 62, b, t);
    for (let i = 0; i < 16; i++) px(x, "#d9793d", W - ((t * (22 + rnd(i) * 30) + rnd(i + 5) * 200) % (W + 20)), 112 + rnd(i + 30) * 40, 2 + (i % 3), 1);
  },
  city(x, t) {
    sky(x, ["#2b1540", "#5a2350", "#9a3d4c", "#d8703f", "#f3ab52", "#ffd98a"], 120);
    stars(x, t, 14, 26);
    x.fillStyle = "#fff0b8";
    x.beginPath();
    x.arc(60, 104, 15, 0, 7);
    x.fill();
    const dome = (a: number, b: number, r: number, c: string) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(a, b, r, Math.PI, 0);
      x.fill();
      px(x, c, a, b - r - 4, 1, 5);
    };
    const far = "#a84a49";
    for (let i = 0; i < 9; i++) px(x, far, i * 14 - 3, 104 - rnd(i + 3) * 13, 13, 60);
    dome(24, 96, 8, far);
    dome(94, 94, 9, far);
    const c = "#3a152f";
    for (let i = 0; i < 8; i++) {
      const h = 116 - rnd(i + 20) * 15;
      px(x, c, i * 16 - 2, h, 15, 60);
      for (let k = 0; k < 7; k += 2) px(x, c, i * 16 - 2 + k * 2, h - 2, 2, 2);
      for (let w = 0; w < 3; w++) if (rnd(i * 5 + w) > 0.35) px(x, Math.sin(t * 2 + i * 3 + w) > -0.8 ? "#ffb45e" : "#8c4a3a", i * 16 + 1 + w * 4, h + 7 + (w % 2) * 8, 2, 3);
    }
    dome(60, 106, 13, c);
    px(x, c, 47, 105, 27, 30);
    for (const m of [40, 80]) {
      px(x, c, m, 68, 4, 60);
      px(x, c, m - 1, 78, 6, 2);
      dome(m + 2, 68, 3, c);
    }
    px(x, "#1d0b1b", 0, 142, W, 14);
    for (let i = 0; i < 6; i++) {
      const a = (t * 7 + i * 17) % (W + 30);
      const f = Math.sin(t * 9 + i * 2) > 0 ? 1 : 0;
      const b = 40 + rnd(i) * 22 + Math.sin(t + i) * 2;
      px(x, "#2b1540", a, b, 2, 1);
      px(x, "#2b1540", a - 2, b - f, 2, 1);
      px(x, "#2b1540", a + 2, b - f, 2, 1);
    }
    px(x, "#1d0b1b", 12, 104, 2, 40);
    for (const [a, b, w] of [[4, 102, 8], [14, 102, 8], [6, 99, 7], [13, 99, 7], [2, 104, 4], [20, 104, 4]]) px(x, "#1d0b1b", a, b + Math.round(Math.sin(t * 1.3 + a) * 0.6), w, 2);
  },
  fire(x, t) {
    sky(x, ["#0d0a20", "#14102c", "#1f1638", "#33203f"], 112);
    stars(x, t, 80, 96);
    const s = (t * 0.22) % 1;
    if (s < 0.12) for (let i = 0; i < 12; i++) px(x, "#ffe9c9", 100 - s * 500 - i, 14 + s * 170 - i * 0.35);
    dune(x, "#2a1730", "#4a2738", 116, 10, 33, 12);
    px(x, "#1a0d1c", 0, 124, W, 32);
    const g = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7);
    for (const [r, o] of [[46, 0.1], [33, 0.13], [21, 0.18], [11, 0.24]]) {
      x.globalAlpha = o * g;
      x.fillStyle = "#ff8a3c";
      x.beginPath();
      x.ellipse(60, 135, r * g + 3, r * 0.5, 0, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 24; i++) px(x, i > 13 ? "#8e3b2a" : "#5a2430", 84 + Math.abs(12 - i) * 0.1 + i * 1.2, 134 - (12 - Math.abs(12 - i)) * 2.1, 2, (12 - Math.abs(12 - i)) * 2.1 + 1);
    px(x, "#1a0d1c", 97, 122, 4, 12);
    px(x, "#120915", 24, 124, 7, 5);
    px(x, "#120915", 26, 119, 5, 5);
    px(x, "#8e2a1b", 22, 127, 11, 8);
    px(x, "#d1553a", 31, 127, 2, 7);
    px(x, "#e9a06a", 30, 121, 1, 2);
    px(x, "#120915", 32, 132, 7, 3);
    px(x, "#5a3420", 52, 137, 17, 2);
    px(x, "#3b2116", 55, 135, 11, 2);
    for (let i = 0; i < 9; i++) {
      const h = (4 + 9 * (1 - Math.abs(i - 4) / 4.5)) * (0.65 + 0.5 * Math.abs(Math.sin(t * 8 + i * 1.7)));
      px(x, "#e2502a", 56 + i, 136 - h, 1, h);
      px(x, "#ff9a3c", 56 + i, 136 - h * 0.66, 1, h * 0.66);
      if (i > 1 && i < 7) px(x, "#fff0b8", 56 + i, 136 - h * 0.32, 1, h * 0.32);
    }
    for (let i = 0; i < 14; i++) {
      const u = (t * (0.25 + rnd(i) * 0.3) + rnd(i + 7)) % 1;
      x.globalAlpha = 1 - u;
      px(x, "#ffb45e", 60 + Math.sin(u * 9 + i) * (3 + u * 12), 126 - u * 92);
    }
    x.globalAlpha = 1;
  },
};

export default function PixelScene({ id }: { id: SceneId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = ref.current!.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return SCENES[id](x, 3);
    let raf = 0;
    let last = -1;
    const loop = (now: number) => {
      const f = Math.floor(now / 83); // twelve pictures a second, like an old cartoon
      if (f !== last) SCENES[id](x, now / 1000);
      last = f;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [id]);
  return <canvas ref={ref} width={W} height={H} className="hc-pixels" aria-hidden />;
}
