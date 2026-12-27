import { at, blob, cos, dot, ease, glow, grain, line, mix, put, rnd, sin, sky, TAU, type G, type X } from "./kit";

/* 28 March 2020. One long road, someone always seen from behind, and the time he didn't lift his hand. */
/** Seen from behind, coat and scarf. Feet at 0,0, about 330 tall. `up` lifts the right arm; `none` leaves an empty sleeve. */
function back(x: X, t: number, up: number, none: number, sway: number, c = "#15171a", red = "#a3281f") {
  const s = sin(t * 3) * sway;
  line(x, c, 27, [[-19, -140], [-22 - s * 7, -70], [-23 - s * 12, -8]]);
  line(x, c, 27, [[19, -140], [22 + s * 5, -70], [23 + s * 12, -8]]);
  blob(x, c, [[-32, -282], [32, -282], [56, -262], [52, -170], [68, -92], [-68, -92], [-52, -170], [-56, -262]]);
  line(x, "#24282c", 4, [[0, -262], [3, -170], [0, -98]]);
  line(x, c, 22, [[-48, -258], [-66, -200], [-62, -142 + s * 5]]);
  const e = [mix(66, 74, up), mix(-200, -318, up)];
  const h = [mix(62, 66 + sin(t * 2.2) * 9 * up, up), mix(-142, -408, up)];
  line(x, c, 22, [[48, -258], e, [mix(h[0], e[0] - 2, none), mix(h[1], e[1] + 26, none)]]);
  if (none < 0.5) {
    dot(x, "#b58a6c", h[0], h[1], 12, 14);
    if (up > 0.5) for (let i = 0; i < 4; i++) line(x, "#b58a6c", 5, [[h[0] - 7 + i * 5, h[1] - 6], [h[0] - 11 + i * 7, h[1] - 25]], false);
  }
  dot(x, "#b58a6c", 0, -296, 15, 20);
  dot(x, "#1a1414", 0, -326, 29, 34);
  blob(x, red, [[-30, -300], [0, -290], [30, -300], [33, -278], [0, -268], [-33, -278]]);
  line(x, red, 15, [[20, -284], [46 + sin(t * 2) * 10, -250], [58 + sin(t * 2 + 1) * 18, -204]]);
}

export default function march(g: G) {
  const { x, W, cx, t, on } = g;
  const storm = on(3);
  const dark = on(4);
  const last = on(5);
  sky(x, W, ["#5d6468", "#8c8f8b", "#cbbfa8"], 0, 600);
  at(x, storm, () => sky(x, W, ["#16181b", "#33383b", "#6d6a60"], 0, 600));
  glow(x, cx, 560, 420, "#ffe2b0", 0.75 - dark * 0.5);

  // fields and road
  sky(x, W, ["#6d6b60", "#35373a"], 580);
  at(x, storm * 0.6, () => sky(x, W, ["#2c2e30", "#121315"], 580));
  x.fillStyle = "#2b2d30";
  x.beginPath();
  x.moveTo(cx - 9, 580);
  x.lineTo(cx + 9, 580);
  x.lineTo(cx + 400, 1000);
  x.lineTo(cx - 400, 1000);
  x.fill();
  for (let i = 0; i < 11; i++) {
    const u = ((i + (t * 0.12) % 1) / 11) ** 2.3;
    x.fillStyle = "#cfc6b2";
    x.fillRect(cx - 1 - u * 7, 582 + u * 418, 2 + u * 14, 3 + u * 40);
  }
  for (let i = 9; i >= 0; i--)
    for (const f of [-1, 1]) {
      const u = ((i + 0.4) / 10) ** 2.2;
      const a = cx + f * (28 + u * 640);
      const h = 26 + u * 520;
      const bend = storm * (10 + u * 60) * (1 + 0.25 * sin(t * 3 + i));
      line(x, "#1c1e20", 2 + u * 12, [[a, 584 + u * 330], [a + bend * 0.3, 584 + u * 330 - h * 0.5], [a + bend, 584 + u * 330 - h]]);
      for (let k = 0; k < 6; k++) {
        const v = 0.42 + k * 0.1;
        line(x, "#1c1e20", 1 + u * 5, [[a + bend * v * v, 584 + u * 330 - h * v], [a + bend * v + (k % 2 ? 1 : -1) * h * 0.2 + bend * 0.5, 584 + u * 330 - h * (v + 0.17)]], false);
      }
    }
  // the storm in his steps
  at(x, storm, () => {
    for (let r = 0; r < 46; r++) {
      const v = r / 45;
      const w = 24 + v ** 1.7 * 300;
      const y = 640 - v * 600;
      const q = t * (3.4 - v * 1.6) + r * 0.5;
      const m = cx + sin(t * 0.8 + v * 3) * 44 * v;
      x.strokeStyle = r % 3 ? "#8b8f8e" : "#3a3e40";
      x.globalAlpha = 0.5;
      x.lineWidth = 7 + v * 13;
      x.beginPath();
      x.ellipse(m, y, w, w * 0.2, 0.08 * sin(q), q % TAU, (q % TAU) + 3.6);
      x.stroke();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 60; i++) {
      const v = rnd(i);
      const q = t * 2.6 + i;
      dot(x, i % 5 ? "#1c1e20" : "#a3281f", cx + cos(q) * (60 + v * 330), 640 - v * 560 + sin(q) * 30, 3 + rnd(i + 5) * 5, 2, q);
    }
  });
  // footprints: steady first, then reeling
  for (let i = 0; i < 12; i++) {
    const u = 0.3 + i * 0.062;
    const o = storm * sin(i * 1.4) * 80 * u;
    at(x, 0.65, () => dot(x, "#111315", cx + (i % 2 ? 1 : -1) * 32 * u + o, 640 + u * 370, 9 * u + 2, 15 * u + 2, storm * sin(i * 2) * 0.7));
  }
  // he gets smaller with every goodbye
  const far = mix(1.36, 0.98, on(3)) * mix(1, 0.8, last);
  const y = mix(940, 872, on(3)) - last * 60;
  const lift = ease(on(2)) * (1 - on(3));
  put(x, cx + storm * sin(t * 1.3) * 16, y, far, () => {
    glow(x, 0, -200, 330, "#ffe9c4", 0.4 * (1 - dark));
    back(x, t, lift, dark, 1);
  }, storm * sin(t * 1.3) * 0.07);
  at(x, dark, () => {
    glow(x, cx, y - 326 * far, 420 + sin(t) * 26, "#000000", 0.95);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + sin(t * 0.3 + i) * 0.2;
      const p = Array.from({ length: 9 }, (_, k) => [cx + cos(a + k * 0.09) * k * 46, y - 326 * far + sin(a + k * 0.09) * k * 42 + k * k * 3]);
      at(x, 0.5, () => line(x, "#000", 16 - (i % 4) * 3, p));
    }
    for (const f of [-1, 1]) dot(x, "#d9d2c2", cx + f * 11 * far, y - 326 * far, 4.6, 2.4);
  });
  // both wanted to meet
  at(x, last, () => {
    const u = 0.5 + 0.5 * sin(t * 0.9);
    line(x, "rgba(255,190,120,.75)", 4, [[cx - 226, 830], [cx - 120, 760 - u * 20], [cx - 20, y - 190 * far]]);
    put(x, cx - 300, 1130, 1.75, () => back(x, 0, 0.32 + u * 0.06, 0, 0, "#0b0c0e", "#5f7884"));
  });
  // dust of the storm in front of everything
  for (let i = 0; i < 70; i++) at(x, 0.12 + storm * 0.3, () => {
    const a = (rnd(i) * W + t * (24 + storm * 420) * (0.5 + rnd(i + 3))) % (W + 100);
    const b = 500 + rnd(i + 8) * 500;
    line(x, "#d9ceb6", 2, [[a - 50, b], [a - 50 + 22 + storm * 50, b - 4]], false);
  });
  grain(x, W, 0.14);
}
