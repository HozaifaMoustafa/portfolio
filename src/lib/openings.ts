import { drawCab } from "@/lib/draw-cab";

/*
 * Opening a project: its own pieces fill the screen, then clear away from the new page.
 * paint(canvas, width, height, p, from) draws one moment. p runs 0 to 1 while the screen fills and 1 to 2 while it clears;
 * at p = 1 the whole screen must be covered. `from` is where the visitor clicked.
 */

type Paint = (c: CanvasRenderingContext2D, w: number, h: number, p: number, from: { x: number; y: number }) => void;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const noise = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Everything drawn inside is cut out of the canvas, so the page shows through. */
function cut(c: CanvasRenderingContext2D, draw: () => void) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  draw();
  c.restore();
}
const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.moveTo(x + r, y);
  c.arc(x, y, r, 0, Math.PI * 2);
};

/** Cabs lay the road, lane by lane, and the next cabs take it away. */
const taxi: Paint = (c, w, h, p) => {
  const lanes = Math.max(6, Math.round(h / 120));
  const lane = h / lanes;
  const size = lane / 26;
  const run = w + 80 * size;
  for (let i = 0; i < lanes; i++) {
    const dir = i % 2 ? -1 : 1;
    const late = noise(i, 4) * 0.3;
    const front = ease(clamp((p - late) / 0.7)) * run - 40 * size;
    const back = ease(clamp((p - 1 - late) / 0.7)) * run - 40 * size;
    c.save();
    if (dir < 0) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    const y = i * lane;
    c.fillStyle = "#1b1b19";
    c.fillRect(back, y - 0.5, front - back, lane + 1);
    c.strokeStyle = "rgba(247,181,0,.6)";
    c.lineWidth = 3;
    c.setLineDash([26, 26]);
    c.beginPath();
    c.moveTo(Math.max(0, back), y);
    c.lineTo(Math.max(0, front), y);
    c.stroke();
    c.setLineDash([]);
    for (const x of [front, back]) {
      if (x < -39 * size || x > w + 39 * size) continue;
      c.save();
      c.translate(x, y + lane / 2);
      c.scale(size, size);
      drawCab(c, 0, 0, 1, 1, 0.8);
      c.restore();
    }
    c.restore();
  }
};

/** Every review swells from where you clicked until the dots are one sheet of blue. */
const samsung: Paint = (c, w, h, p, from) => {
  const step = Math.max(38, w / 30);
  const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
  const dots: { x: number; y: number; d: number; bad: boolean }[] = [];
  for (let y = step / 2, i = 0; y < h + step; y += step)
    for (let x = step / 2; x < w + step; x += step, i++) dots.push({ x, y, d: Math.hypot(x - from.x, y - from.y) / far, bad: noise(i, 9) < 0.17 });
  const grow = (d: number, q: number) => ease(clamp((q - d * 0.5) / 0.5));
  c.fillStyle = "#034ea2";
  c.beginPath();
  for (const o of dots) disc(c, o.x, o.y, grow(o.d, p) * step * 0.76);
  c.fill();
  for (const bad of [false, true]) {
    c.fillStyle = bad ? "#ff9900" : "#cfe1f8";
    c.beginPath();
    for (const o of dots) if (o.bad === bad) disc(c, o.x, o.y - ease(clamp(p / 2)) * step * 0.6, grow(o.d, p) * step * 0.17);
    c.fill();
  }
  if (p > 1)
    cut(c, () => {
      c.beginPath();
      for (const o of dots) disc(c, o.x, o.y, grow(o.d, p - 1) * step * 0.76);
      c.fill();
    });
};

/** A TV switching off to a line, and on again with the next page. */
const stc: Paint = (c, w, h, p) => {
  const close = ease(clamp(p / 0.9));
  c.fillStyle = "#4f008c";
  c.fillRect(0, 0, w, (h / 2) * close + 1);
  c.fillRect(0, h - (h / 2) * close - 1, w, (h / 2) * close + 1);
  // The two squares of the logo's t ride on the shutters.
  const s = Math.min(w, h) * 0.13;
  c.fillStyle = "#ff375e";
  c.fillRect(w * 0.72, (h / 2) * close - s, s, s);
  c.fillStyle = "rgba(255,255,255,.18)";
  c.fillRect(w * 0.72 - s, h - (h / 2) * close, s, s);
  const open = ease(clamp((p - 1.05) / 0.95));
  const gap = (h / 2) * open;
  if (open > 0) cut(c, () => c.fillRect(0, h / 2 - gap, w, gap * 2));
  const glow = clamp((p - 0.75) / 0.2) * clamp((2 - p) / 0.35);
  if (glow) {
    const wide = ease(clamp((p - 0.75) / 0.3)) * w;
    c.fillStyle = `rgba(255,255,255,${glow})`;
    c.fillRect((w - wide) / 2, h / 2 - gap - 2, wide, 4);
    if (gap > 2) c.fillRect(0, h / 2 + gap - 2, w, 4);
  }
};

/** Edits land like drops; their rings spread until the page is paper. */
const wiki: Paint = (c, w, h, p, from) => {
  const reach = Math.hypot(w, h);
  const drops = Array.from({ length: 22 }, (_, i) =>
    i ? { x: noise(i, 1) * w, y: noise(i, 2) * h, late: 0.08 + noise(i, 3) * 0.42, r: reach * 0.36, bot: noise(i, 5) < 0.35 } : { ...from, late: 0, r: reach, bot: false },
  );
  const size = (d: (typeof drops)[number], q: number) => ease(clamp((q - d.late) / (1 - d.late))) * d.r;
  c.fillStyle = "#f8f9fa";
  c.beginPath();
  for (const d of drops) disc(c, d.x, d.y, size(d, p));
  c.fill();
  c.lineWidth = 3;
  for (const d of drops) {
    const r = size(d, p);
    if (!r) continue;
    c.strokeStyle = c.fillStyle = d.bot ? "#8a9097" : "#3366cc";
    c.globalAlpha = clamp(1.15 - r / d.r);
    for (const k of [1, 0.72, 0.44]) {
      c.beginPath();
      c.arc(d.x, d.y, r * k, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(d.x, d.y, Math.min(r, 5 + noise(d.x) * 8), 0, Math.PI * 2);
    c.fill();
  }
  if (p > 1)
    cut(c, () => {
      c.beginPath();
      for (const d of drops) disc(c, d.x, d.y, size(d, p - 1));
      c.fill();
    });
};

/** The leaves of the logo float up, and a mint tide rises with them. */
const upheal: Paint = (c, w, h, p) => {
  const swell = h * 0.16;
  const level = (q: number) => h + swell * 1.2 - ease(clamp(q)) * (h + swell * 2.4);
  const top = level(p);
  const bottom = level(p - 1);
  const edge = (y: number) => {
    c.moveTo(0, y + swell * 0.5);
    c.bezierCurveTo(w * 0.3, y + swell * 1.1, w * 0.65, y + swell * 0.7, w, y - swell);
  };
  c.fillStyle = "#d3ebe9";
  c.beginPath();
  edge(top);
  c.lineTo(w, h + swell * 3);
  c.lineTo(0, h + swell * 3);
  c.fill();
  if (p > 1)
    cut(c, () => {
      c.beginPath();
      edge(bottom);
      c.lineTo(w, h + swell * 3);
      c.lineTo(0, h + swell * 3);
      c.fill();
    });
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? top : bottom;
    const x = noise(i, 1) * w + Math.sin(p * 4 + i) * 26;
    const y = side + (noise(i, 2) - 0.45) * h * 0.55 - p * 40;
    const r = 12 + noise(i, 3) * Math.min(w, h) * 0.045;
    c.save();
    c.translate(x, y);
    c.rotate(noise(i, 4) * 6 + p * (noise(i, 6) - 0.5) * 3);
    c.fillStyle = ["#1c8286", "#2c9499", "#7cc7c4", "#a9d9d5"][i % 4];
    c.beginPath();
    // The logo's leaf: a circle with one square corner. Every fifth one is a dot.
    if (i % 5) c.roundRect(-r, -r, r * 2, r * 2, [0, r, r, r]);
    else disc(c, 0, 0, r * 0.5);
    c.fill();
    c.restore();
  }
};

/** A clock hand sweeps the screen once to cover it and once to clear it. */
const paytrack: Paint = (c, w, h, p) => {
  const x = w / 2;
  const y = h / 2;
  const R = Math.hypot(w, h);
  const top = -Math.PI / 2;
  const slice = (q: number) => {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, R, top, top + ease(clamp(q)) * Math.PI * 2);
    c.fill();
  };
  c.fillStyle = "#0f3d33";
  slice(p);
  if (p > 1) cut(c, () => slice(p - 1));
  const angle = top + ease(clamp(p > 1 ? p - 1 : p)) * Math.PI * 2;
  const ring = Math.min(w, h) * 0.34;
  const shown = clamp(p * 5) * clamp((2 - p) * 5);
  c.globalAlpha = shown;
  c.fillStyle = "#f2c14e";
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.arc(x + Math.cos((i / 12) * Math.PI * 2) * ring, y + Math.sin((i / 12) * Math.PI * 2) * ring, i % 3 ? 7 : 15, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "#f2c14e";
  c.lineWidth = 9;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.cos(angle) * ring * 0.86, y + Math.sin(angle) * ring * 0.86);
  c.stroke();
  c.globalAlpha = 1;
};

/** A broadcast: waves leave the point you clicked and carry the page with them. */
const media: Paint = (c, w, h, p, from) => {
  const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
  const front = (q: number) => ease(clamp(q)) * far * 1.02;
  c.fillStyle = "#2b2140";
  c.beginPath();
  c.arc(from.x, from.y, front(p), 0, Math.PI * 2);
  c.fill();
  if (p > 1)
    cut(c, () => {
      c.beginPath();
      c.arc(from.x, from.y, front(p - 1), 0, Math.PI * 2);
      c.fill();
    });
  c.strokeStyle = "#e58fb1";
  for (const edge of [front(p), p > 1 ? front(p - 1) : 0])
    for (let k = 0; k < 4; k++) {
      const r = edge - k * 46;
      if (r < 4 || edge >= far * 1.02) continue;
      c.globalAlpha = 0.9 - k * 0.22;
      c.lineWidth = 10 - k * 2;
      c.beginPath();
      c.arc(from.x, from.y, r, 0, Math.PI * 2);
      c.stroke();
    }
  c.globalAlpha = 1;
};

/** A greenhouse is glazed pane by pane; then its door opens, and the detector walks into the next page. */
const eden: Paint = (c, w, h, p) => {
  const columns = Math.max(5, Math.round(w / 150));
  const pane = w / columns;
  const rows = Math.ceil(h / pane);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      // From the ground up, with the odd pane a little late.
      const late = ((rows - 1 - y) / rows) * 0.45 + noise(y * columns + x, 7) * 0.2;
      const q = ease(clamp((p - late) / 0.35));
      if (!q) continue;
      c.fillStyle = "#123524";
      c.fillRect(x * pane - 0.5, (y + 1 - q) * pane - 0.5, pane + 1, pane * q + 1);
      c.strokeStyle = `rgba(223,240,216,${0.55 * q})`;
      c.lineWidth = 3;
      c.strokeRect(x * pane, (y + 1 - q) * pane, pane, pane * q);
    }
  const open = ease(clamp((p - 1.05) / 0.95));
  const wide = Math.min(w, h) * 0.16 + open * Math.hypot(w, h) * 0.62;
  const tall = Math.min(w, h) * 0.24 + open * h * 1.5;
  const ground = h * 0.72 + open * h * 0.5;
  const door = () => {
    c.beginPath();
    c.moveTo(w / 2 - wide, ground);
    c.lineTo(w / 2 - wide, ground - tall);
    c.arc(w / 2, ground - tall, wide, Math.PI, 0);
    c.lineTo(w / 2 + wide, ground);
    c.closePath();
  };
  const seen = clamp((p - 0.72) / 0.25);
  if (seen) {
    c.globalAlpha = seen;
    c.fillStyle = "#dff0d8";
    door();
    c.fill();
    c.globalAlpha = 1;
  }
  if (open > 0)
    cut(c, () => {
      c.globalAlpha = clamp(open * 4);
      door();
      c.fill();
    });
  const dot = Math.min(w, h) * 0.085 * seen * (1 - clamp((p - 1.55) / 0.35));
  if (dot > 0.5) {
    c.fillStyle = "#ff9d5c";
    c.beginPath();
    disc(c, w / 2, h * 0.72 - dot * 1.15, dot);
    c.fill();
  }
};

/** The week fills up, one bar a row in the app's lane colours; then every bar is done and leaves. */
const personal: Paint = (c, w, h, p) => {
  const colours = ["#bcd6ff", "#dfcbff", "#b6e8c6", "#ffe88f", "#ffcdb8", "#b2e5ea", "#ffc9dc", "#d3dfae"];
  const rows = Math.max(7, Math.round(h / 96));
  const row = h / rows;
  const r = row / 2;
  for (let i = 0; i < rows; i++) {
    const late = noise(i, 5) * 0.38;
    const front = ease(clamp((p - late) / 0.62)) * (w + r * 2.4) - r * 1.2;
    const back = ease(clamp((p - 1 - late) / 0.62)) * (w + r * 2.4) - r * 1.2;
    if (front - back < 1) continue;
    const y = i * row;
    // The teal behind keeps the round ends from showing the old page once a bar has crossed.
    c.fillStyle = "#0c5c63";
    if (p >= late + 0.6 && p <= 1 + late) c.fillRect(0, y - 0.5, w, row + 1);
    c.fillStyle = colours[i % colours.length];
    c.beginPath();
    c.roundRect(back - (p <= 1 ? w : 0), y - 0.5, front - back + (p <= 1 ? w : 0), row + 1, r);
    c.fill();
  }
  // The dot of the logo: the one thing you are deciding on.
  const dot = Math.min(w, h) * 0.07 * ease(clamp((p - 0.6) / 0.3)) * (1 - ease(clamp((p - 1.15) / 0.4)));
  if (dot > 0.5) {
    c.fillStyle = "#f5bd12";
    c.beginPath();
    disc(c, w / 2, h / 2, dot);
    c.fill();
  }
};

export const OPENINGS: Record<string, Paint> = {
  "personal-os": personal,
  "eden-iss": eden,
  "nyc-taxi-weather": taxi,
  "samsung-reviews": samsung,
  "stc-tv": stc,
  "live-wiki-edits": wiki,
  "upheal-rag": upheal,
  paytrack,
  "media-monitoring": media,
};
