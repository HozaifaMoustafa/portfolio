// Screenshots of the hero intro, scroll and phone layout.
// Usage: start the site on port 3100 (npm run build && npx next start -p 3100), then
//   node scripts/screenshot-hero.js ./shots [url]
const { chromium, devices } = require("playwright");
const fs = require("fs");

(async () => {
  const out = process.argv[2] || "./shots";
  const url = process.argv[3] || "http://localhost:3100";
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const errors = [];

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  for (const [wait, name] of [[700, "h1"], [1500, "h2"], [3000, "h3"]]) {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${name}.png` }); // ~0.7 s, ~2.2 s, ~5.2 s into the intro
  }
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/h4.png` });
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/h5.png` });

  const phone = await browser.newPage({ ...devices["iPhone 13"] });
  await phone.goto(url);
  await phone.waitForTimeout(5000);
  await phone.screenshot({ path: `${out}/m1.png` });

  console.log("saved to", out, "| errors:", errors.length ? errors : "none");
  await browser.close();
})();
