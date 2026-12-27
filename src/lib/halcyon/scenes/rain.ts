import { at, blob, cos, dot, glow, line, mix, person, put, rnd, sin, sky, TAU, type G } from "./kit";

/* The storm, painted the way the last line asks for: thick strokes that all move with the wind. */
const NIGHT = ["#16335c", "#20507e", "#3f7fa6", "#0f2446", "#7fb0b5", "#2b4a86"];
const SEA = ["#0f3f55", "#1b6a72", "#0b2c47", "#4c9a93", "#134a66", "#a9d3bf"];

export default function rain(g: G) {
  const { x, W, cx, t, on } = g;
  const cold = on(3);
  sky(x, W, ["#0e2244", "#1f4a72", "#2b6a80"], 0, 620);
  sky(x, W, ["#114a5e", "#0a2540"], 600);
  const bolt = on(2) * (1 - on(6) * 0.6);
  const beat = (t * 0.42) % 1;
  const flash = bolt * (beat < 0.07 || (beat > 0.11 && beat < 0.15) ? 1 : 0);
  if (flash) glow(x, cx + 120, 120, 900, "#d8ecff", 0.5);

  const eyes = [[cx - 230, 190, 190], [cx + 250, 260, 220], [cx + 720, 150, 200], [cx - 720, 250, 200]];
  const n = Math.round(W * 0.95);
  x.lineCap = "round";
  for (let i = 0; i < n; i++) {
    let a = rnd(i) * (W + 80) - 40;
    let b = rnd(i + 5000) * 610;
    let dir = 0.12 * sin(a / 140 + t * 0.2);
    let c = NIGHT[Math.floor(rnd(i + 90) * 6)];
    for (const [ex, ey, er] of eyes) {
      const d = Math.hypot(a - ex, b - ey);
      if (d < er) {
        const k = 1 - d / er;
        const q = Math.atan2(b - ey, a - ex) + t * (0.12 + k * 0.25);
        a = ex + cos(q) * d;
        b = ey + sin(q) * d;
        dir = q + Math.PI / 2;
        if (k > 0.55 && rnd(i + 3) > 0.3) c = cold > 0.5 ? "#cfe3e4" : "#e9d67c";
        else if (rnd(i + 8) > 0.72) c = "#a8cdc9";
      }
    }
    if (flash && rnd(i + 44) > 0.5) c = "#e9f4ff";
    const l = 15 + rnd(i + 7) * 24;
    x.strokeStyle = c;
    x.lineWidth = 5 + rnd(i + 2) * 6;
    x.beginPath();
    x.moveTo(a - cos(dir) * l, b - sin(dir) * l);
    x.lineTo(a + cos(dir) * l, b + sin(dir) * l);
    x.stroke();
  }
  if (flash) {
    const p: number[][] = [[cx + 120, -10]];
    const s = Math.floor(t * 0.42);
    for (let i = 1; i < 9; i++) p.push([p[i - 1][0] + (rnd(i + s * 3) - 0.55) * 110, i * 74]);
    line(x, "#fffbd8", 9, p, false);
    line(x, "#fffbd8", 4, [p[4], [p[4][0] + 80, p[4][1] + 60], [p[4][0] + 110, p[4][1] + 150]], false);
  }

  // the rock the waves want to split
  const wave = on(1);
  const rx = cx + 40;
  blob(x, "#141a2b", [[-250, 420], [-210, 200], [-150, 90], [-70, 40], [-34, -40], [30, -70], [86, 10], [130, 60], [190, 190], [250, 420]], rx, 480);
  for (let i = 0; i < 130; i++) {
    const v = rnd(i + 1);
    const a = rx + (rnd(i) - 0.5) * (120 + v * 300);
    const b = 480 + v * 330;
    line(x, ["#2a3148", "#3d4560", "#1d2438", "#5a5f73"][i % 4], 8, [[a, b], [a + 12 + rnd(i + 5) * 16, b + 24]], false);
  }
  // sea, stroke by stroke
  for (let i = 0; i < n * 0.8; i++) {
    const d = rnd(i + 300);
    const a = ((rnd(i + 20) * (W + 120) + t * (18 + d * 44)) % (W + 120)) - 60;
    const push = Math.exp(-(((a - rx) / 210) ** 2));
    const b = 640 + d * 380 + sin(a / 70 - t * 1.7 + d * 5) * 15 * (0.5 + d) - push * wave * (120 - d * 130) * (0.6 + 0.4 * sin(t * 1.7));
    const q = cos(a / 70 - t * 1.7 + d * 5) * 0.4 - push * wave * 0.5 * Math.sign(rx - a);
    const l = 14 + d * 26;
    x.strokeStyle = SEA[Math.floor(rnd(i + 6) * 6)];
    x.lineWidth = 6 + d * 8;
    x.beginPath();
    x.moveTo(a - cos(q) * l, b - sin(q) * l);
    x.lineTo(a + cos(q) * l, b + sin(q) * l);
    x.stroke();
  }
  at(x, wave, () => {
    for (let i = 0; i < 120; i++) {
      const u = (t * (0.5 + rnd(i) * 0.4) + rnd(i + 3)) % 1;
      const f = i % 2 ? 1 : -1;
      const a = rx + f * (30 + rnd(i + 19) * 150 + u * 200 * rnd(i + 9));
      const b = 640 - sin(u * Math.PI) * (110 + rnd(i + 4) * 230) + u * 60;
      line(x, i % 3 ? "#eaf6ee" : "#a9d3bf", 6 * (1 - u) + 2, [[a, b], [a + f * 14, b - 16 + u * 34]], false);
    }
  });
  // harmony: thunder and waves share one line
  at(x, on(4) * (1 - on(6)), () => {
    for (let k = 0; k < 5; k++) {
      const p: number[][] = [];
      for (let a = -20; a <= W + 40; a += 40) p.push([a, 560 + k * 16 + sin(a / 110 + t * 1.3 + k * 0.5) * (38 - k * 5)]);
      at(x, 0.6, () => line(x, k % 2 ? "#e9d67c" : "#cfe3e4", 5, p));
    }
  });
  // the wound knows its way home
  at(x, on(7), () => {
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1;
      const p = Array.from({ length: 14 }, (_, k) => {
        const u = k / 13;
        return [mix(rx + s * (420 + i * 46), rx + 4, u) + sin(u * 6 + t + i) * 26 * (1 - u), mix(120 + i * 78, 570, u ** 0.8) + cos(u * 5 + i + t) * 22 * (1 - u)];
      });
      at(x, 0.65, () => line(x, i % 3 ? "#c8402f" : "#f0a13a", 5, p));
    }
    glow(x, rx + 4, 580, 210 + sin(t * 2.4) * 22, "#ff5a34", 0.85);
    line(x, "#ffcf6a", 17, [[rx + 16, 428], [rx - 14, 500], [rx + 20, 566], [rx - 8, 640], [rx + 14, 720]], false);
    line(x, "#fff5cf", 6, [[rx + 16, 432], [rx - 14, 500], [rx + 20, 566], [rx - 8, 640], [rx + 14, 712]], false);
  });
  // people cross between him and the sea
  at(x, on(5) * (1 - on(7)), () => {
    for (let i = 0; i < 6; i++) {
      const f = i % 2 ? 1 : -1;
      const u = (t * 0.018 * (1 + rnd(i) * 0.5) + rnd(i + 31)) % 1;
      const a = cx - 620 + (f > 0 ? u : 1 - u) * 1240;
      put(x, a, 900 + (i % 3) * 24, 1.75 + (i % 3) * 0.22, () => {
        person(x, "#0a1322", sin(t * 4 + i), { dress: i % 3 === 1 });
        line(x, "#0a1322", 3, [[14, -58], [14, -116]], false);
        x.fillStyle = ["#7a2030", "#13233c", "#c79a3a"][i % 3];
        x.beginPath();
        x.arc(10, -98, 38, Math.PI, 0);
        x.fill();
      }, 0, f);
    }
  });
  // the flowers that finish the picture
  const grow = on(6);
  if (grow > 0)
    for (let i = 0; i < 7; i++) {
      const a = cx + [-330, -205, -90, 30, 150, 270, 380][i];
      const top = mix(1100, 760 + [40, -50, 50, -10, 60, -40, 30][i], grow);
      const sway = sin(t * 1.4 + i) * 10;
      line(x, "#3f6a3a", 13, [[a, 1020], [a - 14, (top + 1020) / 2], [a + sway, top]]);
      for (const f of [-1, 1]) line(x, "#5f8f45", 15, [[a - 8, top + 130], [a + f * 40, top + 100], [a + f * 62, top + 118]]);
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < 17; k++) {
          const q = (k / 17) * TAU + r * 0.2 + i;
          line(x, r ? "#f7c93d" : "#d98a1e", 13, [[a + sway + cos(q) * 26, top + sin(q) * 24], [a + sway + cos(q) * (64 - r * 12), top + sin(q) * (58 - r * 12)]], false);
        }
      for (let k = 0; k < 30; k++) dot(x, k % 3 ? "#5a2f16" : "#9a5a22", a + sway + cos(k * 2.4) * k * 0.9, top + sin(k * 2.4) * k * 0.86, 5);
    }
  // the rain over everything
  for (let i = 0; i < W * 0.17; i++) {
    const u = (t * (1.1 + rnd(i) * 0.7) + rnd(i + 70)) % 1;
    const a = rnd(i + 40) * (W + 200) - u * 90;
    at(x, 0.28 + cold * 0.2, () => line(x, "#d7ecef", 2.4, [[a, u * 1100 - 60], [a - 9, u * 1100 - 8]], false));
  }
  at(x, cold * 0.14, () => {
    x.fillStyle = "#bfe0ee";
    x.fillRect(0, 0, W, 1000);
  });
}
