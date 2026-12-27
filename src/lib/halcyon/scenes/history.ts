import { at, blob, cos, cut, dot, ease, glow, grain, line, mix, person, put, rnd, sin, sky, type G, type X } from "./kit";

/* A cut through the earth. Every layer keeps something, and one thread joins them up to the person standing on top. */
const LAYERS = ["#a9572f", "#8a3f27", "#c98246", "#6f3022", "#9c5a35", "#4f2219", "#35160f"];
const top = (i: number, a: number) => 360 + i * 96 + sin(a / 170 + i * 1.7) * 16 + sin(a / 61 + i) * 6;

const amphora = (x: X) => {
  blob(x, "#e39a55", [[-14, -70], [14, -70], [10, -46], [40, -18], [30, 30], [8, 62], [-8, 62], [-30, 30], [-40, -18], [-10, -46]]);
  for (const f of [-1, 1]) line(x, "#e39a55", 7, [[f * 11, -60], [f * 42, -58], [f * 34, -22]]);
  line(x, "#3a1610", 4, [[-34, -8], [0, 0], [34, -8]]);
  line(x, "#3a1610", 3, [[-31, 12], [-16, 6], [0, 14], [16, 6], [31, 12]], false);
};
const obelisk = (x: X) => {
  x.fillStyle = "#e8c58a";
  x.beginPath();
  x.moveTo(-17, 66);
  x.lineTo(-11, -62);
  x.lineTo(0, -84);
  x.lineTo(11, -62);
  x.lineTo(17, 66);
  x.fill();
  for (let i = 0; i < 6; i++) {
    dot(x, "#7a3d22", 0, -46 + i * 19, 4, 3);
    line(x, "#7a3d22", 2.5, [[-6, -38 + i * 19], [6, -38 + i * 19]], false);
  }
};
const lamp = (x: X) => {
  blob(x, "#d9a441", [[-48, -4], [-20, -20], [20, -16], [58, -26], [44, 4], [16, 20], [-16, 20]]);
  line(x, "#d9a441", 6, [[-42, -4], [-66, -22], [-60, 6], [-36, 6]]);
};
const book = (x: X) => {
  for (const f of [-1, 1]) {
    blob(x, "#f3dfb4", [[0, -22], [f * 34, -34], [f * 66, -26], [f * 66, 26], [f * 34, 18], [0, 30]]);
    for (let i = 0; i < 4; i++) line(x, "#7a3d22", 2, [[f * 14, -12 + i * 9], [f * 54, -15 + i * 9]], false);
  }
};
const astrolabe = (x: X) => {
  dot(x, "#e0b45a", 0, 0, 42);
  dot(x, "#5a2a1a", 0, 0, 34);
  x.strokeStyle = "#e0b45a";
  x.lineWidth = 3;
  for (const [a, b, r] of [[0, 8, 22], [0, -9, 13], [0, 0, 29]]) {
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.stroke();
  }
  line(x, "#f6dc97", 5, [[-28, -18], [28, 18]], false);
  dot(x, "#e0b45a", 0, -50, 8);
};
const key = (x: X) => {
  x.strokeStyle = "#e9d2a4";
  x.lineWidth = 9;
  x.beginPath();
  x.arc(-44, 0, 19, 0, 7);
  x.stroke();
  line(x, "#e9d2a4", 9, [[-25, 0], [58, 0]], false);
  line(x, "#e9d2a4", 9, [[42, 0], [42, 20]], false);
  line(x, "#e9d2a4", 9, [[57, 0], [57, 24]], false);
};
const FINDS: [number, number, (x: X) => void, number][] = [
  [-250, 905, obelisk, 0.2], [70, 846, amphora, -0.25], [-110, 742, lamp, 0.08], [250, 690, astrolabe, 0], [-270, 610, book, -0.06], [40, 540, key, -0.3],
];

export default function history(g: G) {
  const { x, W, cx, t, on } = g;
  sky(x, W, ["#f0c98a", "#f4a860", "#d9703f"], 0, 420);
  glow(x, cx + 70, 170, 330, "#fff0c0", 0.9);
  dot(x, "#fff3d2", cx + 70, 170, 44);
  LAYERS.forEach((c, i) => {
    x.beginPath();
    x.moveTo(0, 1000);
    for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, top(i, a));
    x.lineTo(W + 20, 1000);
    x.fillStyle = c;
    x.fill();
    for (let k = 0; k < W / 15; k++) {
      const a = rnd(k + i * 100) * W;
      at(x, 0.4, () => dot(x, k % 3 ? "#2c100a" : "#f0bd7c", a, top(i, a) + 10 + rnd(k + i * 9) * 76, 2 + rnd(k) * 6, 1.6 + rnd(k + 4) * 3, rnd(k) * 3));
    }
  });
  // reality is built stone on stone
  const wall = on(1);
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 8; c++) {
      const k = ease(cut(wall * 12 - r - c * 0.3));
      if (k <= 0) continue;
      const a = cx + 128 + c * 42 + (r % 2) * 21;
      if (c * 42 > 300 - r * 34) continue;
      at(x, k, () => {
        x.fillStyle = ["#d39a63", "#e2b37c", "#bd7f4c"][(r * 3 + c) % 3];
        x.fillRect(a, 338 - r * 21 - (1 - k) * 90, 39, 18);
      });
    }
  // the thread: it reaches each thing in turn, then the hand
  const p: number[][] = FINDS.map(([a, b]) => [cx + a, b]);
  const hand = [cx - 86, 236];
  p.push([cx - 170, 430], hand);
  const reach = 1.4 + on(1) * 1.4 + on(2) * 3 + on(3) * 1.2;
  FINDS.forEach(([a, b, f, turn], i) => {
    const k = ease(cut(reach - i + 0.4));
    glow(x, cx + a, b, 130 + sin(t * 1.5 + i) * 8, "#ffc861", k * 0.75);
    at(x, 0.4 + k * 0.6, () => put(x, cx + a, b, 1.02, () => f(x), turn));
  });
  for (let i = 0; i < p.length - 1; i++) {
    const k = cut(reach - i);
    if (k <= 0) break;
    const s: number[][] = [];
    for (let q = 0; q <= 20; q++) {
      const u = (q / 20) * k;
      s.push([mix(p[i][0], p[i + 1][0], u) + sin(u * Math.PI) * (i % 2 ? 60 : -60), mix(p[i][1], p[i + 1][1], u) + sin(u * 9 + t * 1.2 + i) * 5]);
    }
    line(x, "rgba(255,190,80,.35)", 13, s);
    line(x, "#ffe08a", 4.5, s);
    const run = (t * 0.35 + i * 0.3) % 1;
    if (k === 1) dot(x, "#fffbe0", mix(p[i][0], p[i + 1][0], run) + sin(run * Math.PI) * (i % 2 ? 60 : -60), mix(p[i][1], p[i + 1][1], run) + sin(run * 9 + t * 1.2 + i) * 5, 6);
  }
  // an olive tree, rooted in all of it
  const tree = on(3);
  at(x, tree, () => {
    for (let r = 0; r < 7; r++) line(x, "#5a2f1c", 12 - r, [[cx - 330, 370], [cx - 340 + (r - 3) * 34, 370 + 90 * tree], [cx - 330 + (r - 3) * 74 + sin(r) * 20, 370 + (190 + rnd(r) * 160) * tree]]);
    line(x, "#4a2a1c", 40, [[cx - 330, 380], [cx - 352, 300], [cx - 322, 236]]);
    line(x, "#4a2a1c", 22, [[cx - 340, 290], [cx - 390, 230], [cx - 420, 200]]);
    line(x, "#4a2a1c", 20, [[cx - 326, 262], [cx - 280, 210], [cx - 250, 190]]);
    for (let i = 0; i < 230; i++) {
      const a = rnd(i) * 6.28;
      const r = rnd(i + 3) ** 0.6;
      put(x, cx - 334 + cos(a) * r * 148, 168 + sin(a) * r * 84, tree, () => dot(x, ["#6f7d3f", "#8f9a55", "#4f5f33", "#b6b974"][i % 4], 0, 0, 15, 5.5, rnd(i + 8) * 3 + sin(t + i) * 0.1));
    }
  });
  // a person, and what memory becomes in the hand
  const man = on(2);
  at(x, man, () => put(x, cx - 130, 372, 1.72, () => {
    person(x, "#2c100c", 0);
    line(x, "#2c100c", 6, [[9, -72], [20, -76], [26, -80]]);
    line(x, "#a3281f", 5, [[-8, -78], [-26 + sin(t * 2) * 4, -70], [-44, -76 + sin(t * 2 + 1) * 6]]);
  }));
  const arm = on(4);
  at(x, arm, () => put(x, hand[0], hand[1], 1, () => {
    glow(x, 46, -110, 230, "#fff0b0", 0.95);
    blob(x, "#fff6d2", [[-7, 0], [-8, -100], [0, -216], [8, -100], [7, 0]]);
    line(x, "#e3a33a", 11, [[-27, 0], [27, 0]], false);
    line(x, "#7a2a1c", 10, [[0, 4], [0, 28]], false);
  }, 0.36));
  // the sentence that isn't finished yet
  at(x, on(5), () => {
    const from = [hand[0] + 80, hand[1] - 200];
    for (let i = 0; i < 26; i++) {
      const u = i / 25;
      at(x, 1 - u * 0.75, () => dot(x, "#fff3c4", from[0] + u * 470, from[1] + sin(u * 5 + t) * 28 * u, i > 23 ? 9 : i % 2 ? 0 : 5));
    }
  });
  grain(x, W, 0.13);
}
