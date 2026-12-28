// The icon on a phone's home screen: the full mark on a circle of night, from brand/mark geometry (public/brand/mark-night-transparent.svg).
// The circle has the same colour as the manifest's background, so on the opening screen only the mark is seen.
//
// Usage: PW_EXECUTABLE=/opt/pw-browsers/chromium node scripts/make-app-icons.js   (needs Playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "../public");
const mark = fs
  .readFileSync(path.join(root, "brand/mark-night-transparent.svg"), "utf8")
  .replace(/^<svg[^>]*>|<\/svg>$/g, "")
  // The dust stars around the mark are specks at this size.
  .replace(/<circle[^>]*fill="#5c5f8f"\/>/g, "");
// The mark's middle is at (290, 316) on its 600 grid; this centres it and fills the circle.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><circle cx="300" cy="300" r="300" fill="#13162e"/><g transform="translate(300 300) scale(1.1) translate(-290 -316)">${mark}</g></svg>`;

(async () => {
  fs.writeFileSync(path.join(root, "app/icon.svg"), svg);
  const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {});
  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0">${svg.replace("<svg", `<svg style="display:block" width="${size}" height="${size}"`)}`);
    await page.screenshot({ path: path.join(root, `app/icon-${size}.png`), omitBackground: true });
  }
  await browser.close();
})();
