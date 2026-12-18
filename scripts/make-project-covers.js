// Draws a 1600 × 1000 cover for each featured project and saves it to public/work/<slug>.png.
//
// Usage: PW_EXECUTABLE=/opt/pw-browsers/chromium node scripts/make-project-covers.js [slug]
// Needs Playwright and network access to Google Fonts.
//
// Rules: every cover shows something true about its project (its real pipeline, its real
// numbers, its real flow). No stock art, no fake UI, no personal details.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "public/work");

const C = {
  deep: "#0c0e20", night: "#13162e", raised: "#1a1e3d", line: "#2a2f57", star: "#f4efe2",
  muted: "#a3a5c6", dim: "#8285b3", dust: "#5c5f8f", feather: "#4f86e0", soft: "#6f9bea", dune: "#d9c7a0",
};

function sky(seedStart, n = 90) {
  let seed = seedStart;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: n }, () => {
    const x = rnd() * 1600, y = rnd() * 1000, big = rnd() > 0.95;
    const fill = rnd() > 0.93 ? C.feather : rnd() > 0.5 ? C.star : C.dust;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 2.2 : 0.6 + rnd()}" fill="${fill}" opacity="${(0.25 + rnd() * 0.45).toFixed(2)}"/>`;
  }).join("");
}

const page = (body, seed) => `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1600px; height: 1000px; overflow: hidden; position: relative; color: ${C.star};
    background: radial-gradient(110% 90% at 60% 40%, ${C.night} 0%, ${C.deep} 85%);
    font-family: Inter, system-ui, sans-serif; }
  .sky { position: absolute; inset: 0; }
  .serif { font-family: Fraunces, Georgia, serif; font-weight: 600; letter-spacing: -0.02em; }
  .mono { font-family: "JetBrains Mono", ui-monospace, monospace; }
  .eyebrow { position: absolute; left: 96px; top: 84px; font-size: 30px; color: ${C.muted}; font-weight: 500; }
</style></head><body>
<svg class="sky" viewBox="0 0 1600 1000">${sky(seed)}</svg>
${body}
</body></html>`;

// ---------- NYC taxi × weather: the real planned pipeline, with what's built lit up ----------
function taxi() {
  const stages = [
    { x: 230, label: "Trips +\nweather", sub: "TLC · Open-Meteo", done: true },
    { x: 515, label: "Data\nlake", sub: "GCS", done: false },
    { x: 800, label: "Ware-\nhouse", sub: "BigQuery", done: false },
    { x: 1085, label: "Star\nschema", sub: "dbt", done: false },
    { x: 1370, label: "Dash-\nboard", sub: "Looker Studio", done: false },
  ];
  const y = 520;
  const nodes = stages.map((s, i) => {
    const stroke = s.done ? C.feather : C.dust;
    const fill = s.done ? "rgba(79,134,224,.16)" : "transparent";
    const dash = s.done ? "" : `stroke-dasharray="10 10"`;
    const [l1, l2] = s.label.split("\n");
    const link = i < stages.length - 1
      ? `<line x1="${s.x + 108}" y1="${y}" x2="${stages[i + 1].x - 108}" y2="${y}" stroke="${s.done ? C.feather : C.line}" stroke-width="4" ${s.done ? "" : 'stroke-dasharray="4 12" stroke-linecap="round"'}/>` : "";
    return `${link}
      <rect x="${s.x - 102}" y="${y - 102}" width="204" height="204" rx="38" fill="${fill}" stroke="${stroke}" stroke-width="4" ${dash}/>
      <text x="${s.x}" y="${y - (l2 ? 14 : -10)}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="38" fill="${C.star}">${l1}</text>
      ${l2 ? `<text x="${s.x}" y="${y + 32}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="38" fill="${C.star}">${l2}</text>` : ""}
      <text x="${s.x}" y="${y + 168}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="26" fill="${s.done ? C.soft : C.dim}">${s.sub}</text>`;
  }).join("");
  return page(`
    <div class="eyebrow">Week 2 of 23 · built in public</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Rain, cabs<br>and fares.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      <path d="M230 ${y + 230} H1370" stroke="${C.line}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
      <text x="800" y="${y + 290}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="26" fill="${C.dim}">Airflow · monthly run</text>
      ${nodes}
      <g transform="translate(1180 220)">
        <circle r="10" fill="${C.feather}"/><text x="26" y="10" font-size="28" fill="${C.muted}" font-family="Inter">built</text>
        <circle cy="54" r="10" fill="none" stroke="${C.dust}" stroke-width="3" stroke-dasharray="4 4"/><text x="26" y="64" font-size="28" fill="${C.muted}" font-family="Inter">planned</text>
      </g>
    </svg>`, 11);
}

// ---------- STC TV: the real recorded numbers ----------
function stc() {
  const max = 65.4, w = 980;
  const bar = (y, label, value, users, hi) => `
    <text x="96" y="${y - 22}" font-family="Inter" font-size="34" font-weight="500" fill="${C.star}">${label}</text>
    <text x="1504" y="${y - 22}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="28" fill="${C.muted}">${users} viewers</text>
    <rect x="96" y="${y}" width="${w + 428}" height="86" rx="18" fill="${C.raised}"/>
    <rect x="96" y="${y}" width="${Math.max(60, (value / max) * (w + 428))}" height="86" rx="18" fill="${hi ? C.feather : C.dust}"/>
    ${value / max > 0.8
      ? `<text x="${96 + (value / max) * (w + 428) - 28}" y="${y + 60}" text-anchor="end" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="48" fill="${C.deep}">${value.toFixed(1)} h</text>`
      : `<text x="${96 + Math.max(60, (value / max) * (w + 428)) + 26}" y="${y + 60}" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="48" fill="${C.star}">${value.toFixed(1)} h</text>`}`;
  return page(`
    <div class="eyebrow">STC TV · internship case study</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Hours watched<br>per viewer</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${bar(520, "Movies", 9.1, "11,355", false)}
      ${bar(720, "Series", 65.4, "3,901", true)}
      <text x="96" y="930" font-family="Inter" font-size="27" fill="${C.dim}">1,048,575 sessions, Mar 2017 – Apr 2018 · from the saved 2024 notebook outputs</text>
    </svg>`, 23);
}

// ---------- personal-os: the real flow ----------
function personalOs() {
  const lanes = ["Courses", "Exams", "Projects", "Job pipeline"];
  const decisions = [["do", true], ["schedule", true], ["park", false], ["drop", false]];
  return page(`
    <div class="eyebrow">personal-os · runs in Claude Code</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">One inbox.<br>Fewer yeses.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      <!-- inbox -->
      <rect x="96" y="470" width="300" height="300" rx="44" fill="rgba(79,134,224,.14)" stroke="${C.feather}" stroke-width="4"/>
      <text x="246" y="610" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="48" fill="${C.star}">Inbox</text>
      <text x="246" y="660" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="24" fill="${C.soft}">/capture</text>
      <line x1="396" y1="620" x2="500" y2="620" stroke="${C.feather}" stroke-width="4"/>
      <!-- triage -->
      ${decisions.map(([d, keep], i) => {
        const y = 470 + i * 78;
        return `<rect x="500" y="${y}" width="250" height="62" rx="31" fill="${keep ? C.raised : "transparent"}" stroke="${keep ? C.soft : C.dust}" stroke-width="3" ${keep ? "" : 'stroke-dasharray="6 8"'}/>
          <text x="625" y="${y + 41}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="28" fill="${keep ? C.star : C.dim}">${d}</text>`;
      }).join("")}
      <text x="625" y="830" text-anchor="middle" font-family="Inter" font-size="26" fill="${C.dim}">/triage, 5 at a time</text>
      <path d="M750 540 C820 540 820 560 880 560" stroke="${C.soft}" stroke-width="3" fill="none"/>
      <path d="M750 580 C820 580 820 680 880 680" stroke="${C.soft}" stroke-width="3" fill="none"/>
      <!-- lanes -->
      ${lanes.map((l, i) => {
        const y = 470 + i * 78;
        return `<rect x="880" y="${y}" width="420" height="62" rx="14" fill="${C.raised}" stroke="${C.line}" stroke-width="2"/>
          <circle cx="912" cy="${y + 31}" r="8" fill="${C.feather}"/>
          <text x="940" y="${y + 41}" font-family="Inter" font-size="30" font-weight="500" fill="${C.star}">${l}</text>`;
      }).join("")}
      <text x="1090" y="830" text-anchor="middle" font-family="Inter" font-size="26" fill="${C.dim}">lanes, each with its own agent</text>
      <!-- cap -->
      <g transform="translate(1360 470)">
        <rect width="150" height="296" rx="24" fill="none" stroke="${C.dune}" stroke-width="3"/>
        <text x="75" y="130" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="88" fill="${C.dune}">5</text>
        <text x="75" y="186" text-anchor="middle" font-family="Inter" font-size="24" fill="${C.muted}">active</text>
        <text x="75" y="216" text-anchor="middle" font-family="Inter" font-size="24" fill="${C.muted}">at most</text>
      </g>
      <!-- weekly loop -->
      <path d="M1300 800 C1300 900 246 900 246 790" stroke="${C.line}" stroke-width="3" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/>
      <text x="773" y="925" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="26" fill="${C.dim}">weekly review</text>
    </svg>`, 37);
}

// ---------- Resume LaTeX: an illustrated page (no personal details) + the agent prompts ----------
// The star count is fixed at render time (109 on 2026-12-18); the card itself shows the live count.
function resume() {
  const lines = (x, y, widths) => widths.map((w, i) =>
    `<rect x="${x}" y="${y + i * 26}" width="${w}" height="10" rx="5" fill="#c9c4b6"/>`).join("");
  const section = (y, title) => `
    <text x="1004" y="${y}" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="24" fill="#2b2b2b" letter-spacing="2">${title}</text>
    <line x1="1004" y1="${y + 12}" x2="1420" y2="${y + 12}" stroke="#2b2b2b" stroke-width="1.5"/>`;
  return page(`
    <div class="eyebrow">Open source · MIT</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">A resume your<br>agent can build.</div>
    <div class="mono" style="position:absolute;left:96px;top:440px;display:flex;flex-direction:column;gap:22px">
      <div style="font-size:34px;padding:20px 30px;border:3px solid ${C.feather};border-radius:999px;background:rgba(79,134,224,.14);width:max-content">&gt; build my resume</div>
      <div style="font-size:34px;padding:20px 30px;border:3px solid ${C.line};border-radius:999px;width:max-content;color:${C.muted}">&gt; what am I missing?</div>
    </div>
    <div style="position:absolute;left:96px;top:790px;display:flex;gap:56px;align-items:baseline">
      <div><span class="serif" style="font-size:96px;color:${C.soft}">★ 109</span></div>
      <div style="font-size:34px;color:${C.muted}">stars · 12 forks</div>
    </div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      <g transform="rotate(-4 1210 520)">
        <rect x="960" y="120" width="500" height="800" rx="10" fill="${C.star}"/>
        <rect x="1110" y="168" width="200" height="22" rx="6" fill="#2b2b2b"/>
        ${lines(1060, 212, [300])}
        ${section(280, "SUMMARY")}${lines(1004, 310, [416, 380, 220])}
        ${section(410, "EDUCATION")}${lines(1004, 440, [260, 340])}
        ${section(520, "EXPERIENCE")}${lines(1004, 550, [230, 400, 380, 300, 416, 350])}
        ${section(740, "PROJECTS")}${lines(1004, 770, [280, 410, 360, 240, 390])}
      </g>
    </svg>`, 53);
}

const COVERS = { "nyc-taxi-weather": taxi, "stc-tv": stc, "personal-os": personalOs, "resume-latex": resume };

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch(
    process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE }
      : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  );
  const page_ = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const only = process.argv[2];
  for (const [slug, make] of Object.entries(COVERS)) {
    if (only && only !== slug) continue;
    await page_.setContent(make(), { waitUntil: "networkidle" });
    await page_.evaluate(() => document.fonts.ready);
    await page_.screenshot({ path: path.join(outDir, `${slug}.png`) });
    console.log("wrote", `public/work/${slug}.png`);
  }
  await browser.close();
})();
