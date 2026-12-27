import { at, blob, cos, dot, glow, grain, H, line, mix, put, rnd, sin, sky, TAU, type G, type X } from "./kit";

/* The beach, seen from the sea: waves in front, the two of them on the sand, the towers behind. */
function cloud(x: X, a: number, b: number, s: number, c: string) {
  for (let i = 0; i < 9; i++) dot(x, c, a + (i - 4) * 34 * s, b - (16 - (i - 4) ** 2) * 2.6 * s - rnd(i + s * 9) * 12 * s, (44 + rnd(i) * 26) * s, (20 + rnd(i + 3) * 10) * s);
}
const HORSE = [[-150, 60], [-120, 10], [-78, -30], [-52, -74], [-34, -112], [-22, -140], [-12, -116], [14, -104], [48, -74], [66, -50], [58, -36], [30, -44], [6, -52], [-4, -26], [16, 18], [44, 60]];

export default function shore(g: G) {
  const { x, W, cx, t, on } = g;
  sky(x, W, ["#3a2358", "#8a3f74", "#e0736f", "#f9a862", "#ffd59a"], 0, 640);
  const sun = 470;
  glow(x, cx - 330, sun, 420, "#ffe3a3", 0.75);
  dot(x, "#fff0c2", cx - 330, sun, 46);
  for (let i = 0; i < 7; i++) at(x, 0.78, () => cloud(x, ((rnd(i + 3) * W + t * (3 + i)) % (W + 500)) - 250, 90 + rnd(i + 11) * 250, 0.7 + rnd(i) * 0.9, ["#f58fa6", "#f7a7a2", "#d96a92"][i % 3]));

  // The glow behind them lands on the towers.
  const lit = on(2);
  for (let i = -1; i < W / 92 + 1; i++) {
    const h = 110 + rnd(i + 40) * 230 * (rnd(i + 7) > 0.35 ? 1 : 0.5);
    const w = 72 + rnd(i + 9) * 34;
    const a = i * 92 + rnd(i) * 20;
    x.fillStyle = "#6b3a63";
    x.fillRect(a, 610 - h, w, h);
    if (lit > 0) {
      const f = x.createLinearGradient(a, 0, a + w, 0);
      f.addColorStop(0, "#ffd25a");
      f.addColorStop(0.75, "#f08a3a");
      f.addColorStop(1, "#8c4460");
      x.globalAlpha = lit * 0.9;
      x.fillStyle = f;
      x.fillRect(a, 610 - h, w, h);
      x.globalAlpha = 1;
    }
    for (let r = 0; r < h / 24 - 1; r++)
      for (let c = 0; c < 4; c++) {
        x.fillStyle = rnd(i * 31 + r * 7 + c) > 0.45 ? `rgba(255,240,190,${0.18 + lit * 0.62})` : "rgba(70,25,62,.45)";
        x.fillRect(a + 9 + (c * (w - 14)) / 4, 620 - h + r * 24, 9, 11);
      }
  }
  // sand
  sky(x, W, ["#c9785a", "#e5a56c", "#c57b57"], 606, 900);
  for (let i = 0; i < 160; i++) at(x, 0.25, () => dot(x, i % 2 ? "#ffd9a0" : "#8e4a42", rnd(i) * W, 625 + rnd(i + 60) * 200, 5 + rnd(i + 8) * 16, 2));

  // strings: the tune leaves the guitar and crosses the sky
  const tune = on(5);
  at(x, tune, () => {
    for (let s = 0; s < 6; s++) {
      const pts: number[][] = [];
      for (let k = 0; k <= 60; k++) {
        const u = k / 60;
        pts.push([mix(cx - 118, W + 40, u), mix(702, 170 + s * 46, u ** 0.7) + sin(u * 13 - t * (3 + s * 0.4) + s) * 26 * u * (1 - u * 0.5)]);
      }
      line(x, ["#ffe9b8", "#ffd27d", "#f3b05a"][s % 3], 2.6, pts);
    }
  });

  isis(g);
  him(g);
  her(g);

  // sea in front, and the waves they rode
  const ride = 1 - on(1) * 0.55;
  const crest = 868;
  for (let i = 0; i < 6; i++) {
    const a = ((i * 330 + t * 26) % (W + 660)) - 330;
    put(x, a, crest + 12 + sin(t * 1.1 + i * 2) * 10 + (1 - ride) * 70, 0.74 + rnd(i) * 0.3, () => {
      blob(x, "#2f7f93", HORSE);
      at(x, 0.95, () => blob(x, "#dff3ea", HORSE.map(([u, v]) => [u * 0.94 + 3, v * 0.95 - 3])));
      at(x, 0.9, () => blob(x, "#4d9fa8", HORSE.map(([u, v]) => [u * 0.8 + 6, v * 0.82 + 8])));
      for (let k = 0; k < 7; k++) line(x, "#f6fff5", 6 - k * 0.4, [[-20 - k * 14, -128 + k * 22], [-52 - k * 15, -140 + k * 24 + sin(t * 3 + k) * 8], [-86 - k * 13, -112 + k * 24 + sin(t * 3 + k + 1) * 10]]);
      dot(x, "#1d4c5e", 18, -84, 4);
    });
  }
  for (const [y, c, sp] of [[886, "#2f7f93", 1], [926, "#1f5f7c", 1.5], [966, "#173f62", 2.1]] as const) {
    x.beginPath();
    x.moveTo(0, H);
    for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, y + sin(a / 90 + t * sp) * 9 + sin(a / 37 - t * sp * 0.7) * 4);
    x.lineTo(W + 20, H);
    x.fillStyle = c;
    x.fill();
    at(x, 0.55, () => {
      const p: number[][] = [];
      for (let a = 0; a <= W + 20; a += 20) p.push([a, y + sin(a / 90 + t * sp) * 9 + sin(a / 37 - t * sp * 0.7) * 4]);
      line(x, "#ffe2c4", 3, p);
    });
  }
  grain(x, W);
}

/** The goddess on her arm opens her wings in the sky behind both of them. */
function isis({ x, cx, t, on }: G) {
  const k0 = on(4);
  at(x, k0 * 0.92, () => {
    for (const f of [-1, 1])
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 13; k++) {
          const a = 0.1 - k * 0.1;
          const l = (400 - r * 104 - k * 6) * (0.35 + 0.65 * k0) + sin(t * 1.2 + k * 0.4) * 5;
          line(x, [["#ffd98c", "#e0a245"], ["#e4633f", "#b8402f"], ["#3f8f97", "#2b6a7c"]][r][k % 2], 25 - r * 4, [[cx + 124 + f * 30, 590], [cx + 124 + f * (30 + cos(a) * l), 590 + sin(a) * l]], false);
        }
    glow(x, cx + 124, 470, 120, "#ffe9a8", 0.9);
    dot(x, "#f3b93c", cx + 124, 470, 40);
  });
}

function him({ x, cx, t, on, font }: G) {
  const strum = sin(t * 5.2) * (6 + on(5) * 8);
  put(x, cx - 128, 806, 1.12, () => {
    at(x, 0.3, () => dot(x, "#4a1c30", 0, 4, 128, 13));
    blob(x, "#27304f", [[-112, 6], [-104, -30], [-50, -58], [0, -52], [52, -60], [106, -30], [112, 6], [40, 0], [-40, 0]]);
    line(x, "#36426a", 4, [[-90, -22], [-30, -14], [44, -30]]);
    blob(x, "#e9e2d3", [[-44, -40], [-46, -100], [-54, -150], [-26, -166], [28, -166], [54, -150], [46, -100], [44, -40]]);
    line(x, "#a86a48", 22, [[-46, -146], [-76, -104], [-40, -74 + strum * 0.3]]);
    x.fillStyle = "#a86a48";
    x.fillRect(-13, -190, 26, 32);
    // guitar
    line(x, "#4c2413", 13, [[18, -84], [146, -146]], false);
    line(x, "#6d3a1e", 22, [[146, -146], [168, -157]], false);
    put(x, -8, -72, 1, () => {
      dot(x, "#7c3a19", -18, 6, 45, 42);
      dot(x, "#7c3a19", 32, -16, 34, 31);
      dot(x, "#c8803e", -18, 6, 39, 36);
      dot(x, "#c8803e", 32, -16, 28, 25);
      dot(x, "#4c2413", 14, -8, 13);
    });
    for (let s = 0; s < 5; s++) {
      const v = (sin(t * 34 + s * 2) * (1.2 + on(5) * 2.4)) / (1 + s * 0.2);
      line(x, "#fff0cc", 1.2, [[-34, -62 + s * 3.2], [46, -100 + s * 2.6 + v], [152, -152 + s * 2]]);
    }
    line(x, "#a86a48", 20, [[48, -146], [96, -112], [104, -126]]);
    dot(x, "#a86a48", 104, -130, 11);
    dot(x, "#b2734f", -28, -66 + strum, 12, 10);
    // head, looking at her
    dot(x, "#a86a48", 2, -212, 25, 30);
    blob(x, "#1c1420", [[-30, -206], [-32, -236], [-8, -252], [22, -246], [30, -226], [14, -230], [-8, -228], [-16, -206]]);
    at(x, 0.9, () => blob(x, "#1c1420", [[-20, -200], [-6, -186], [10, -182], [24, -194], [18, -180], [4, -176], [-14, -180]]));
    at(x, on(3), () => {
      glow(x, 52, -146, 60, "#ffd98c", 0.7);
      x.font = `21px ${font}`;
      x.textAlign = "center";
      x.fillStyle = "#2a1220";
      x.save();
      x.translate(54, -136);
      x.rotate(0.5);
      x.fillText("١٩٦٨", 0, 0);
      x.restore();
    });
  });
}

function her({ x, cx, t, on, font }: G) {
  const shine = on(5);
  const skin = shine > 0.5 ? "#c98a4b" : "#b97a50";
  put(x, cx + 124, 806, 1.08, () => {
    glow(x, 0, -140, 250 + sin(t * 1.4) * 14, "#ffcf73", shine * 0.85);
    at(x, 0.3, () => dot(x, "#4a1c30", 0, 6, 132, 13));
    const long = on(1);
    // her hair, once she lets it down
    if (long > 0) blob(x, "#5b3320", [[-30, -236], [-42, -200], [-48, -200 + 92 * long], [-30, -190 + 104 * long], [0, -190 + 80 * long], [34, -190 + 104 * long], [50, -200 + 92 * long], [42, -200], [30, -236]]);
    blob(x, "#7d7f8c", [[-118, 8], [-104, -34], [-54, -66], [0, -72], [54, -64], [100, -36], [130, 8], [60, 2], [-50, 2]]);
    for (let i = 0; i < 6; i++) line(x, i % 2 ? "#9a9ca8" : "#646673", 3, [[-26 + i * 11, -62], [-60 + i * 25, -30], [-88 + i * 36, 0]]);
    line(x, skin, 17, [[46, -142], [72, -100], [58, -62]]);
    blob(x, "#8e2338", [[-34, -56], [-36, -104], [-44, -146], [-20, -160], [22, -160], [44, -146], [36, -104], [34, -56]]);
    const reach = on(3);
    line(x, skin, 16, [[-44, -142], [mix(-70, -96, reach), mix(-100, -128, reach)], [mix(-52, -174, reach), mix(-66, -150, reach) + sin(t * 1.6) * 3 * reach]]);
    x.fillStyle = skin;
    x.fillRect(-10, -186, 20, 30);
    dot(x, skin, -2, -206, 23, 28);
    blob(x, "#5b3320", [[-28, -204], [-30, -232], [-4, -246], [24, -238], [30, -204], [18, -216], [4, -228], [-14, -224]]);
    if (long < 0.6) at(x, 1 - long * 1.7, () => dot(x, "#5b3320", 6, -248, 17, 14));
    for (const f of [-23, 20]) {
      dot(x, "#ffdc86", f, -192, 3.6);
      if (sin(t * 2.4 + f) > 0.6) dot(x, "#fffbe0", f + 1, -194, 2);
    }
    dot(x, "#3a1a16", 5, -172, 2.6);
    at(x, on(4), () => {
      x.font = `20px ${font}`;
      x.textAlign = "center";
      x.fillStyle = "#2a1220";
      x.save();
      x.translate(66, -112);
      x.rotate(1.05);
      x.fillText("إيزيس", 0, 6);
      x.restore();
    });
    at(x, shine, () => {
      for (let i = 0; i < 26; i++) {
        const u = (t * 0.16 + rnd(i)) % 1;
        const a = rnd(i + 4) * TAU;
        const r = 60 + u * 190;
        at(x, 1 - u, () => dot(x, "#ffe6a6", cos(a) * r, -130 + sin(a) * r * 0.9, 1.5 + rnd(i + 6) * 3));
      }
    });
  });
}
