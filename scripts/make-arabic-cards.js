/*
 * The share cards of the Arabic pages (LinkedIn, WhatsApp). Satori, which draws the English ones, can't join Arabic
 * letters, so a browser draws these. Run the site on port 3100 first: node scripts/make-arabic-cards.js
 */
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const mark = fs.readFileSync(path.join(__dirname, "../public/brand/mark-night-transparent.svg")).toString("base64");
const CARDS = [
  { page: "lab/resume-check", title: "ما أول شيء تصلحه في سيرتك؟", text: "افتح ملف PDF أو Word. يُقرأ على جهازك ولا يُرسل إلى أي مكان." },
  { page: "lab/clean-file", title: "ملف فوضوي يدخل، وملف نظيف يخرج", text: "Excel أو CSV. ترى كل تغيير، والملف يبقى على جهازك." },
  { page: "lab/dashboard-check", title: "ما أول شيء تصلحه في لوحتك؟", text: "افتح ملف Power BI أو أجب عن 15 سؤالًا قبل التسليم." },
  { page: "testimonial", title: "كيف كانت تجربتك معي؟", text: "جملتان أو ثلاث تكفي، بالعربية أو بالإنجليزية. نحو دقيقتين." },
  { page: "showcase/submit", title: "أضف مشروعك إلى معرض الطلاب", text: "لوحتكم وأسماء الفريق وسيركم الذاتية في صفحة واحدة تشاركونها." },
];
(async () => {
  const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const c of CARDS) {
    await page.goto(`http://localhost:3100/ar/${c.page}`);
    await page.evaluate(({ c, mark }) => {
      const box = document.querySelector(".arabic");
      box.innerHTML = `<div style="position:fixed;inset:0;z-index:999;background:#13162e;color:#f4efe2;padding:76px 84px;display:flex;flex-direction:column;justify-content:space-between">
        <img src="data:image/svg+xml;base64,${mark}" style="width:104px;height:104px" alt="">
        <div><p style="font-size:74px;font-weight:600;line-height:1.35;margin:0;text-wrap:balance">${c.title}</p>
        <p style="font-size:34px;line-height:1.6;color:#a3a5c6;margin:22px 0 0">${c.text}</p></div>
        <p style="font-size:28px;color:#6f9bea;margin:0" dir="ltr">Hozaifa Moustafa</p></div>`;
      document.body.append(box);
    }, { c, mark });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(__dirname, "../src/app/ar", c.page, "opengraph-image.png") });
  }
  await browser.close();
})();
