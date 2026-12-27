import { at, blob, cos, dot, glow, grain, hill, line, mix, person, put, rnd, sin, sky, stars, TAU, type G, type X } from "./kit";

/* Ayn. One closed ring over a road at night, and everything in his day arrives under it for one person only. */
const DARK = "#060b10";
const cactus = (x: X) => {
  line(x, "#1f4a3e", 32, [[0, 0], [0, -170]], false);
  line(x, "#1f4a3e", 22, [[0, -66], [-50, -70], [-52, -128]]);
  line(x, "#1f4a3e", 20, [[0, -92], [46, -96], [48, -146]]);
  for (let i = 0; i < 12; i++) line(x, "#5f9a80", 2, [[-7 + (i % 3) * 7, -14 - i * 13], [-5 + (i % 3) * 7, -22 - i * 13]], false);
};
const camel = (x: X, t: number) => {
  const c = "#7a5636";
  for (const [a, k] of [[-46, 0], [-30, 1], [34, 1], [50, 0]]) line(x, k ? "#5e4028" : c, 10, [[a, -62], [a + sin(t + k * 2) * 2, -30], [a - 2, 0]]);
  blob(x, c, [[-66, -64], [-56, -104], [-26, -112], [0, -152], [26, -112], [56, -104], [66, -70], [30, -52], [-36, -52]]);
  line(x, c, 19, [[56, -88], [92, -86], [96, -146]]);
  blob(x, c, [[84, -152], [98, -166], [122, -160], [134, -146], [116, -138], [92, -138]]);
  dot(x, "#1a0f08", 106, -154, 3);
  line(x, c, 4, [[-62, -92], [-78, -70], [-76, -52]]);
};
const car = (x: X) => {
  blob(x, "#8d2b2b", [[-128, -22], [-126, -52], [-84, -60], [-56, -94], [34, -96], [74, -60], [126, -50], [130, -22]]);
  blob(x, "#17252e", [[-66, -60], [-46, -86], [-10, -88], [-10, -60]]);
  blob(x, "#17252e", [[0, -60], [0, -88], [30, -88], [58, -60]]);
  for (const a of [-76, 78]) {
    dot(x, "#05080b", a, -18, 23);
    dot(x, "#59646b", a, -18, 9);
  }
  dot(x, "#fff2c0", 124, -42, 7);
};
const tea = (x: X, t: number) => {
  // tea "on wood"
  line(x, "#6a4527", 17, [[-104, 0], [104, 0]], false);
  for (const a of [-80, 80]) line(x, "#4a2e19", 11, [[a, 6], [a * 1.12, 96]], false);
  dot(x, "#d8d2c4", 0, -10, 40, 7);
  blob(x, "#b8461c", [[-20, -58], [20, -58], [14, -34], [19, -10], [-19, -10], [-14, -34]]);
  at(x, 0.7, () => line(x, "#ffe9d0", 2.5, [[-22, -80], [-15, -36], [-19, -10], [19, -10], [15, -36], [22, -80], [-22, -80]], false));
  for (let i = 0; i < 3; i++) at(x, 0.4, () => line(x, "#dfe8e4", 4, [[-10 + i * 10, -82], [-16 + i * 10 + sin(t * 1.5 + i) * 9, -108], [-6 + i * 10 + sin(t * 1.5 + i + 1) * 12, -140]]));
};
const cat = (x: X, t: number) => {
  for (const [a, k] of [[-26, 0], [-18, 2], [22, 2], [30, 0]]) line(x, "#a9b8b0", 6, [[a, -24], [a + sin(t * 4 + k) * 7, 0]], false);
  blob(x, "#a9b8b0", [[-38, -22], [-36, -46], [0, -46], [36, -48], [42, -24], [0, -18]]);
  dot(x, "#a9b8b0", 46, -54, 14, 13);
  for (const a of [38, 50]) blob(x, "#a9b8b0", [[a - 5, -60], [a, -76], [a + 7, -60]]);
  line(x, "#a9b8b0", 6, [[-36, -42], [-58, -60], [-52 + sin(t * 2) * 8, -88]]);
  dot(x, "#1a2420", 51, -56, 2.4);
};

export default function alone(g: G) {
  const { x, W, cx, t, on } = g;
  sky(x, W, ["#050a14", "#0d1b2c", "#1d3643", "#48605a"], 0, 760);
  stars(g, 170, 600, "#dfeef0", 0.85);
  /** A part of the story that comes at step a and leaves at step b. */
  const span = (a: number, b = 99) => on(a) * (1 - on(b));

  // the ring
  const crack = on(10);
  const [ry, r] = [360, 262];
  glow(x, cx, ry, 430, "#8fc1b8", 0.28 + 0.05 * sin(t * 0.8));
  x.strokeStyle = "#cfe6dc";
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * TAU + t * 0.03;
    const near = Math.abs(((((a + 0.95) % TAU) + TAU) % TAU) - 0);
    if (crack > 0 && near < 0.16 * crack) continue;
    x.globalAlpha = 0.55 + 0.45 * sin(i * 0.4 + t * 0.6);
    x.lineWidth = 8 + 4 * sin(i * 1.3);
    x.beginPath();
    x.arc(cx, ry, r + sin(i * 2.1) * 2.5, a, a + 0.06);
    x.stroke();
  }
  x.globalAlpha = 1;
  if (crack > 0) glow(x, cx + cos(-0.95) * r, ry + sin(-0.95) * r, 120, "#ffd98a", crack);

  // two boys in one school, never close
  at(x, span(1, 3), () => {
    for (let i = 0; i < 7; i++) {
      const loud = i === 4;
      put(x, cx - 190 + i * 62, 590 - (loud ? 8 : 0), loud ? 1.62 : 1.4, () => {
        person(x, loud ? "#e08a3c" : i === 0 ? "#9fd0c4" : "#22394a", loud ? sin(t * 3) * 0.6 : 0);
        if (loud) line(x, "#e08a3c", 6, [[-8, -74], [-22, -94], [-26, -112 + sin(t * 4) * 5]]);
      });
    }
    at(x, on(2), () => {
      for (let k = 0; k < 6; k++) at(x, 0.7, () => line(x, "#ffc37a", 3, [[cx + 58 + cos(k) * 46, 420 + sin(k * 2) * 20], [cx + 58 + cos(k) * 84, 392 + sin(k * 2) * 34]], false));
    });
  });
  // roads that part, then the same city again
  at(x, span(3, 5), () => {
    const meet = on(4);
    for (const f of [-1, 1]) {
      const p = Array.from({ length: 30 }, (_, i) => {
        const u = i / 29;
        return [cx + f * (sin(u * Math.PI * (0.5 + meet * 0.5)) * 200), 600 - u * 440];
      });
      line(x, f < 0 ? "#9fd0c4" : "#e08a3c", 7, p);
      const e = p[Math.floor((t * 5) % 30)];
      glow(x, e[0], e[1], 44, "#fff0cf", 1);
      dot(x, "#fff6e0", e[0], e[1], 8);
    }
    at(x, meet, () => glow(x, cx, 160, 110, "#ffd98a", 1));
  });
  // his message
  at(x, span(5, 6), () => {
    put(x, cx, 380, 1, () => {
      glow(x, 0, 0, 260, "#a7e0d2", 0.6);
      blob(x, DARK, [[-74, -140], [74, -140], [74, 140], [-74, 140]], 0, 0, 1.12);
      blob(x, "#bfe6da", [[-64, -126], [64, -126], [64, 118], [-64, 118]], 0, 0, 1.08);
      blob(x, "#2f6d65", [[-52, -70], [40, -70], [40, -26], [-30, -26], [-54, -14]]);
      for (let i = 0; i < 3; i++) dot(x, "#2f6d65", -20 + i * 22, 30 + Math.max(0, sin(t * 4 - i * 0.8)) * -9, 7);
    }, sin(t * 0.7) * 0.03);
  });

  hill(x, W, "#22383c", 704, 24, 240, 120);
  hill(x, W, "#16272c", 770, 18, 300, 500);
  // road
  x.fillStyle = "#0c151b";
  x.fillRect(0, 836, W, 84);
  for (let i = 0; i < W / 130 + 1; i++) {
    x.fillStyle = "#8d9a86";
    x.fillRect(i * 130 - ((t * 60 * on(7)) % 130), 874, 62, 5);
  }
  for (let i = 0; i < 26; i++) at(x, 0.2, () => dot(x, "#cfe0d0", (rnd(i) * W + t * 12) % W, 720 + rnd(i + 6) * 240, 46, 3));
  at(x, on(6), () => {
    put(x, cx - 282, 770, 1.15, () => cactus(x));
    put(x, cx + 292, 772, 1.12, () => camel(x, t), 0, -1);
  });
  at(x, on(9), () => {
    // a house that stays empty with him in it
    x.fillStyle = "#0b1318";
    x.fillRect(cx - 96, 586, 192, 176);
    x.beginPath();
    x.moveTo(cx - 114, 590);
    x.lineTo(cx, 520);
    x.lineTo(cx + 114, 590);
    x.fill();
    x.fillStyle = "#16232a";
    x.fillRect(cx - 70, 626, 46, 50);
    x.fillStyle = "#ffcf7a";
    x.fillRect(cx + 24, 626, 46, 50);
    put(x, cx + 47, 676, 0.44, () => person(x, "#0b1318"));
    glow(x, cx + 47, 650, 120, "#ffcf7a", 0.7);
    x.fillStyle = "#0b1318";
    x.fillRect(cx + 24, 676, 46, 10);
  });
  at(x, on(7), () => {
    const a = cx - 70 + sin(t * 0.5) * 24;
    const beam = x.createLinearGradient(a + 126, 0, a + 660, 0);
    beam.addColorStop(0, "rgba(255,236,180,.3)");
    beam.addColorStop(1, "rgba(255,236,180,0)");
    x.fillStyle = beam;
    x.beginPath();
    x.moveTo(a + 126, 842);
    x.lineTo(a + 660, 780);
    x.lineTo(a + 660, 930);
    x.fill();
    put(x, a, 886 + sin(t * 16) * 1.2, 1.06, () => car(x));
    at(x, 1 - on(9), () => put(x, cx - 6, 646, 1.05, () => tea(x, t)));
  });
  at(x, on(8), () => {
    const u = (t * 0.03) % 1;
    put(x, mix(cx + 60, cx + 470, u), 984, 1.25, () => cat(x, t));
  });
  // the pictures he posts
  at(x, on(10), () => {
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.05 + i / 6) % 1;
      at(x, sin(u * Math.PI), () => put(x, cx - 210 + i * 84 + sin(u * 6 + i) * 24, 160 + u * 420, 1, () => {
        x.fillStyle = "#e9e6da";
        x.fillRect(-34, -40, 68, 82);
        x.fillStyle = ["#24505a", "#7a5636", "#8d2b2b"][i % 3];
        x.fillRect(-28, -34, 56, 54);
        put(x, 0, 18, i % 3 === 1 ? 0.26 : 0.4, () => (i % 3 === 0 ? cactus(x) : i % 3 === 1 ? camel(x, 0) : person(x, DARK)));
      }, sin(u * 5 + i) * 0.35));
    }
  });
  grain(x, W, 0.1);
}
