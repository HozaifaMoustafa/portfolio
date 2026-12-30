// The icon on a phone's home screen: the bold mark (brand rule for small sizes) with a larger feather, under a faint glow of night sky.
// The glow ends before the edge in the manifest's background colour, so on Android's opening screen no tile is seen.
//
// Writes public/app/ (Android and desktop), src/app/apple-icon.png (iPhone, which rounds the corners itself) and the email signature's mark.
// Usage: PW_EXECUTABLE=/opt/pw-browsers/chromium node scripts/make-app-icons.js   (needs Playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const paths = (file) => [...fs.readFileSync(path.join(root, "public/brand", file), "utf8").matchAll(/<path[^>]*? ?d="([^"]*)"/g)].map((m) => m[1]);
const [feather, , stems] = paths("mark-night-transparent.svg");
const crossbar = paths("mark-small-night.svg")[2];
const line = `stroke="#f4efe2" stroke-linecap="round" fill="none"`;
const stars = [[201, 180], [209, 458], [401, 168], [409, 446]];
const mark = `
  <path transform="translate(305 313) scale(1.16) translate(-305 -313)" d="${feather}" fill="#4f86e0" fill-opacity=".95"/>
  <path d="${crossbar}" ${line} stroke-width="38"/><path d="${stems}" ${line} stroke-width="52"/>
  ${stars.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="50" fill="#f4efe2"/>`).join("")}`;

/** `size` is how large the mark sits on the tile, `corner` the tile's rounding (0 when the phone cuts the shape). */
const icon = (size, corner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%" style="display:block">
  <defs><radialGradient id="sky" cx=".5" cy=".47" r=".42"><stop offset="0" stop-color="#2b3270"/><stop offset="1" stop-color="#13162e"/></radialGradient></defs>
  <rect width="600" height="600" rx="${corner}" fill="url(#sky)"/>
  <g transform="translate(300 300) scale(${size}) translate(-300 -313)">${mark}</g></svg>`;

// The email signature uses the thin mark (Hozaifa's pick), a little closer than on the brand's own tile.
const thin = fs.readFileSync(path.join(root, "public/brand/mark-night-transparent.svg"), "utf8").replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "");
const signature = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%" style="display:block">
  <rect width="600" height="600" fill="#13162e"/><g transform="translate(300 300) scale(1.14) translate(-300 -313)">${thin}</g></svg>`;

const FILES = [
  // Android cuts these two to the phone's own shape: everything that matters stays inside the middle 80%.
  ["public/app/bold-maskable-192.png", 192, icon(0.94, 0)],
  ["public/app/bold-maskable-512.png", 512, icon(0.94, 0)],
  ["public/app/bold-192.png", 192, icon(1.08, 150)],
  ["public/app/bold-512.png", 512, icon(1.08, 150)],
  ["src/app/apple-icon.png", 180, icon(1.08, 0)],
  ["public/brand/signature.png", 228, signature],
];

(async () => {
  fs.mkdirSync(path.join(root, "public/app"), { recursive: true });
  const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {});
  for (const [file, size, svg] of FILES) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0">${svg}`);
    await page.screenshot({ path: path.join(root, file), omitBackground: true });
    await page.close();
    console.log("wrote", file);
  }
  await browser.close();
})();
