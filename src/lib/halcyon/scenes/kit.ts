/* Shared tools for the painted scenes behind Hozaifa's words. Everything is drawn in code on one canvas, 1000 units high. */
export type X = CanvasRenderingContext2D;
export type G = {
  x: X;
  /** Width of the picture (its height is always 1000) and the middle of its composition. */
  W: number;
  cx: number;
  /** Seconds. */
  t: number;
  /** 0 to 1: how far step `k` of the text has arrived in the picture. */
  on: (k: number) => number;
  font: string;
};
export const H = 1000;
export const TAU = Math.PI * 2;
export const rnd = (i: number) => (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const cut = (k: number) => Math.min(1, Math.max(0, k));
export const ease = (k: number) => cut(k) ** 2 * (3 - 2 * cut(k));
export const sin = Math.sin;
export const cos = Math.cos;

export function sky(x: X, W: number, stops: string[], from = 0, to = H) {
  const g = x.createLinearGradient(0, from, 0, to);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  x.fillStyle = g;
  x.fillRect(0, from, W, to - from);
}
export function glow(x: X, a: number, b: number, r: number, c: string, o = 1) {
  if (o <= 0 || r <= 0) return;
  const g = x.createRadialGradient(a, b, 0, a, b, r);
  g.addColorStop(0, c);
  g.addColorStop(1, `${c.slice(0, 7)}00`);
  const old = x.globalAlpha;
  x.globalAlpha = old * o;
  x.fillStyle = g;
  x.fillRect(a - r, b - r, r * 2, r * 2);
  x.globalAlpha = old;
}
/** A soft closed shape through the middle of its points. */
export function blob(x: X, c: string | CanvasGradient, pts: number[][], a = 0, b = 0, s = 1, flip = 1) {
  const q = pts.map(([u, v]) => [a + u * s * flip, b + v * s]);
  x.beginPath();
  const m = (i: number) => [(q[i % q.length][0] + q[(i + 1) % q.length][0]) / 2, (q[i % q.length][1] + q[(i + 1) % q.length][1]) / 2];
  x.moveTo(m(0)[0], m(0)[1]);
  for (let i = 1; i <= q.length; i++) x.quadraticCurveTo(q[i % q.length][0], q[i % q.length][1], m(i)[0], m(i)[1]);
  x.fillStyle = c;
  x.fill();
}
export function line(x: X, c: string, w: number, pts: number[][], soft = true) {
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  if (soft && pts.length > 2) {
    for (let i = 1; i < pts.length - 1; i++) x.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    x.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  } else pts.slice(1).forEach((p) => x.lineTo(p[0], p[1]));
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = x.lineJoin = "round";
  x.stroke();
}
export function dot(x: X, c: string, a: number, b: number, r: number, ry = r, turn = 0) {
  x.beginPath();
  x.ellipse(a, b, Math.max(0, r), Math.max(0, ry), turn, 0, TAU);
  x.fillStyle = c;
  x.fill();
}
/** Draws with an opacity and gives the canvas back as it was. */
export function at(x: X, o: number, f: () => void) {
  if (o <= 0.004) return;
  x.save();
  x.globalAlpha *= Math.min(1, o);
  f();
  x.restore();
}
/** Moves, scales and turns, then draws around 0,0. */
export function put(x: X, a: number, b: number, s: number, f: () => void, turn = 0, flip = 1) {
  x.save();
  x.translate(a, b);
  x.rotate(turn);
  x.scale(s * flip, s);
  f();
  x.restore();
}
export function stars(g: G, n: number, to: number, c = "#fff4dc", o = 1) {
  for (let i = 0; i < n; i++) {
    g.x.globalAlpha = o * (0.35 + 0.45 * rnd(i + 5) + 0.2 * sin(g.t * (0.6 + rnd(i)) + i));
    dot(g.x, c, rnd(i + 900) * g.W, rnd(i + 400) * to, 0.8 + rnd(i + 77) ** 4 * 3);
  }
  g.x.globalAlpha = 1;
}
/** Rolling ground from edge to edge. */
export function hill(x: X, W: number, c: string | CanvasGradient, y: number, amp: number, len: number, off: number) {
  x.beginPath();
  x.moveTo(0, H);
  for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, y + amp * sin((a + off) / len) + amp * 0.45 * sin((a + off) / (len * 0.43) + 1.3));
  x.lineTo(W + 20, H);
  x.fillStyle = c;
  x.fill();
}
/** A small standing or walking person, seen from far away. Feet at 0,0, about 100 tall. */
export function person(x: X, c: string, step = 0, o: { bag?: boolean; dress?: boolean; stick?: boolean } = {}) {
  dot(x, c, 1, -90, 9, 10.5);
  if (o.dress) blob(x, c, [[-6, -80], [8, -80], [12, -60], [22, 0], [-20, 0], [-10, -60]]);
  else {
    blob(x, c, [[-9, -80], [10, -80], [14, -60], [11, -34], [-10, -34], [-13, -60]]);
    line(x, c, 9, [[-3, -38], [-4 - step * 4, -20], [-5 - step * 10, -2]]);
    line(x, c, 9, [[4, -38], [6 + step * 3, -20], [5 + step * 10, -2]]);
  }
  line(x, c, 6, [[9, -72], [15 - step * 3, -55], [16 - step * 8, -40]]);
  if (o.bag) dot(x, c, -15, -66, 13, 16, 0.3);
  if (o.stick) line(x, c, 3, [[22, -64], [25 + step * 3, 0]], false);
}
let paper: HTMLCanvasElement | null = null;
/** Fine tooth of paper over the whole picture, so flat colour doesn't look like plastic. */
export function grain(x: X, W: number, o = 0.09) {
  if (!paper) {
    paper = document.createElement("canvas");
    paper.width = paper.height = 256;
    const c = paper.getContext("2d")!;
    const d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  }
  x.save();
  x.globalAlpha = o;
  x.globalCompositeOperation = "overlay";
  x.fillStyle = x.createPattern(paper, "repeat")!;
  x.fillRect(0, 0, W, H);
  x.restore();
}
