import world from "@/content/globe.json";

/*
 * A globe that can be turned, drawn without a 3D library: each point of the coastline is turned and read straight off
 * the sphere. Used by the Eden ISS map and its scene on the home page. Data: scripts/make-eden-map.js.
 */

/** Longitude and latitude, in degrees. */
export type Point = [number, number];
/** On a globe of radius 1: x to the right, y up. `z` below zero is the far side. */
type Seen = { x: number; y: number; z: number };
type Pen = Pick<Path2D, "moveTo" | "lineTo" | "closePath">;
type PlaceId = keyof typeof world.places;

export const PLACES = world.places as Record<PlaceId, Point>;
/** What the globe faces when it stands still: Europe and Antarctica are both in sight. Same as `turn` in the script. */
export const HOME: Point = [34, -13];

const RAD = Math.PI / 180;
/** Every point as x, y, z on the globe, so turning it takes no sines. */
const ball = ([lon, lat]: Point) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const RINGS = world.rings.map((steps) => {
  let [lon, lat] = [0, 0];
  const out: number[][] = [];
  for (let i = 0; i < steps.length; i += 2) out.push(ball([(lon += steps[i]) / 10, (lat += steps[i + 1]) / 10]));
  return out;
});

function turner([lon, lat]: Point) {
  const [cl, sl, cp, sp] = [Math.cos(lon * RAD), Math.sin(lon * RAD), Math.cos(lat * RAD), Math.sin(lat * RAD)];
  return ([a, b, c]: number[]): Seen => {
    const front = a * cl + b * sl;
    return { x: b * cl - a * sl, y: c * cp - front * sp, z: front * cp + c * sp };
  };
}

export const spot = (at: Point, facing: Point) => turner(facing)(ball(at));

/** A flight: the great circle between two places, lifted off the ground in the middle. */
export function flight(from: Point, to: Point, facing: Point): (Seen & { hidden: boolean })[] {
  const [a, b] = [ball(from), ball(to)];
  const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const lift = Math.min(0.34, angle * 0.17);
  const see = turner(facing);
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const up = (1 + lift * Math.sin(Math.PI * t)) / Math.sin(angle);
    const [p, q] = [Math.sin((1 - t) * angle) * up, Math.sin(t * angle) * up];
    const s = see([0, 1, 2].map((k) => a[k] * p + b[k] * q));
    return { ...s, hidden: s.z < 0 && Math.hypot(s.x, s.y) < 1 };
  });
}

const STEP = 0.12;
/**
 * Draws the land facing us. Fill it with the "evenodd" rule.
 * Points on the far side are moved out to the rim, so a coast that leaves our sight follows the rim until it returns.
 */
export function drawLand(facing: Point, cx: number, cy: number, r: number, pen: Pen) {
  const see = turner(facing);
  for (const ring of RINGS) {
    const points = ring.map(see);
    if (points.every((p) => p.z < 0)) continue;
    let around = 0;
    let before: number | undefined;
    let wasFar = false;
    points.forEach((p, i) => {
      const angle = Math.atan2(p.y, p.x);
      const far = p.z < 0;
      let move = angle - (before ?? angle);
      move -= Math.round(move / (2 * Math.PI)) * 2 * Math.PI;
      // Along the rim, not straight across the globe.
      if (far && wasFar) for (let s = STEP; s < Math.abs(move); s += STEP) pen.lineTo(cx + r * Math.cos(before! + Math.sign(move) * s), cy - r * Math.sin(before! + Math.sign(move) * s));
      const [x, y] = far ? [Math.cos(angle), Math.sin(angle)] : [p.x, p.y];
      pen[i ? "lineTo" : "moveTo"](cx + r * x, cy - r * y);
      around += move;
      before = angle;
      wasFar = far;
    });
    pen.closePath();
    // Land that covers the point exactly behind the globe comes out reversed. One more circle turns it right again.
    if (around < -Math.PI) {
      for (let a = 0; a < 2 * Math.PI; a += STEP) pen[a ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a));
      pen.closePath();
    }
  }
}

const LINES = [
  ...Array.from({ length: 24 }, (_, i) => Array.from({ length: 33 }, (_, k) => ball([i * 15, k * 5 - 80]))),
  ...Array.from({ length: 11 }, (_, i) => Array.from({ length: 73 }, (_, k) => ball([k * 5, i * 15 - 75]))),
];
/** Lines of longitude and latitude, 15 degrees apart. */
export function drawGrid(facing: Point, cx: number, cy: number, r: number, pen: Pen) {
  const see = turner(facing);
  for (const line of LINES) {
    let on = false;
    for (const p of line) {
      const { x, y, z } = see(p);
      if (z >= 0) pen[on ? "lineTo" : "moveTo"](cx + r * x, cy - r * y);
      on = z >= 0;
    }
  }
}

/** The same drawing as the text of an SVG path. */
export function asPath(draw: (pen: Pen) => void): string {
  let d = "";
  draw({
    moveTo: (x, y) => void (d += `M${x.toFixed(1)} ${y.toFixed(1)}`),
    lineTo: (x, y) => void (d += `L${x.toFixed(1)} ${y.toFixed(1)}`),
    closePath: () => void (d += "Z"),
  });
  return d;
}
