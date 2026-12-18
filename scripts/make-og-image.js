// Draws the link-preview image (what LinkedIn, WhatsApp, X and others show when the site is shared)
// and saves it as src/app/opengraph-image.png, 1200 × 630.
//
// Usage: node scripts/make-og-image.js
// Needs Playwright (a dev dependency) and network access to Google Fonts.
// Re-run it whenever the name, tagline or mark changes.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
// The SVG has its own square background; drop it so the mark sits on the sky.
const mark = fs.readFileSync(path.join(root, "public/brand/mark-night.svg"), "utf8").replace(/<rect[^>]*\/>/, "");

// Fixed, seeded star field so the image is the same on every run.
let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const stars = Array.from({ length: 140 }, () => {
  const x = rnd() * 1200, y = rnd() * 630, big = rnd() > 0.93;
  const fill = rnd() > 0.92 ? "#4f86e0" : rnd() > 0.55 ? "#f4efe2" : "#5c5f8f";
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 1.8 : 0.5 + rnd() * 0.8}" fill="${fill}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
}).join("");

const html = `<!doctype html><html><head>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600&family=Inter:wght@400;500&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden;
    background: radial-gradient(120% 95% at 72% 45%, #13162e 0%, #0c0e20 78%); color: #f4efe2;
    font-family: Inter, system-ui, sans-serif; position: relative; }
  .sky { position: absolute; inset: 0; }
  .copy { position: absolute; left: 84px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; width: 600px; }
  .where { font-size: 22px; color: #a3a5c6; letter-spacing: .01em; }
  h1 { font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 104px; line-height: 1; letter-spacing: -0.02em; margin-top: 22px; }
  .tag { margin-top: 30px; font-size: 34px; font-weight: 500; color: #6f9bea; }
  .rule { margin-top: 40px; width: 72px; height: 2px; background: #2a2f57; }
  .mark { position: absolute; right: 40px; top: 50%; width: 500px; height: 500px; transform: translateY(-50%); }
  .mark svg { width: 100%; height: 100%; display: block; }
  .glow { position: absolute; right: 90px; top: 50%; width: 420px; height: 420px; transform: translateY(-50%);
    background: radial-gradient(circle, rgba(79,134,224,.16), transparent 65%); }
</style></head><body>
  <svg class="sky" viewBox="0 0 1200 630">${stars}</svg>
  <div class="glow"></div>
  <div class="mark">${mark}</div>
  <div class="copy">
    <div class="where">Alexandria · raised in KSA</div>
    <h1>Hozaifa<br>Moustafa</h1>
    <div class="tag">Data, from pipeline to production.</div>
    <div class="rule"></div>
  </div>
</body></html>`;

(async () => {
  // PW_CHANNEL=chrome uses installed Google Chrome; PW_EXECUTABLE=/path/to/chromium uses a specific browser
  // (cloud sessions: PW_EXECUTABLE=/opt/pw-browsers/chromium).
  const browser = await chromium.launch(
    process.env.PW_EXECUTABLE
      ? { executablePath: process.env.PW_EXECUTABLE }
      : process.env.PW_CHANNEL
        ? { channel: process.env.PW_CHANNEL }
        : {},
  );
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, "src/app/opengraph-image.png");
  await page.screenshot({ path: out });
  await browser.close();
  console.log("wrote", path.relative(root, out), `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
})();
