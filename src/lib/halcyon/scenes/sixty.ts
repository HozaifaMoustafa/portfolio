import { at, blob, cos, cut, dot, glow, grain, H, hill, line, mix, person, put, rnd, sin, sky, stars, TAU, type G, type X } from "./kit";

/* One minute before midnight: the clock, the last leaves, her among the stars, the spilled road, and Jerusalem at its end. */
const leaf = (x: X, c: string, s: number) => {
  blob(x, c, [[0, -20], [11, -8], [10, 8], [0, 22], [-10, 8], [-11, -8]], 0, 0, s);
  line(x, "#4a1a18", 1.2, [[0, -16 * s], [0, 26 * s]], false);
};
function leaves(g: G, n: number, burn: number, seed: number) {
  const { x, W, t } = g;
  for (let i = 0; i < n; i++) {
    const u = (t * (0.035 + rnd(i + seed) * 0.03) + rnd(i + seed + 9)) % 1;
    const a = rnd(i + seed + 20) * W + sin(u * 9 + i) * 60;
    const b = u * 1060 - 30;
    if (burn) glow(x, a, b, 34, "#ff8a3a", burn * 0.8);
    put(x, a, b, 1, () => leaf(x, ["#d8683a", "#e79a3e", "#a83a34", "#c9803f"][i % 4], 0.7 + rnd(i) * 0.6), u * 8 + i);
  }
}
/** She is only stars: a head, two arms arranging them, and a dress that turns. */
function she(g: G, y: number) {
  const { x, cx, t } = g;
  const p = (a: number, b: number, r: number, o: number) => at(x, o, () => dot(x, "#fff1d0", cx + a, y + b, r));
  for (let i = 0; i < 420; i++) {
    const h = rnd(i) ** 0.8;
    const a = rnd(i + 300) * TAU + t * 0.42;
    const r = 24 + h ** 1.5 * 172 + sin(a * 3 + t) * 9 * h;
    p(cos(a) * r, 26 + h * 250 + sin(a) * r * 0.2, 1 + rnd(i + 70) * 2, 0.35 + 0.6 * (0.5 + 0.5 * sin(a)));
  }
  for (let i = 0; i < 90; i++) {
    const h = rnd(i + 11);
    const a = rnd(i + 90) * TAU + t * 0.42;
    p(cos(a) * mix(32, 22, h), -56 + h * 84, 1.6, 0.85);
  }
  for (let i = 0; i < 70; i++) p(cos(rnd(i) * TAU) * 21 * rnd(i + 4) ** 0.4, -90 + sin(rnd(i) * TAU) * 26 * rnd(i + 4) ** 0.4, 1.8, 0.95);
  for (let i = 0; i < 120; i++) {
    const h = rnd(i + 51);
    const w = sin(t * 0.9 + h * 5) * 14 * h;
    p(18 + h * 130 + w, -112 + h * 66 + sin(h * 7 + t) * 15 + rnd(i + 9) * 16, 1.3, 0.8 * (1 - h * 0.6)); // hair in the wind
  }
  for (const f of [-1, 1]) {
    // one arm lifts a star into place, the other lets one go
    const e = f < 0 ? [-92, -70] : [84, -18];
    const h = f < 0 ? [-128, -176 + sin(t * 0.8) * 10] : [168, -62 + sin(t * 0.8 + 2) * 12];
    for (let i = 0; i < 110; i++) {
      const u = i / 110;
      const q = (k: number) => (1 - u) ** 2 * [f * 27, -48][k] + 2 * u * (1 - u) * e[k] + u * u * h[k];
      p(q(0) + (rnd(i + 60) - 0.5) * 11 * (1.2 - u), q(1) + (rnd(i + 80) - 0.5) * 11 * (1.2 - u), 1.7, 0.9);
    }
    for (let i = 0; i < 8; i++) {
      const v = [cx + h[0] + (rnd(i + f * 7) - 0.4) * f * 110, y + h[1] - 12 - rnd(i + 5 + f) * 84];
      const o = i ? 0.6 + 0.4 * sin(t * 1.3 + i) : 1;
      glow(x, v[0], v[1], i ? 16 : 34, "#ffe2a0", o);
      dot(x, "#fffbe8", v[0], v[1], i ? 2.4 : 5);
    }
  }
}
function road(cx: number, u: number) {
  return [cx + 40 + sin(u * 5.2 + 0.6) * (40 + u * 210) - u * 60, 716 + u ** 1.6 * 300];
}
function city(g: G) {
  const { x, W, cx } = g;
  const b = 706;
  const stone = ["#b98a5e", "#cfa06d", "#a5764f", "#dcb27e"];
  for (let i = 0; i < 40; i++) {
    const a = cx - 640 + i * 33;
    if (a > W) break;
    const h = 40 + rnd(i + 2) * 74;
    x.fillStyle = stone[i % 4];
    x.fillRect(a, b - h - 30, 36, h + 40);
    if (i % 3 === 0) {
      dot(x, stone[(i + 1) % 4], a + 18, b - h - 30, 16, 14);
    }
    x.fillStyle = "#5a3428";
    for (let k = 0; k < 2; k++) if (rnd(i * 3 + k) > 0.3) x.fillRect(a + 7 + k * 14, b - h - 12 + k * 14, 6, 11);
  }
  for (const m of [-330, 262]) {
    x.fillStyle = "#e0bb88";
    x.fillRect(cx + m, b - 210, 20, 200);
    x.fillRect(cx + m - 5, b - 176, 30, 8);
    blob(x, "#8c5b3c", [[-14, 0], [-10, -20], [0, -40], [10, -20], [14, 0]], cx + m + 10, b - 208);
  }
  // the Dome of the Rock
  glow(x, cx - 20, b - 170, 230, "#ffd469", 0.6);
  x.fillStyle = "#2f7f95";
  x.fillRect(cx - 118, b - 112, 196, 92);
  x.fillStyle = "#e9d2a4";
  x.fillRect(cx - 118, b - 62, 196, 60);
  for (let i = 0; i < 7; i++) {
    x.fillStyle = "#1f5a70";
    x.beginPath();
    x.arc(cx - 102 + i * 27.5, b - 34, 8, Math.PI, 0);
    x.fill();
    x.fillRect(cx - 110 + i * 27.5, b - 34, 16, 26);
    dot(x, "#f3cf6d", cx - 102 + i * 27.5, b - 88, 6);
  }
  x.fillStyle = "#2b7086";
  x.fillRect(cx - 74, b - 150, 108, 40);
  const d = x.createLinearGradient(cx - 80, 0, cx + 40, 0);
  d.addColorStop(0, "#ffeaa0");
  d.addColorStop(0.45, "#f3b93c");
  d.addColorStop(1, "#a86a1c");
  blob(x, d, [[-62, 6], [-66, -34], [-44, -78], [0, -98], [44, -78], [66, -34], [62, 6]], cx - 20, b - 150);
  line(x, "#f3cf6d", 4, [[cx - 20, b - 236], [cx - 20, b - 262]], false);
  x.strokeStyle = "#f3cf6d";
  x.lineWidth = 3.5;
  x.beginPath();
  x.arc(cx - 20, b - 271, 9, -0.9, 4.1);
  x.stroke();
  // the wall
  x.fillStyle = "#94683f";
  x.fillRect(0, b - 26, W, 60);
  for (let a = 0; a < W; a += 30) x.fillRect(a, b - 38, 18, 14);
  for (let i = 0; i < W / 18; i++) at(x, 0.35, () => (x.fillRect(0, 0, 0, 0), line(x, "#5e3c24", 1.5, [[(i * 53) % W, b - 18 + (i % 4) * 12], [((i * 53) % W) + 26, b - 18 + (i % 4) * 12]], false)));
}
/** Smoke that has taken the shape of an old woman selling radishes. */
function seller(g: G) {
  const { x, cx, t } = g;
  const puff = (a: number, b: number, r: number, i: number) => {
    const q = sin(t * 0.7 + i) * 5;
    glow(x, a + q, b + cos(t * 0.6 + i) * 4, r * 1.75, i % 3 ? "#b3a7b4" : "#d6ccd3", 0.95);
  };
  put(x, cx - 262, 372, 1.05, () => {
    for (const k of [-120, 40, 150]) for (let i = 0; i < 9; i++) at(x, 0.6, () => puff(k * (0.4 + i * 0.07) + sin(i + k) * 14, 300 - i * 24, 20 + i * 2.4, i + k));
    at(x, 0.85, () => {
      for (let i = 0; i < 26; i++) puff(-74 + rnd(i) * 150, 24 + rnd(i + 3) * 74, 27, i);
      for (let i = 0; i < 18; i++) puff(-44 + rnd(i + 30) * 82, -52 + rnd(i + 8) * 80, 24, i);
      for (let i = 0; i < 12; i++) puff(-2 + cos(i * 0.52) * 25, -98 + sin(i * 0.52) * 29, 15, i);
    });
    // face in the headscarf, bent over the basket
    dot(x, "#6d5a68", 7, -96, 17, 21, 0.15);
    line(x, "#d9cfd6", 2, [[0, -101], [5, -103]], false);
    line(x, "#d9cfd6", 2, [[13, -102], [18, -100]], false);
    line(x, "#d9cfd6", 2, [[4, -86], [10, -84], [15, -86]]);
    line(x, "#8f8391", 17, [[42, -36], [76, 0], [96, 28]]);
    blob(x, "#7b6470", [[56, 34], [156, 34], [146, 72], [66, 72]]);
    for (let i = 0; i < 9; i++) {
      line(x, "#7fb069", 4, [[70 + i * 9, 30], [66 + i * 10, 8 - rnd(i) * 10]], false);
      dot(x, "#e3304f", 70 + i * 9, 36 - (i % 2) * 8, 9);
      dot(x, "#ffd5dc", 67 + i * 9, 33 - (i % 2) * 8, 2.4);
    }
  });
}
function kite(g: G) {
  const { x, cx, t } = g;
  const a = cx + 236 + sin(t * 0.7) * 30;
  const b = 250 + cos(t * 0.9) * 18;
  glow(x, a, b, 380, "#ff8a2a", 0.55);
  line(x, "#ffe1b8", 1.6, [[a, b + 40], [cx + 210, 470], [cx + 196, 606]]);
  put(x, a, b, 1.2, () => {
    blob(x, "#ff8a2a", [[-46, 44], [-30, -30], [6, -66], [44, -8], [52, 40], [0, 26]]);
    line(x, "#ffd29a", 3, [[4, -52], [0, 30]], false);
    line(x, "#d85f14", 3, [[-34, 28], [4, 8], [42, 24]]);
  }, sin(t * 0.8) * 0.14);
  put(x, cx + 186, 646, 0.5, () => person(x, "#2b1420", 0.2, { dress: true }));
  line(x, "#2b1420", 4, [[cx + 192, 610], [cx + 198, 604]], false);
}
function elders(g: G) {
  const { x, cx, t } = g;
  for (const [a, s] of [[-250, 0.92], [196, 0.98], [-28, 1.14]]) {
    put(x, cx + a, 1010, s, () => {
      blob(x, "#241722", [[-104, 10], [-92, -70], [-40, -110], [40, -110], [92, -70], [104, 10]]);
      dot(x, "#9a6a4c", 0, -164, 34, 42);
      for (let i = 0; i < 3; i++) line(x, "#6f452f", 1.8, [[-18, -188 + i * 6], [0, -191 + i * 6], [18, -188 + i * 6]]);
      line(x, "#3a2019", 3, [[-19, -168], [-8, -170]], false);
      line(x, "#3a2019", 3, [[8, -170], [19, -168]], false);
      blob(x, "#efe9e4", [[-24, -150], [0, -146], [24, -150], [18, -112], [0, -100], [-18, -112]]);
      // a clean white kufiyah, held by its cord
      blob(x, "#fbfaf6", [[-38, -172], [-46, -206], [-24, -226], [24, -226], [46, -206], [38, -172], [54, -110], [78, -52], [46, -62], [34, -124], [31, -184], [0, -200], [-31, -184], [-34, -124], [-46, -62], [-78, -52], [-54, -110]]);
      for (const f of [-1, 1]) for (let i = 0; i < 5; i++) line(x, "#cfcbc6", 1.6, [[f * (36 + i * 6), -150 + i * 20], [f * (50 + i * 5), -136 + i * 20], [f * (40 + i * 7), -122 + i * 20]], false);
      line(x, "#17121a", 7, [[-41, -200], [0, -213], [41, -200]]);
      line(x, "#17121a", 5, [[-42, -190], [0, -203], [42, -190]]);
    }, sin(t * 0.5 + a) * 0.008);
  }
}

export default function sixty(g: G) {
  const { x, W, cx, t, on } = g;
  const home = on(8);
  sky(x, W, ["#07071d", "#141239", "#352056", "#6d3263"], 0, 800);
  at(x, home, () => sky(x, W, ["#1a1238", "#4a2350", "#a8483f", "#f0a052"], 0, 760));
  stars(g, 260, 700, "#fff4dc", 1 - home * 0.7);

  at(x, on(0) * (1 - on(2) * 0.9) * (1 - home), () => {
    const y = 330;
    const s = (t % 60) / 60;
    glow(x, cx, y, 360, "#8f6cd0", 0.35);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU - Math.PI / 2;
      const r = i % 5 ? 226 : 212;
      line(x, i / 60 <= s ? "#ffd98c" : "#8d7bb0", i % 5 ? 3 : 7, [[cx + cos(a) * r, y + sin(a) * r], [cx + cos(a) * 242, y + sin(a) * 242]], false);
    }
    const hand = (u: number, r: number, w: number, c: string) => line(x, c, w, [[cx - cos(u * TAU - Math.PI / 2) * 22, y - sin(u * TAU - Math.PI / 2) * 22], [cx + cos(u * TAU - Math.PI / 2) * r, y + sin(u * TAU - Math.PI / 2) * r]], false);
    hand((11 + 59 / 60) / 12, 118, 11, "#f2e6ff"); // one minute to twelve
    hand(59 / 60, 176, 7, "#f2e6ff");
    hand(s, 204, 3, "#ff8a5a");
    dot(x, "#ffd98c", cx, y, 10);
  });
  at(x, on(1) * (1 - on(3) * 0.8) * (1 - home), () => {
    const u = (t * 0.13) % 1;
    const a = mix(cx + 520, cx - 260, u);
    const b = mix(20, 420, u);
    const o = sin(cut(u * 1.15) * Math.PI);
    for (let i = 0; i < 40; i++) at(x, o * (1 - i / 40), () => dot(x, i < 6 ? "#fff6da" : "#ff9a4a", a + i * 8.4, b - i * 4.3, 7 - i * 0.16));
    glow(x, a, b, 90, "#ffb45e", o);
  });
  at(x, on(2) * (1 - home), () => she(g, 308));

  // the spilled road: a milky way that pours into the valley
  const spill = on(3) * (1 - home * 0.6);
  at(x, spill * (1 - home), () => {
    for (let i = 0; i < 420; i++) {
      const u = rnd(i);
      const wide = 60 + 60 * sin(u * 3);
      const a = mix(cx + 620, cx + 30, u ** 0.8) + (rnd(i + 5) - 0.5) * wide;
      const b = mix(-20, 720, u) + (rnd(i + 15) - 0.5) * wide * 0.8;
      at(x, 0.2 + rnd(i + 2) * 0.6, () => dot(x, i % 5 ? "#efe4ff" : "#ffcf8f", a, b + sin(t + i) * 2, 0.8 + rnd(i + 8) * 2.6));
    }
    // worlds seen through the holes
    for (const [a, b, r, c] of [[-330, 200, 38, "#e58a5b"], [-250, 520, 24, "#5bb0c0"], [330, 560, 30, "#c86a9a"]] as const) {
      glow(x, cx + a, b, r * 3, c, 0.6);
      dot(x, "#05040f", cx + a, b, r + 7);
      dot(x, c, cx + a, b, r);
      at(x, 0.5, () => dot(x, "#05040f", cx + a + r * 0.4, b + r * 0.25, r * 0.86));
    }
  });
  at(x, on(4) * (1 - on(5)), () => glow(x, cx, 300, 460, "#ffd9a0", 0.55 + 0.1 * sin(t)));

  at(x, home, () => city(g));
  at(x, on(9), () => {
    seller(g);
    kite(g);
  });

  hill(x, W, home > 0.5 ? "#6a3a33" : "#241a45", 738, 26, 210, 60);
  hill(x, W, home > 0.5 ? "#4b2630" : "#181236", 806, 30, 260, 700);
  // the thread everyone follows
  const go = Math.max(on(3) * 0.55, on(6));
  at(x, go, () => {
    const p = Array.from({ length: 41 }, (_, i) => road(cx, i / 40));
    for (let i = 0; i < 40; i++) line(x, "#ffd28a", 1.5 + (i / 40) * 7, [p[i], p[i + 1]], false);
    glow(x, p[0][0], p[0][1], 120, "#ffe2a0", 0.9);
  });
  at(x, on(6) * (1 - on(10)), () => {
    for (let i = 8; i >= 0; i--) {
      const u = 0.94 - ((t * 0.022 + i * 0.105) % 0.92);
      const [a, b] = road(cx, u);
      put(x, a + (i % 2 ? 18 : -14) * u, b, 0.14 + u * 0.92, () => person(x, "#0b0819", sin(t * 5 + i), { bag: i % 3 === 0, dress: i % 4 === 1, stick: i % 4 === 2 }), 0, i % 2 ? 1 : -1);
    }
  });
  at(x, on(7) * (1 - on(8)), () => {
    glow(x, cx + 10, 790, 210, "#ffdca0", 0.7);
    put(x, cx - 26, 984, 2.5, () => person(x, "#0a0717", sin(t * 2.4) * 0.6));
    put(x, cx + 58, 984, 2.36, () => person(x, "#0a0717", 0, { dress: true }), 0, -1);
  });
  hill(x, W, home > 0.5 ? "#2b1523" : "#0c0a22", 982, 12, 190, 200);
  at(x, on(10), () => elders(g));

  at(x, on(1) * (1 - on(3) * 0.75) * (1 - home), () => leaves(g, 22, 0, 0));
  at(x, on(5) * (1 - on(7)), () => leaves(g, 38, 1, 50));
  x.fillStyle = "rgba(6,4,18,.25)";
  x.fillRect(0, H - 2, W, 2);
  grain(x, W);
}
