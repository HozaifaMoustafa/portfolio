// Screenshots of the pipeline-to-production section.
// Usage: start the site on port 3100, then
//   node scripts/screenshot-pipeline.js ./shots [url]
// Set PW_CHANNEL=chrome to use the installed Google Chrome instead of a Playwright browser.
// Writes p0–p4.png (desktop, through the pinned scroll), pr.png (reduced motion)
// and pm1–pm2.png (iPhone 13).
const { chromium, devices } = require("playwright");
const fs = require("fs");

const sectionTop = (page) =>
  page.evaluate(() => {
    const el = document.getElementById("pipeline");
    const box = (el.closest(".pin-spacer") || el).getBoundingClientRect();
    return box.top + window.scrollY;
  });

(async () => {
  const out = process.argv[2] || "./shots";
  const url = process.argv[3] || "http://localhost:3100";
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const errors = [];
  const watch = (page) => {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  };

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page);
  await page.goto(url);
  await page.waitForTimeout(2500);
  const top = await sectionTop(page);
  const vh = 900;
  // The pin lasts 250 % of the viewport; sample before, during and after.
  for (const [k, name] of [[-0.4, "p0"], [0.05, "p1"], [0.9, "p2"], [1.7, "p3"], [2.6, "p4"]]) {
    await page.evaluate((y) => window.scrollTo(0, y), top + k * vh);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${name}.png` });
  }
  await page.close();

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  watch(reduced);
  await reduced.goto(url);
  await reduced.waitForTimeout(1500);
  await reduced.evaluate((y) => window.scrollTo(0, y), await sectionTop(reduced));
  await reduced.waitForTimeout(800);
  await reduced.screenshot({ path: `${out}/pr.png` });
  await reduced.close();

  const phone = await browser.newPage({ ...devices["iPhone 13"] });
  watch(phone);
  await phone.goto(url);
  await phone.waitForTimeout(2500);
  const ptop = await sectionTop(phone);
  for (const [dy, name] of [[0, "pm1"], [500, "pm2"]]) {
    await phone.evaluate((y) => window.scrollTo(0, y), ptop + dy);
    await phone.waitForTimeout(1500);
    await phone.screenshot({ path: `${out}/${name}.png` });
  }

  console.log("saved to", out, "| errors:", errors.length ? errors : "none");
  await browser.close();
})();
