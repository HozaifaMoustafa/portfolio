import { at, blob, cos, dot, ease, glow, grain, line, mix, put, rnd, sin, sky, TAU, type G, type X } from "./kit";

/* Tih: one figure sinking through an ocean whose water is his own sins, and far above, a ship staked on fate. */
/** Limp, sinking feet first with the arms left above. About 300 tall around 0,0. */
function sinking(x: X, c: string, t: number) {
  const s = sin(t * 0.7) * 8;
  line(x, c, 18, [[-24, -52], [-58, -98 + s], [-50, -156 + s]]);
  line(x, c, 18, [[24, -52], [62, -88 - s], [78, -142 - s]]);
  blob(x, c, [[-20, -66], [20, -66], [34, -46], [24, 20], [22, 62], [-22, 62], [-24, 20], [-34, -46]]);
  line(x, c, 24, [[-11, 54], [-24 + s * 0.5, 112], [-12, 166]]);
  line(x, c, 24, [[11, 54], [22, 108], [32 - s, 160]]);
  line(x, c, 13, [[0, -60], [2, -80]], false);
  dot(x, c, 5, -98, 21, 26, 0.22);
}
const ship = (x: X) => {
  blob(x, "#0a1a1d", [[-150, -26], [150, -34], [112, 30], [40, 46], [-60, 46], [-122, 26]]);
  line(x, "#0a1a1d", 10, [[-20, -20], [-20, -118]], false);
  blob(x, "#16343a", [[-14, -112], [74, -60], [70, -40], [-14, -36]]);
};
function die(x: X, n: number) {
  x.fillStyle = "#e9f3ea";
  x.fillRect(-17, -17, 34, 34);
  const on = [[], [[0, 0]], [[-8, -8], [8, 8]], [[-8, -8], [0, 0], [8, 8]], [[-8, -8], [8, -8], [-8, 8], [8, 8]], [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]]][n];
  on.forEach(([a, b]) => dot(x, "#8e1f1f", a, b, 3.6));
}
const butterfly = (x: X, c: string, open: number) => {
  for (const f of [-1, 1]) {
    blob(x, c, [[0, 0], [f * 26 * open, -26], [f * 34 * open, -4], [f * 8, 6]]);
    blob(x, c, [[0, 2], [f * 22 * open, 6], [f * 18 * open, 24], [f * 4, 14]]);
  }
  line(x, "#04100f", 3, [[0, -10], [0, 14]], false);
};

export default function lost(g: G) {
  const { x, W, cx, t, on } = g;
  const deep = on(3);
  sky(x, W, ["#0b3a3d", "#07272c", "#031419", "#010608"]);
  at(x, 1 - deep, () => sky(x, W, ["#0a1a1c", "#081416", "#04090b"]));

  // light from a surface he can still see
  const up = on(6);
  at(x, 0.15 * deep + up * 0.7, () => {
    for (let i = 0; i < 6; i++) {
      const a = cx - 220 + i * 90 + sin(t * 0.3 + i) * 24;
      const f = x.createLinearGradient(0, 80, 0, 800);
      f.addColorStop(0, "rgba(180,240,215,.4)");
      f.addColorStop(1, "rgba(180,240,215,0)");
      x.fillStyle = f;
      x.beginPath();
      x.moveTo(a, 90);
      x.lineTo(a + 34, 90);
      x.lineTo(a + 140 - i * 8, 820);
      x.lineTo(a - 60 - i * 8, 820);
      x.fill();
    }
  });
  const fy = mix(470, 560, deep);

  // the poison: it spreads as ink does in water, slowly and beautifully
  const bloom = on(1);
  if (bloom > 0) {
    x.lineCap = "round";
    for (let i = 0; i < 64; i++) {
      const a0 = (i / 64) * TAU + rnd(i) * 0.4;
      const len = (130 + rnd(i + 9) * 330) * ease(bloom);
      let a = cx;
      let b = fy - 40;
      let q = a0;
      const c = ["#1f8f6a", "#7a1734", "#0f5f55", "#b8264a", "#33b387"][i % 5];
      const path = [[a, b]];
      for (let k = 0; k < 16; k++) {
        q += sin(t * 0.35 + i * 1.7 + k * 0.5) * 0.17 + (rnd(i * 17 + k) - 0.5) * 0.36;
        a += (cos(q) * len) / 16;
        b += (sin(q) * len) / 16;
        path.push([a, b]);
      }
      x.globalAlpha = 0.27 * (1 - deep * 0.35);
      for (const [n, w] of [[17, 3], [14, 7], [10, 13], [6, 21]]) line(x, c, w, path.slice(0, n));
      at(x, 0.4 * bloom, () => dot(x, c, a, b, 7 + rnd(i) * 9));
    }
    x.globalAlpha = 1;
  }
  // the title alone: one drop, about to fall
  at(x, 1 - bloom, () => {
    const u = (t * 0.22) % 1;
    const b = 190 + ease(u) * 250;
    glow(x, cx, b, 90, "#33b387", 0.8);
    blob(x, "#33b387", [[0, -44], [12, -10], [17, 10], [0, 26], [-17, 10], [-12, -10]], cx, b);
  });
  // creatures of want, awake and bored
  const eyes = on(4);
  at(x, eyes, () => {
    for (let i = 0; i < 15; i++) {
      const a = i * 0.93 + 0.3;
      const r = 270 + rnd(i + 2) * 210;
      const blink = sin(t * 0.8 + i * 2.7) > -0.93 ? 1 : 0.1;
      const px = cx + cos(a) * r * 0.98 + sin(t * 0.3 + i) * 10;
      const py = 540 + sin(a) * r * 0.82;
      const s = 0.7 + rnd(i) * 0.9;
      glow(x, px, py + 20 * s, 120 * s, "#000304", 0.95);
      const lean = rnd(i + 12) * 0.5 - 0.25;
      for (const f of [-1, 1]) {
        const ey = py + f * lean * 40 * s;
        glow(x, px + f * 25 * s, ey, 30 * s, "#e0402a", 0.55);
        blob(x, "#ff9a4a", [[f * -20, 9], [f * -4, -3 * blink - 1], [f * 24, -13], [f * 6, 9 * blink]], px + f * 25 * s, ey, s);
        dot(x, "#1a0503", px + f * 24 * s, ey, 2.2 * s, 4.6 * s * blink);
      }
    }
  });
  // what he steps on
  at(x, eyes, () => {
    for (let i = 0; i < 16; i++) {
      const fallen = i > 6;
      const a = fallen ? cx - 340 + (i - 7) * 82 : cx + sin(i * 2 + t * 0.4) * 230;
      const b = fallen ? 962 + rnd(i) * 18 : 330 + ((i * 97 + t * 13) % 560);
      put(x, a, b, fallen ? 0.9 : 0.7, () => butterfly(x, ["#e08a3c", "#5bb0c0", "#d85a7a", "#e9d67c"][i % 4], fallen ? 0.55 : 0.4 + 0.6 * Math.abs(sin(t * 3 + i))), fallen ? 1.4 + rnd(i) : sin(t + i) * 0.4);
    }
  });
  // a demon who wears his angel's wings
  const wing = on(5);
  at(x, wing, () => {
    for (const f of [-1, 1])
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 12; k++) {
          const a = -1.25 + k * 0.17 + r * 0.05 + sin(t * 0.8) * 0.05;
          const l = (300 - r * 78 - k * 9) * (0.4 + 0.6 * ease(wing));
          line(x, ["#cfe9df", "#a8cdc2", "#f3fbf5"][r], 17 - r * 2.5, [[cx + f * 22, fy - 34], [cx + f * (22 + cos(a) * l * 0.6), fy - 50 + sin(a) * l * 0.66], [cx + f * (22 + cos(a + 0.24) * l), fy - 30 + sin(a + 0.24) * l]]);
        }
  });
  put(x, cx, fy, 1.18, () => {
    glow(x, 0, 0, 230, "#63d0b0", 0.42);
    sinking(x, "#021012", t);
    at(x, wing, () => {
      for (const f of [-1, 1]) line(x, "#021012", 8, [[5 + f * 13, -117], [5 + f * 29, -136], [5 + f * 23, -156]]);
    });
  }, sin(t * 0.4) * 0.09);

  // the place it struck: touch it and it pulls you in
  const hole = on(2);
  if (hole > 0) {
    const [a, b] = [cx, fy - 40];
    const pull = 1 - on(3) * 0.5;
    for (let i = 0; i < 90; i++) {
      const u = 1 - ((t * 0.12 + rnd(i)) % 1);
      const q = i + (1 - u) * 7 + t * 0.4;
      const r = (24 + u * 220) * pull;
      at(x, hole * (1 - u) * 0.95, () => line(x, i % 3 ? "#8ff0cd" : "#ff6f8d", 3, [[a + cos(q) * r, b + sin(q) * r * 0.62], [a + cos(q + 0.16) * r * 0.97, b + sin(q + 0.16) * r * 0.6]], false));
    }
    dot(x, "#d3f1e6", a, b, 41 * hole * pull, 30 * hole * pull);
    dot(x, "#000", a, b, 37 * hole * pull, 27 * hole * pull);
  }
  at(x, deep, () => {
    for (let i = 0; i < 40; i++) {
      const u = (t * (0.03 + rnd(i) * 0.05) + rnd(i + 2)) % 1;
      x.strokeStyle = "#a6e3d2";
      x.lineWidth = 1.6;
      x.globalAlpha = 0.5 * sin(u * Math.PI);
      x.beginPath();
      x.arc(cx + (rnd(i + 5) - 0.5) * 460 + sin(u * 12 + i) * 14, 940 - u * 820, 3 + rnd(i + 7) * 9, 0, TAU);
      x.stroke();
    }
  });
  // the harbour he gambles with
  at(x, up, () => {
    x.fillStyle = "#c9ead9";
    x.beginPath();
    x.moveTo(0, -10);
    x.lineTo(W, -10);
    for (let a = W; a >= -20; a -= 20) x.lineTo(a, 112 + sin(a / 60 + t) * 6 + sin(a / 23 - t) * 2);
    x.fill();
    glow(x, cx + 150, 60, 300, "#ffe6a0", 0.9);
    put(x, cx - 90, 104 + sin(t * 0.9) * 4, 0.95, () => ship(x), sin(t * 0.7) * 0.025);
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      x.strokeStyle = "#7fb5a6";
      x.lineWidth = 3.4;
      x.beginPath();
      x.ellipse(cx - 196 - u * 80 + sin(u * 4 + t * 0.6) * 14, 140 + u * 660, i % 2 ? 4 : 8, 14, 0.12, 0, TAU);
      x.stroke();
    }
    put(x, cx - 282, 850, 1, () => {
      line(x, "#7fb5a6", 11, [[0, -50], [0, 46]], false);
      line(x, "#7fb5a6", 9, [[-26, -30], [26, -30]], false);
      line(x, "#7fb5a6", 11, [[-46, 8], [-34, 42], [0, 52], [34, 42], [46, 8]]);
    }, 0.16);
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.045 + i * 0.31) % 1;
      at(x, sin(u * Math.PI), () => put(x, cx + 170 + i * 56 + sin(u * 7 + i) * 20, 150 + u * 640, 1.25, () => die(x, 1 + ((i * 2 + 2) % 5)), u * 7 + i));
    }
  });
  grain(x, W, 0.09);
}
