// The map on the Eden ISS page: a globe that holds all five greenhouses, and a closer look at the four in Europe.
// Writes src/content/eden-map.json, and src/content/globe.json for the globe that turns. Coastlines: Natural Earth (public domain) through world-atlas.
//
// Usage: in an empty folder run `npm i world-atlas@2 topojson-client d3-geo`, then
//        NODE_PATH=<that folder>/node_modules node scripts/make-eden-map.js
const fs = require("fs");
const path = require("path");
const { feature, mesh } = require("topojson-client");
const d3 = require("d3-geo");

const load = (file) => JSON.parse(fs.readFileSync(require.resolve(`world-atlas/${file}`), "utf8"));
const n = (v) => +v.toFixed(1);
const tidy = (d) => (d ?? "").replace(/-?\d+\.\d+/g, (v) => String(n(+v)));

// EDEN ISS stood beside Neumayer Station III. The source doesn't name the Spanish growers, so those three are the middle of their area.
const PLACES = { eden: [-8.27, -70.67], bleiswijk: [4.53, 52.03], alava: [-2.67, 42.85], navarra: [-1.65, 42.67], cartagena: [-0.98, 37.61] };
const IDS = Object.keys(PLACES);

// ---------- globe, seen from the east so the long way south bends ----------
const SIZE = 600;
const R = 250;
const turn = [-34, 13];
const globe = d3.geoOrthographic().scale(R).translate([SIZE / 2 + 18, SIZE / 2]).rotate(turn).precision(0.4);
const draw = d3.geoPath(globe);
const land = load("land-110m.json");

/** A flight path: the great circle, lifted off the ground in the middle. */
function flight(a, b) {
  const line = d3.geoInterpolate(a, b);
  const lift = Math.min(0.34, d3.geoDistance(a, b) * 0.17);
  const [cx, cy] = globe.translate();
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    // Turn the point as the globe is turned, then read x and y straight off the sphere.
    const [lon, lat] = d3.geoRotation(turn)(line(t)).map((v) => (v * Math.PI) / 180);
    const r = R * (1 + lift * Math.sin(Math.PI * t));
    return `${i ? "L" : "M"}${n(cx + r * Math.cos(lat) * Math.sin(lon))} ${n(cy - r * Math.sin(lat))}`;
  }).join("");
}

// ---------- Europe ----------
const W = 440;
const H = 600;
const frame = { type: "MultiPoint", coordinates: [[-9.6, 36], [9, 36], [-9.6, 53.6], [9, 53.6]] };
const near = d3.geoMercator().fitExtent([[8, 8], [W - 8, H - 8]], frame).clipExtent([[0, 0], [W, H]]);
const drawNear = d3.geoPath(near);
const world = load("countries-50m.json");

const at = (projection, id) => projection(PLACES[id]).map(n);
const bend = ([x1, y1], [x2, y2]) => {
  const k = 0.22;
  return `M${x1} ${y1}Q${n((x1 + x2) / 2 + (y2 - y1) * k)} ${n((y1 + y2) / 2 - (x2 - x1) * k)} ${x2} ${y2}`;
};

const out = {
  globe: {
    disc: globe.translate().concat(R),
    land: tidy(draw(feature(land, land.objects.land))),
    grid: tidy(draw(d3.geoGraticule().step([15, 15])())),
    at: Object.fromEntries(IDS.map((id) => [id, at(globe, id)])),
    flights: Object.fromEntries(IDS.map((to) => [to, Object.fromEntries(IDS.filter((f) => f !== to && (f === "eden" || to === "eden")).map((f) => [f, flight(PLACES[f], PLACES[to])]))])),
  },
  europe: {
    size: [W, H],
    land: tidy(drawNear(feature(world, world.objects.land))),
    borders: tidy(drawNear(mesh(world, world.objects.countries, (a, b) => a !== b))),
    at: Object.fromEntries(IDS.filter((id) => id !== "eden").map((id) => [id, at(near, id)])),
    flights: Object.fromEntries(
      IDS.map((to) => [
        to,
        Object.fromEntries(
          IDS.filter((f) => f !== to).map((f) => {
            const south = [n(W * 0.36), H + 30];
            return [f, bend(f === "eden" ? south : at(near, f), to === "eden" ? south : at(near, to))];
          }),
        ),
      ]),
    ),
  },
  nearestKm: Object.fromEntries(IDS.map((to) => [to, Math.round(Math.min(...IDS.filter((f) => f !== to).map((f) => d3.geoDistance(PLACES[f], PLACES[to]) * 6371)))])),
};
const file = path.join(__dirname, "../src/content/eden-map.json");
fs.writeFileSync(file, JSON.stringify(out) + "\n");
// The turning globe (src/lib/globe.ts) draws the land itself, so it gets longitudes and latitudes, in tenths of a degree.
// Every ring runs counter-clockwise, and after its first point only the steps to the next point are kept.
const shapes = feature(land, land.objects.land);
const rings = (shapes.features ?? [shapes])
  .flatMap(({ geometry: g }) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates))
  .flat()
  .map((ring) => {
    const area = ring.reduce((sum, [x, y], i) => sum + (i ? ring[i - 1][0] * y - x * ring[i - 1][1] : 0), 0);
    const points = (area < 0 ? [...ring].reverse() : ring).map((p) => p.map((v) => Math.round(v * 10)));
    return points.flatMap(([x, y], i) => (i ? [x - points[i - 1][0], y - points[i - 1][1]] : [x, y]));
  });
const world110 = path.join(__dirname, "../src/content/globe.json");
fs.writeFileSync(world110, JSON.stringify({ places: PLACES, rings }) + "\n");
console.log(fs.statSync(file).size, "bytes", out.nearestKm, out.globe.at, out.europe.at);
