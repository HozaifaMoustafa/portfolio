import gallery from "@/content/gallery.json";
import hours from "@/content/taxi-hours.json";
import { drawCab } from "@/lib/draw-cab";
import { drawLand, flight, HOME, PLACES, spot } from "@/lib/globe";

/*
 * The gallery's scenes: a small version of each project's own motion. Every scene is a picture of one moment,
 * paint(canvas, width, height, seconds), so it can play, stop anywhere, or show only its last frame.
 */

export type SceneKind = "upheal" | "taxi" | "samsung" | "stc" | "wiki" | "eden";
type Paint = (c: CanvasRenderingContext2D, w: number, h: number, t: number, font: string) => void;
type Scene = { seconds: number; caption: string; describe: string; paint: Paint };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** A steady "random" number for item i, so a scene looks the same every time. */
const noise = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const DAY = Object.values(hours.months).reduce((a, b) => (a.month > b.month ? a : b)).weekday;
const taxi: Paint = (c, w, h, t, font) => {
  const clock = mix(4, 19, clamp(t / 10));
  const at = Math.min(22, Math.max(0, Math.floor(clock - 0.5)));
  const rides = mix(DAY[at], DAY[at + 1], clamp(clock - 0.5 - at));
  const lanes = Math.max(5, Math.round((h - 20) / 44));
  const laneH = h / lanes;
  c.fillStyle = "#1b1b19";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(255,251,233,.2)";
  c.lineWidth = 2;
  c.setLineDash([14, 16]);
  c.beginPath();
  for (let l = 1; l < lanes; l++) {
    c.moveTo(0, l * laneH);
    c.lineTo(w, l * laneH);
  }
  c.stroke();
  c.setLineDash([]);
  const slots = Math.max(4, Math.floor(w / 62));
  const all = slots * lanes;
  // Here the road is a share of the day's busiest hour, not a count: the dashboard has the exact one.
  const on = (rides / Math.max(...DAY)) * all * 0.8;
  const loop = w + 60;
  for (let i = 0; i < all; i++) {
    const rank = (i * 37) % all;
    const alpha = clamp(on - rank);
    if (!alpha) continue;
    const lane = i % lanes;
    const dir = lane < lanes / 2 ? -1 : 1;
    const x = (((Math.floor(i / lanes) + noise(i) * 0.35) * (loop / slots) + dir * (42 + noise(lane, 3) * 28) * t) % loop + loop) % loop;
    drawCab(c, x - 30, (lane + 0.5) * laneH, dir, alpha, clamp(6.5 - clock) + clamp(clock - 18));
  }
  c.fillStyle = "#fffbe9";
  c.beginPath();
  c.roundRect(16, 16, 96, 42, 9);
  c.fill();
  c.fillStyle = "#161204";
  c.font = `700 24px ${font}`;
  c.textBaseline = "middle";
  c.textAlign = "center";
  const quarter = Math.floor(clock * 4) / 4;
  c.fillText(`${String(Math.floor(quarter)).padStart(2, "0")}:${String((quarter % 1) * 60).padStart(2, "0")}`, 64, 38);
};

const REVIEWS = 2626;
const UNHAPPY = 452;
const samsung: Paint = (c, w, h, t) => {
  const rows = Math.max(20, Math.round(Math.sqrt((REVIEWS * h) / w) * 0.95));
  const wide = Math.ceil((REVIEWS - UNHAPPY) / rows);
  const columns = wide + 3 + Math.ceil(UNHAPPY / rows);
  const r = Math.min(w / columns, h / rows) * 0.36;
  for (const bad of [false, true]) {
    c.fillStyle = bad ? "#ff9900" : "#cfe1f8";
    c.beginPath();
    for (let i = bad ? 0 : UNHAPPY; i < (bad ? UNHAPPY : REVIEWS); i++) {
      const place = bad ? i : i - UNHAPPY;
      // 1,259 shares no factor with 2,626, so every review starts in its own spot, well mixed.
      const slot = (i * 1259) % REVIEWS;
      const p = ease(clamp((t - 0.6 - noise(i) * 1.4) / 1.8));
      const x = mix(((slot % columns) + 0.5) / columns, ((bad ? wide + 3 : 0) + Math.floor(place / rows) + 0.5) / columns, p) * w;
      const y = mix((Math.floor(slot / columns) + 0.5) / Math.ceil(REVIEWS / columns), 1 - ((place % rows) + 0.5) / rows, p) * h;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 7);
    }
    c.fill();
  }
};

type Row = (typeof gallery.stc)[number]["top"][number];
const TITLES = [...new Map(gallery.stc.flatMap((m) => m.top.map((r) => [r[0], r] as const))).values()];
const monthName = (m: string) => new Date(`${m}-15T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const stc: Paint = (c, w, h, t, font) => {
  const last = gallery.stc.length - 1;
  const at = clamp(t / 11.7) * last;
  const from = Math.min(last - 1, Math.floor(at));
  const p = ease(clamp((at - from - 0.45) / 0.55));
  const a = gallery.stc[from];
  const b = gallery.stc[from + 1];
  const head = Math.min(64, h * 0.17);
  const rowH = (h - head) / 5;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillStyle = "#ffffff";
  c.font = `700 ${Math.round(Math.min(34, w / 13))}px ${font}`;
  c.fillText(monthName((p < 0.5 ? a : b).month), 0, head * 0.42);
  c.font = `500 ${Math.round(Math.min(17, w / 22))}px ${font}`;
  const place = (rows: (string | number)[][], name: Row[0]) => {
    const k = rows.findIndex((r) => r[0] === name);
    return k < 0 ? { y: 5, v: 0, on: 0 } : { y: k, v: Number(rows[k][1]) / Number(rows[0][1]), on: 1 };
  };
  for (const [name, , cartoon] of TITLES) {
    const s = place(a.top, name);
    const e = place(b.top, name);
    const on = mix(s.on, e.on, p);
    if (on < 0.02) continue;
    const y = head + mix(s.y, e.y, p) * rowH;
    c.globalAlpha = on;
    c.fillStyle = cartoon ? "#ff375e" : "#a98bc9";
    c.beginPath();
    c.roundRect(0, y + rowH * 0.5, Math.max(4, mix(s.v, e.v, p) * w), rowH * 0.32, [0, 5, 5, 0]);
    c.fill();
    c.fillStyle = "#ffffff";
    c.fillText(String(name), 0, y + rowH * 0.25, w);
  }
  c.globalAlpha = 1;
};

const wiki: Paint = (c, w, h, t) => {
  const now = Math.min(60, t * 5);
  const laneH = h / 11;
  c.strokeStyle = "#d4d8dd";
  c.lineWidth = 1;
  c.beginPath();
  for (let l = 0; l < 11; l++) {
    c.moveTo(0, (l + 0.5) * laneH);
    c.lineTo(w, (l + 0.5) * laneH);
  }
  c.stroke();
  const edge = w - 20;
  for (const [s, lane, r, bot] of gallery.wiki) {
    const age = now - s;
    if (age < 0) break;
    const x = edge - (age / 60) * edge;
    const y = (lane + 0.5) * laneH;
    c.fillStyle = c.strokeStyle = bot ? "#8a9097" : "#3366cc";
    c.globalAlpha = 0.85;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    if (age < 4) {
      c.globalAlpha = 0.7 * (1 - age / 4);
      c.beginPath();
      c.arc(x, y, r + age * 3, 0, 7);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
};

/** GAD-7 has 7 questions and PHQ-9 has 9: 16 answers become 90 days. */
const upheal: Paint = (c, w, h, t) => {
  const columns = w > h * 1.1 ? 10 : 9;
  const rows = 90 / columns;
  const answers = 16;
  const left = Math.min(70, w * 0.16);
  const gridW = w - left * 1.7;
  const cell = Math.min(gridW / columns, h / rows);
  const x0 = left * 1.7 + (gridW - cell * columns) / 2;
  const y0 = (h - cell * rows) / 2;
  const answerY = (i: number) => y0 + ((i + 0.5) / answers) * cell * rows;
  for (let d = 0; d < 90; d++) {
    const p = ease(clamp((t - 1 - (d / 90) * 4.2) / 0.8));
    const x = x0 + ((d % columns) + 0.5) * cell;
    const y = y0 + (Math.floor(d / columns) + 0.5) * cell;
    const s = cell * 0.76;
    c.strokeStyle = "rgba(34,66,82,.25)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(x - s / 2, y - s / 2, s, s, 4);
    c.stroke();
    if (!p) continue;
    // Each day starts as a small star at one of the answers and lands as a full square.
    const size = mix(6, s, p);
    c.fillStyle = "#1c8286";
    c.globalAlpha = mix(0.6, 1, p);
    c.beginPath();
    c.roundRect(mix(left / 2, x, p) - size / 2, mix(answerY(d % answers), y, p) - size / 2, size, size, mix(3, 4, p));
    c.fill();
    c.globalAlpha = 1;
  }
  c.fillStyle = "#224252";
  for (let i = 0; i < answers; i++) {
    const p = clamp((t - i * 0.05) / 0.3);
    c.globalAlpha = p;
    c.beginPath();
    c.arc(left / 2, answerY(i), Math.min(6, cell * 0.2), 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
};

const [GX, GY, GR] = [318, 300, 250];
const onGlobe = ({ x, y }: { x: number; y: number }): [number, number] => [GX + GR * x, GY - GR * y];
const SPIN = 1.9;
const WAYS = (["bleiswijk", "alava", "navarra", "cartagena"] as const).map((id) => flight(PLACES[id], PLACES.eden, HOME).map(onGlobe));
const LANDING = onGlobe(spot(PLACES.eden, HOME));
let landAtHome: Path2D | undefined;
/** The Earth turns once, then the detector leaves the four greenhouses in Europe and lands in the one it has never seen. */
const eden: Paint = (c, w, h, t, font) => {
  const k = Math.min(w / (GR * 2 + 40), h / (GR * 2 + 40));
  c.save();
  c.translate(w / 2 - GX * k, h / 2 - GY * k);
  c.scale(k, k);
  c.fillStyle = "#0a1f15";
  c.beginPath();
  c.arc(GX, GY, GR, 0, 7);
  c.fill();
  const left = 1 - ease(clamp(t / SPIN));
  let land = left ? undefined : landAtHome;
  if (!land) {
    land = new Path2D();
    drawLand([HOME[0] + 360 * left, HOME[1]], GX, GY, GR, land);
    if (!left) landAtHome = land;
  }
  c.fillStyle = "#2f6b4b";
  c.fill(land, "evenodd");
  // Nothing is marked until the Earth stands still.
  const shown = clamp((t - SPIN + 0.1) / 0.3);
  const dot = (x: number, y: number, size: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, size, 0, 7);
    c.fill();
  };
  let landed = 0;
  c.globalAlpha = shown;
  WAYS.forEach((way, i) => {
    const p = ease(clamp((t - SPIN - 0.3 - i * 0.55) / 3));
    const at = p * (way.length - 1);
    c.fillStyle = "rgba(255,157,92,.95)";
    for (let j = 1; j < at; j++) {
      c.beginPath();
      c.arc(way[j][0], way[j][1], 2.2, 0, 7);
      c.fill();
    }
    dot(way[0][0], way[0][1], 7, "#f4faf1");
    const a = Math.min(way.length - 2, Math.floor(at));
    if (p > 0 && p < 1) dot(mix(way[a][0], way[a + 1][0], at - a), mix(way[a][1], way[a + 1][1], at - a), 10, "#ff9d5c");
    if (p === 1) landed++;
  });
  const [x, y] = LANDING;
  dot(x, y, 11, landed ? "#ff9d5c" : "#f4faf1");
  c.strokeStyle = "#ff9d5c";
  c.lineWidth = 4;
  c.globalAlpha = clamp((t - SPIN - 3.2) / 0.4);
  c.beginPath();
  c.arc(x, y, 24, 0, 7);
  c.stroke();
  c.globalAlpha = shown;
  c.fillStyle = "#f4faf1";
  c.font = `600 ${Math.round(Math.max(19, 14 / k))}px ${font}`;
  c.textBaseline = "alphabetic";
  c.textAlign = "right";
  c.fillText("Europe", WAYS[0][0][0] - 26, WAYS[0][0][1] - 14);
  c.fillText("Antarctica", x - 26, y + 44);
  c.restore();
};

export const SCENES: Record<SceneKind, Scene> = {
  eden: { seconds: 7.2, caption: "Learned on four greenhouses, tested on the fifth", describe: "A globe turns once. Four dots leave greenhouses in Europe and land at one in Antarctica.", paint: eden },
  upheal: { seconds: 6.2, caption: "16 answers in, a plan of 90 days out", describe: "Sixteen dots, one for each answer, turn into ninety squares, one for each day of the plan.", paint: upheal },
  taxi: { seconds: 10, caption: "A weekday from 4 in the morning to 7 in the evening", describe: "Yellow cabs fill a road as the clock moves from early morning to evening.", paint: taxi },
  samsung: { seconds: 4, caption: "2,626 reviews, one dot each. Orange is an unhappy buyer", describe: "Mixed dots sort into a large light block and a small orange one.", paint: samsung },
  stc: { seconds: 11.7, caption: "The five most-watched titles. Coral is animation", describe: "Bars for the five most-watched titles change places over fourteen months, and more of them become animation.", paint: stc },
  wiki: { seconds: 12, caption: "A recorded minute, five times faster. Grey is a bot", describe: "Dots, one for each edit, appear on the right on the line of their language and move left.", paint: wiki },
};
