/*
 * Draws the twelve chess pieces as flat engravings, in the same hand as the map: public/halcyon/chess/<w|b><piece>.svg
 * Run: node scripts/draw-chess-men.js
 */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../public/halcyon/chess/");
// right half of each outline from the top down, on a 100 x 100 square with the axis at x = 50
const foot = "C{a} 74 {b} 77 {b} 80 L{c} 82 C{d} 84 {d} 87 {d} 91 L{d} 93";
const F = (a, b, c, d) => foot.replace(/\{a\}/g, a).replace(/\{b\}/g, b).replace(/\{c\}/g, c).replace(/\{d\}/g, d);
const HALF = {
  p: `M50 27 C58 27 63 33 63 40 C63 45 60 49 57 51 L62 53 L62 56 L56 57 C56 64 58 70 63 74 ${F(65, 68, 71, 74)} L50 93`,
  r: `M50 23 L55 23 L55 18 L62 18 L62 23 L66 23 L66 18 L72 18 L72 31 C72 34 68 36 64 37 L64 40 L61 41 C61 53 63 65 67 73 ${F(68, 71, 74, 78)} L50 93`,
  b: `M50 9 C53 9 55 11 55 13.500 C55 15 54 16 53 17 C61 22 66 29 66 36 C66 41 63 45 59 48 L64 50 L64 53 L58 54 L60 57 L57 58 C57 65 60 70 65 74 ${F(67, 70, 73, 77)} L50 93`,
  q: `M50 10 C53 10 54.500 12 54.500 14 C54.500 16 53.500 17 52.500 18 L56 27 L63 17 C61 14 63 11 66 11 C70 11 71 16 67.500 18 L68 30 L76 23 C76 19 81 18 82 22 C83 25 80 27 78 27 L68 47 L63 50 L67 52 L67 55 L60 56 C60 64 63 70 68 74 ${F(70, 73, 76, 80)} L50 93`,
  k: `M50 4 L53 4 L53 9 L58 9 L58 14.500 L53 14.500 L53 21 C57 21 58 24 58 27 C66 22 78 25 78 35 C78 42 71 46 67 50 L69 52 L69 55 L61 56 C61 64 64 70 69 74 ${F(70, 73, 76, 80)} L50 93`,
};
const clean = (d) => d.replace(/(\d)\.500/g, "$1.5");
const mirror = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+(100 - x).toFixed(2)} ${y}`);
const KNIGHT = "M40 17 L45 8 L52 16 C68 18 79 34 77 56 C76 64 73 69 72 74 C74 76 74 78 74 80 L76 82 C80 84 80 87 80 91 L80 93 L22 93 L22 91 C22 87 22 84 26 82 L28 80 C28 77 29 75 31 74 C31 64 40 58 47 51 C49 49 50 46 50 43 C45 48 39 49 34 50 C31 55 24 57 20 53 C16 50 17 46 20 42 C24 36 27 33 29 28 C31 23 35 19 40 17Z";
const LINES = {
  p: "M39 53.500H61 M37 74H63 M30 82H70", r: "M36.500 37H63.500 M39 41H61 M33 74H67 M27 82H73 M29 29H71",
  b: "M41 48.500H59 M41 54H59 M35 74H65 M28 82H72 M57 24L47 37", q: "M32 47H68 M37 50.500H63 M40 56H60 M32 74H68 M25 82H75",
  k: "M33 50H67 M39 56H61 M31 74H69 M25 82H75 M42 27C46 31 49 38 50 47C51 38 54 31 58 27 M30 36C31 42 36 45 40 47 M70 36C69 42 64 45 60 47",
  n: "M31 74H72 M27 82H75 M52 16C62 24 69 38 66 60 M58 21L64 20 M64 29L70 28 M68 38L74 38 M69 48L77 48 M69 58L76 58 M21 48L25 49 M36 27L40 25",
};
const HATCH = (() => { let d = ""; for (let i = -100; i < 100; i += 4) d += `M${i + 60} 0L${i + 25} 100`; return d; })();
const LOOK = { w: { fill: "#ffffff", line: "#14100f", shade: "#14100f", o: 0.3, rim: "#14100f" }, b: { fill: "#c4162c", line: "#ffe6d2", shade: "#4a0410", o: 0.75, rim: "#3a030c" } };
fs.mkdirSync(OUT, { recursive: true });
for (const [side, c] of Object.entries(LOOK)) for (const t of "prnbqk") {
  const right = t === "n" ? "" : clean(HALF[t]);
  const body = t === "n" ? `<path id="s" d="${KNIGHT}"/>` : `<g id="s"><path d="${right}Z"/><path d="${mirror(right)}Z"/><path d="M49.5 28H50.5V93H49.5Z"/></g>`;
  const rim = t === "n" ? KNIGHT : `${right}${mirror(right).replace(/^M/, "M")}`;
  const shade = t === "n" ? "M52 16C68 18 79 34 77 56C76 64 73 69 72 74C80 84 80 87 80 93H58C64 76 74 44 52 16Z" : "M56 0H100V100H60C58 80 54 50 56 0Z";
  fs.writeFileSync(`${OUT}${side}${t}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${body.replace('id="s"', 'id="s"')}<clipPath id="c"><use href="#s"/></clipPath><clipPath id="d"><path d="${shade}"/></clipPath></defs><path d="${rim}" fill="none" stroke="${c.rim}" stroke-width="${side === "w" ? 4.4 : 3.4}" stroke-linejoin="round"/>${side === "b" ? `<path d="${rim}" fill="none" stroke="#ff8f86" stroke-width="1" stroke-linejoin="round"/>` : ""}<use href="#s" fill="${c.fill}"/><g clip-path="url(#c)"><path clip-path="url(#d)" d="${HATCH}" stroke="${c.shade}" stroke-width="1.3" opacity="${c.o}"/></g><path d="${clean(LINES[t])}" fill="none" stroke="${c.line}" stroke-width="1.9" stroke-linecap="round"/></svg>`);
}
