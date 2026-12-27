/*
 * A sheet of paper folded over by one corner.
 * Points are measured on the sheet: `u` is the distance from the spine, `v` the distance from the top.
 * The crease is halfway between the corner's own place and where the corner is now, and everything past it lies mirrored on the other side.
 */
type Pt = [number, number];
export type Sheet = {
  w: number;
  h: number;
  /** Held by the top corner, not the bottom one. */
  top: boolean;
  /** 1 when the sheet lies to the right of the spine, -1 to the left. */
  dir: 1 | -1;
};
export type Parts = { front: HTMLElement; frontShade: HTMLElement; under: HTMLElement; flap: HTMLElement; back: HTMLElement; backShade: HTMLElement };

/** Keeps the paper from tearing off the spine: the corner stays within reach of both ends of it. */
export function reach(s: Sheet, u: number, v: number): Pt {
  const cv = s.top ? 0 : s.h;
  for (let i = 0; i < 4; i++)
    for (const [y, r] of [[s.h - cv, Math.hypot(s.w, s.h)], [cv, s.w]]) {
      const d = Math.hypot(u, v - y);
      if (d > r) [u, v] = [(u * r) / d, y + ((v - y) * r) / d];
    }
  return [u, v];
}

/** The part of the sheet on one side of the crease. */
function side(s: Sheet, m: Pt, n: Pt, sign: 1 | -1): Pt[] {
  const box: Pt[] = [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]];
  const far = ([u, v]: Pt) => sign * ((u - m[0]) * n[0] + (v - m[1]) * n[1]);
  return box.flatMap((p, i) => {
    const q = box[(i + 1) % 4];
    const [a, b] = [far(p), far(q)];
    const cut: Pt[] = a * b < 0 ? [[p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]] : [];
    return a >= 0 ? [p, ...cut] : cut;
  });
}
const clip = (pts: Pt[]) => (pts.length > 2 ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "polygon(0 0)");

/** A gradient that starts on the crease and runs along `n`. Stops are in pixels from the crease. */
function shade(s: Sheet, m: Pt, n: Pt, stops: [string, number][]) {
  const len = Math.abs(s.w * n[0]) + Math.abs(s.h * n[1]);
  const at = (m[0] - s.w / 2) * n[0] + (m[1] - s.h / 2) * n[1] + len / 2;
  return `linear-gradient(${Math.atan2(n[0], -n[1])}rad, ${stops.map(([c, d]) => `${c} ${(at + d).toFixed(1)}px`).join(",")})`;
}

/** Draws the sheet with its corner at (u, v). `fade` lets it go as it leaves the book, when there is no page on the other side. */
export function draw(p: Parts, s: Sheet, u: number, v: number, fade: boolean) {
  const cv = s.top ? 0 : s.h;
  const pull = Math.hypot(s.w - u, cv - v);
  const flat = pull < 0.5;
  p.flap.style.visibility = p.under.style.visibility = p.frontShade.style.visibility = flat ? "hidden" : "";
  if (flat) {
    p.front.style.clipPath = "";
    return;
  }
  const n: Pt = [(s.w - u) / pull, (cv - v) / pull];
  const m: Pt = [(s.w + u) / 2, (cv + v) / 2];
  const lift = Math.sin((Math.PI * Math.min(pull, 2 * s.w)) / (2 * s.w));
  const roll = Math.min(pull / 2, s.w * 0.2);

  // From the sheet to an element that covers it, and to one that covers its place on the facing page.
  const here = (q: Pt): Pt => [s.dir > 0 ? q[0] : s.w - q[0], q[1]];
  const there = (q: Pt): Pt => [s.dir > 0 ? s.w - q[0] : q[0], q[1]];
  const past = side(s, m, n, 1);
  const nh: Pt = [s.dir * n[0], n[1]];
  const nt: Pt = [-s.dir * n[0], n[1]];

  p.front.style.clipPath = clip(side(s, m, n, -1).map(here));
  p.frontShade.style.background = shade(s, here(m), [-nh[0], -nh[1]], [["#2a120900", 0], [`rgb(42 18 9 / ${0.2 * lift})`, roll * 0.2], ["#2a120900", roll * 1.6]]);
  p.under.style.clipPath = clip(past.map(here));
  p.under.style.background = shade(s, here(m), nh, [[`rgb(30 12 5 / ${0.62 * lift})`, 0], [`rgb(30 12 5 / ${0.24 * lift})`, roll * 0.45], ["#1e0c0500", roll * 1.7]]);

  // Mirror over the crease, for paper that is printed on its other side.
  const k = 2 * (m[0] * n[0] + m[1] * n[1]);
  p.back.style.transform = `matrix(${2 * n[0] * n[0] - 1},${s.dir * 2 * n[0] * n[1]},${-s.dir * 2 * n[0] * n[1]},${1 - 2 * n[1] * n[1]},${s.dir * k * n[0]},${k * n[1]})`;
  p.back.style.clipPath = clip(past.map(there));
  // The roll of the paper: dark in the crease, a line of light where it bends, then flat.
  p.backShade.style.background = shade(s, there(m), nt, [
    [`rgb(52 22 10 / ${0.5 * lift})`, 0],
    [`rgb(70 32 14 / ${0.2 * lift})`, roll * 0.22],
    [`rgb(255 244 214 / ${0.5 * lift})`, roll * 0.55],
    [`rgb(255 244 214 / ${0.06 * lift})`, roll * 0.95],
    [`rgb(70 32 14 / ${0.1 * lift})`, roll * 1.7],
    [`rgb(70 32 14 / ${0.04 * lift})`, roll * 3],
  ]);
  p.flap.style.filter = `drop-shadow(0 ${(5 * lift).toFixed(1)}px ${(3 + 11 * lift).toFixed(1)}px rgb(20 6 2 / ${(0.55 * lift).toFixed(2)}))`;
  p.flap.style.opacity = fade ? String(Math.min(1, Math.max(0, (u + s.w) / (s.w * 0.5)))) : "";
}
