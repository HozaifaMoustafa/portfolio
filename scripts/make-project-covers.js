// Draws a 1600 × 1000 cover for each featured project and saves it to public/work/<slug>-cover.png.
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

// ---------- NYC taxi × weather: the real pipeline ----------
function taxi() {
  const stages = [
    { x: 230, label: "Trips +\nweather", sub: "TLC · Open-Meteo", done: true },
    { x: 515, label: "Data\nlake", sub: "Databricks", done: true },
    { x: 800, label: "Star\nschema", sub: "dbt", done: true },
    { x: 1085, label: "Rain\neffect", sub: "Spark", done: true },
    { x: 1370, label: "Dash-\nboard", sub: "43.6M rides", done: true },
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
    <div class="eyebrow">Week 18 of 23 · built in public</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Rain, cabs<br>and fares.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      <path d="M230 ${y + 230} H1370" stroke="${C.line}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
      <text x="800" y="${y + 290}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="26" fill="${C.dim}">Airflow · monthly run</text>
      ${nodes}
    </svg>`, 11);
}

// ---------- Live Wikipedia edits: the live run in the README, with one consumer killed ----------
function wiki() {
  const parts = [[400, 953], [540, 660], [680, 247]];
  const dots = (y, n) => Array.from({ length: Math.round(n / 48) }, (_, i) => `<circle cx="${594 + i * 17}" cy="${y}" r="5.5" fill="${C.soft}"/>`).join("");
  const box = (x, y, w, h, dead) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${dead ? "transparent" : "rgba(79,134,224,.16)"}" stroke="${dead ? C.dust : C.feather}" stroke-width="4" ${dead ? 'stroke-dasharray="10 10"' : ""}/>`;
  const name = (x, y, t, c = C.star, size = 34) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="${size}" fill="${c}">${t}</text>`;
  const mono = (x, y, t, c = C.dim) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="24" fill="${c}">${t}</text>`;
  const wire = (d, dead) => `<path d="${d}" fill="none" stroke="${dead ? C.dust : C.feather}" stroke-width="4" ${dead ? 'stroke-dasharray="4 12" stroke-linecap="round"' : ""}/>`;
  return page(`
    <div class="eyebrow">Streaming with Kafka · Dec 2026</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Crash it. Count again.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${box(96, 450, 270, 180)}${name(231, 534, "Wikipedia")}${mono(231, 580, "live edits", C.soft)}
      ${parts.map(([y]) => wire(`M366 540 C450 540 470 ${y} 556 ${y}`)).join("")}
      ${parts.map(([y, n]) => `<rect x="556" y="${y - 40}" width="400" height="80" rx="20" fill="${C.raised}" stroke="${C.line}" stroke-width="3"/>${dots(y, n)}`).join("")}
      ${mono(756, 780, "Kafka · 3 partitions")}
      ${wire("M956 400 H1056")}${wire("M956 540 C1000 540 1010 430 1056 430")}${wire("M956 680 C1030 680 1000 470 1056 460")}${wire("M956 680 H1056", true)}
      ${box(1056, 350, 210, 140)}${name(1161, 414, "Consumer", C.star, 32)}${mono(1161, 454, "takes over", C.soft)}
      ${box(1056, 610, 210, 140, true)}${name(1161, 674, "Consumer", C.dim, 32)}${mono(1161, 714, "killed")}
      ${wire("M1266 420 C1310 420 1296 540 1334 540")}
      ${box(1334, 450, 170, 180)}${name(1419, 534, "Postgres", C.star, 30)}${mono(1419, 580, "rows", C.soft)}
      <text x="96" y="908" font-family="Inter" font-size="34" fill="${C.muted}"><tspan fill="${C.star}" font-weight="600">1,860</tspan> edits sent, <tspan fill="${C.star}" font-weight="600">1,860</tspan> rows stored</text>
    </svg>`, 29);
}

// ---------- STC TV: cleaned numbers from the original files (real_extract.json) ----------
function stc() {
  const max = 57.3, w = 980;
  const bar = (y, label, value, users, hi) => `
    <text x="96" y="${y - 22}" font-family="Inter" font-size="34" font-weight="500" fill="${C.star}">${label}</text>
    <text x="1504" y="${y - 22}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="28" fill="${C.muted}">${users} viewers</text>
    <rect x="96" y="${y}" width="${w + 428}" height="86" rx="18" fill="${C.raised}"/>
    <rect x="96" y="${y}" width="${Math.max(60, (value / max) * (w + 428))}" height="86" rx="18" fill="${hi ? C.feather : C.dust}"/>
    ${value / max > 0.8
      ? `<text x="${96 + (value / max) * (w + 428) - 28}" y="${y + 60}" text-anchor="end" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="48" fill="${C.deep}">${value.toFixed(1)} h</text>`
      : `<text x="${96 + Math.max(60, (value / max) * (w + 428)) + 26}" y="${y + 60}" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="48" fill="${C.star}">${value.toFixed(1)} h</text>`}`;
  return page(`
    <div class="eyebrow">STC TV · case study</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Hours watched<br>per viewer</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${bar(520, "Movies", 7.9, "9,529", false)}
      ${bar(720, "Series", 57.3, "3,259", true)}
      <text x="96" y="930" font-family="Inter" font-size="27" fill="${C.dim}">662,660 cleaned sessions, Mar 2017 – Apr 2018</text>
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


// ---------- UpHeal RAG: the real agent chain, and the data/agent layer split from the plan ----------
function upheal() {
  const steps = [
    { x: 200, t: "Profiler", s: "Bayesian update" },
    { x: 500, t: "Retrieval", s: "ChromaDB · mpnet" },
    { x: 800, t: "Architect", s: "rerank · 90 days" },
    { x: 1100, t: "Auditor", s: "EN / AR safety" },
  ];
  const y = 560;
  const node = (st, i) => `
    ${i < steps.length - 1 ? `<line x1="${st.x + 118}" y1="${y}" x2="${steps[i + 1].x - 118}" y2="${y}" stroke="${C.feather}" stroke-width="4"/>
      <path d="M${steps[i + 1].x - 130} ${y - 10} L${steps[i + 1].x - 118} ${y} L${steps[i + 1].x - 130} ${y + 10}" fill="none" stroke="${C.feather}" stroke-width="4"/>` : ""}
    <rect x="${st.x - 118}" y="${y - 78}" width="236" height="156" rx="30" fill="${i === 1 ? "rgba(79,134,224,.16)" : C.raised}" stroke="${i === 1 ? C.feather : C.line}" stroke-width="3"/>
    <text x="${st.x}" y="${y - 6}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="38" fill="${C.star}">${st.t}</text>
    <text x="${st.x}" y="${y + 40}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="22" fill="${i === 1 ? C.soft : C.muted}">${st.s}</text>`;
  const statuses = [["GREEN", C.feather], ["YELLOW", C.dune], ["RED", C.star]];
  return page(`
    <div class="eyebrow">UpHeal · mental-health RAG · team of 4</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Agents that hand<br>off, then check.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      <text x="82" y="${y - 108}" font-family="JetBrains Mono, monospace" font-size="22" fill="${C.dim}">GAD-7 · PHQ-9 · screen time</text>
      ${steps.map(node).join("")}
      <line x1="1218" y1="${y}" x2="1290" y2="${y}" stroke="${C.feather}" stroke-width="4"/>
      ${statuses.map(([label, col], i) => `
        <rect x="1300" y="${y - 78 + i * 56}" width="200" height="44" rx="22" fill="none" stroke="${col}" stroke-width="3"/>
        <text x="1400" y="${y - 48 + i * 56}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="22" fill="${col}">${label}</text>`).join("")}
      <!-- the plan: who built which layer -->
      <path d="M82 ${y + 140} H618" stroke="${C.feather}" stroke-width="3"/>
      <path d="M82 ${y + 128} V${y + 152} M618 ${y + 128} V${y + 152}" stroke="${C.feather}" stroke-width="3"/>
      <text x="350" y="${y + 196}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="28" fill="${C.star}">Data layer · my part</text>
      <text x="350" y="${y + 234}" text-anchor="middle" font-family="Inter" font-size="23" fill="${C.muted}">26,538 passages · 24 clinical texts</text>
      <path d="M682 ${y + 140} H1218" stroke="${C.dust}" stroke-width="3"/>
      <path d="M682 ${y + 128} V${y + 152} M1218 ${y + 128} V${y + 152}" stroke="${C.dust}" stroke-width="3"/>
      <text x="950" y="${y + 196}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="28" fill="${C.star}">Agent layer · teammate</text>
      <text x="650" y="${y + 120}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="20" fill="${C.dune}">gate</text>
      <circle cx="650" cy="${y + 140}" r="9" fill="${C.dune}"/>
    </svg>`, 71);
}

// ---------- Arabic media monitoring (private client work): architecture only, no names, no data ----------
function media() {
  const box = (x, y, w, h, title, sub, lit) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${lit ? "rgba(79,134,224,.16)" : C.raised}" stroke="${lit ? C.feather : C.line}" stroke-width="3"/>
    <text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="34" fill="${C.star}">${title}</text>
    <text x="${x + w / 2}" y="${y + h / 2 + 36}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="21" fill="${lit ? C.soft : C.muted}">${sub}</text>`;
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.feather}" stroke-width="4"/>
    <path d="M${x2 - 12} ${y2 - 10} L${x2} ${y2} L${x2 - 12} ${y2 + 10}" fill="none" stroke="${C.feather}" stroke-width="4"/>`;
  const y = 470;
  return page(`
    <div class="eyebrow">Client project · private · 800+ public figures</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Arabic news, linked to<br>the people in it.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${box(96, y, 250, 140, "Scheduler", "priority queue", false)}
      ${arrow(346, y + 70, 404, y + 70)}
      <rect x="424" y="${y + 16}" width="270" height="140" rx="26" fill="none" stroke="${C.line}" stroke-width="2"/>
      <rect x="418" y="${y + 8}" width="270" height="140" rx="26" fill="none" stroke="${C.line}" stroke-width="2"/>
      ${box(412, y, 270, 140, "Ingestion", "workers × N", false)}
      ${arrow(694, y + 70, 752, y + 70)}
      ${box(760, y, 380, 140, "NLP workers", "GLiNER · SetFit · BERT", true)}
      ${arrow(1140, y + 70, 1198, y + 70)}
      ${box(1206, y, 300, 140, "FastAPI", "+ Gemini co-pilot", false)}
      <text x="950" y="${y - 24}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="21" fill="${C.dim}">Redis events</text>
      <line x1="1356" y1="${y + 140}" x2="1356" y2="${y + 210}" stroke="${C.feather}" stroke-width="4"/>
      <line x1="1180" y1="${y + 210}" x2="1460" y2="${y + 210}" stroke="${C.feather}" stroke-width="4"/>
      <text x="1180" y="${y + 262}" text-anchor="middle" font-family="Inter" font-size="26" fill="${C.star}">Dashboard</text>
      <text x="1460" y="${y + 262}" text-anchor="middle" font-family="Inter" font-size="26" fill="${C.star}">PDF reports</text>
      <text x="96" y="${y + 230}" font-family="Inter" font-weight="600" font-size="28" fill="${C.star}">News · YouTube · Facebook</text>
      <text x="96" y="${y + 270}" font-family="Inter" font-size="23" fill="${C.muted}">one Docker image, every service</text>
    </svg>`, 37);
}

// ---------- PayTrack: the real dashboard, filled with sample numbers ----------
function paytrack() {
  const shot = fs.readFileSync(path.join(__dirname, "assets/paytrack-dashboard.png")).toString("base64");
  return page(`
    <div class="eyebrow">PayTrack · the real app, with sample numbers</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">What am I still owed?</div>
    <!-- The top of the dashboard, framed whole: what is owed and the two charts (x 496-2432, y 225-1232 of the 2480 wide screenshot). -->
    <div style="position:absolute;left:96px;top:262px;padding:32px;border-radius:24px;border:3px solid ${C.line};background:#0e111b">
      <div style="position:relative;width:1181px;height:614px;overflow:hidden">
        <img src="data:image/png;base64,${shot}" style="position:absolute;width:1512.8px;left:-302.6px;top:-137.3px">
      </div>
    </div>`, 61);
}

// ---------- Samsung reviews: what sets unhappy buyers apart (results/summary.json) ----------
function samsung() {
  const rows = [["Returns and warranty", 33, 9], ["Unlocking and carrier", 30, 23], ["Camera", 12, 27]];
  const w = (v) => (v / 33) * 1180;
  const row = ([label, bad, other], i) => {
    const y = 440 + i * 168;
    const bar = (yy, v, c, t) => `<rect x="96" y="${yy}" width="${w(v)}" height="42" rx="10" fill="${c}"/><text x="${96 + w(v) + 20}" y="${yy + 33}" font-family="JetBrains Mono, monospace" font-size="32" fill="${t}">${v}%</text>`;
    return `<text x="96" y="${y - 16}" font-family="Inter" font-size="32" font-weight="500" fill="${C.star}">${label}</text>${bar(y, bad, C.feather, C.star)}${bar(y + 50, other, C.dust, C.muted)}`;
  };
  return page(`
    <div class="eyebrow">Samsung phones · Amazon reviews</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">What unhappy buyers<br>write about</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${rows.map(row).join("")}
      <text x="96" y="934" font-family="Inter" font-size="27" fill="${C.muted}"><tspan fill="${C.soft}" font-weight="600">Orange</tspan>: 452 unhappy buyers. Blue: 2,174 others. 2,626 reviews.</text>
    </svg>`, 41);
}

// ---------- Greenhouse research: each of the five facilities takes a turn as the unseen one (docs/project-plan.md) ----------
function eden() {
  const places = [["Bleiswijk", "Netherlands"], ["Álava", "Spain"], ["Navarra", "Spain"], ["Cartagena", "Spain"]];
  const house = (x, y, s, fill, stroke, extra = "") => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-68 72V0L0 -56 68 0V72H32V36a32 32 0 0 0 -64 0V72z" fill="${fill}" stroke="${stroke}" stroke-width="${4 / s}" stroke-linejoin="round"/>
      <path d="M0 -52V2M-66 2H66" stroke="${stroke}" stroke-width="${4 / s}"/>${extra}</g>`;
  const small = (x, y, t, sub) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter" font-size="27" font-weight="500" fill="${C.star}">${t}</text><text x="${x}" y="${y + 34}" text-anchor="middle" font-family="Inter" font-size="23" fill="${C.dim}">${sub}</text>`;
  const at = (i) => [190 + (i % 2) * 230, 465 + Math.floor(i / 2) * 245];
  return page(`
    <div class="eyebrow">Research · sensor faults in greenhouses</div>
    <div class="serif" style="position:absolute;left:96px;top:136px;font-size:84px;line-height:1.05">Learned on four.<br>Tested on the fifth.</div>
    <svg viewBox="0 0 1600 1000" style="position:absolute;inset:0">
      ${places.map(([t, sub], i) => { const [x, y] = at(i); return house(x, y, 0.95, C.raised, C.muted) + small(x, y + 112, t, sub); }).join("")}
      <path d="M560 620H740" stroke="${C.dust}" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/>
      <circle cx="812" cy="620" r="46" fill="${C.feather}"/>
      <text x="812" y="722" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="36" fill="${C.star}">Detector</text>
      <path d="M884 620H1064" stroke="${C.feather}" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/><path d="M1056 602l20 18-20 18" fill="none" stroke="${C.feather}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${house(1280, 610, 2.05, "rgba(79,134,224,.14)", C.feather)}
      ${small(1280, 826, "Antarctica", "never seen before")}
      <text x="96" y="950" font-family="Inter" font-size="27" fill="${C.muted}">Every greenhouse takes a turn as the unseen one.</text>
    </svg>`, 83);
}

// Each cover is the same night sky in its project's own colours, with its logo in the corner. Order: deep, night, raised, line, star, muted, dim, dust, feather, soft.
const LOOKS = {
  "nyc-taxi-weather": ["#0f0d06", "#1f1a08", "#2a240c", "#4d4216", "#fffbe9", "#cfc6a4", "#b3a87e", "#7d7350", "#f7b500", "#ffcf4d"],
  "stc-tv": ["#12021f", "#280748", "#35105c", "#56307e", "#f9f3ff", "#cbb5e2", "#ab93c6", "#8a66b3", "#ff375e", "#ff8fa3"],
  "samsung-reviews": ["#03122a", "#042650", "#0a3266", "#1d4d8a", "#f4f8ff", "#b4cbea", "#8fb0d9", "#3f7fd0", "#ff9900", "#ffb84d"],
  "live-wiki-edits": ["#0c0f12", "#1a1f24", "#22272d", "#3c434b", "#f8f9fa", "#b5bac2", "#a2a9b1", "#6b737d", "#6f97f0", "#a9c1f8"],
  "upheal-rag": ["#081d20", "#0e3034", "#123438", "#28555a", "#eef7f6", "#abc8c7", "#93b5b4", "#4b7a7c", "#39a9ad", "#7fd0cc"],
  "media-monitoring": ["#150d20", "#2a1c3e", "#352549", "#53406b", "#f8f0fa", "#cdb9d8", "#ab96ba", "#7d688f", "#e58fb1", "#f3b5cb"],
  "eden-iss": ["#0a1f15", "#143a28", "#17402c", "#2f5f46", "#f4faf1", "#bcd6c1", "#9fc0a9", "#62876f", "#ff9d5c", "#ffb888"],
  "personal-os": ["#10132f", "#222859", "#2a3168", "#454e92", "#f3f4ff", "#b8bfea", "#98a0d4", "#6b74b5", "#6f9bea", "#9dbdf6"],
  paytrack: ["#061a15", "#0e3128", "#143d33", "#2a6152", "#f1faf5", "#b0d3c6", "#8cb5a6", "#5b8a7b", "#f2c14e", "#f7d586"],
};
const KEYS = ["deep", "night", "raised", "line", "star", "muted", "dim", "dust", "feather", "soft"];

// Logos: file in public/, width on the cover. They sit top right unless `left` says otherwise.
const LOGOS = {
  "nyc-taxi-weather": [["marks/nyc-taxi.svg", 170]],
  "stc-tv": [["work/stc-logo-white.svg", 270]],
  "samsung-reviews": [["logos/dark/samsung-letters.webp", 300], ["logos/dark/amazon.webp", 230]],
  "live-wiki-edits": [["logos/dark/wikipedia-w.webp", 230]],
  "upheal-rag": [["logos/dark/upheal-logo.svg", 290]],
  "media-monitoring": [["marks/media-monitoring.svg", 170]],
  "eden-iss": [["marks/eden-iss.svg", 170]],
  "personal-os": [["marks/personal-os.svg", 170]],
  "resume-latex": [["marks/resume-latex.svg", 160]],
  paytrack: [["marks/paytrack.svg", 140]],
};

function dress(slug, html) {
  const look = LOOKS[slug];
  if (look) {
    const swap = Object.fromEntries(KEYS.map((k, i) => [C[k], look[i]]));
    const rgb = [1, 3, 5].map((i) => parseInt(look[8].slice(i, i + 2), 16)).join(",");
    html = html.replace(new RegExp(Object.keys(swap).join("|"), "g"), (hex) => swap[hex]).replaceAll("79,134,224", rgb);
  }
  const type = (file) => (file.endsWith(".svg") ? "svg+xml" : "webp");
  const images = LOGOS[slug]
    .map(([file, width]) => `<img width="${width}" src="data:image/${type(file)};base64,${fs.readFileSync(path.join(root, "public", file)).toString("base64")}">`)
    .join("");
  const place = slug === "resume-latex" ? "left:690px;top:470px" : "right:96px;top:84px";
  return html.replace("</body>", `<div style="position:absolute;${place};display:flex;flex-direction:column;align-items:flex-end;gap:30px">${images}</div></body>`);
}

const COVERS = {
  "eden-iss": eden,
  "samsung-reviews": samsung,
  paytrack,
  "upheal-rag": upheal, "media-monitoring": media, "nyc-taxi-weather": taxi, "live-wiki-edits": wiki, "stc-tv": stc, "personal-os": personalOs, "resume-latex": resume };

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
    await page_.setContent(dress(slug, make()), { waitUntil: "networkidle" });
    await page_.evaluate(() => document.fonts.ready);
    await page_.screenshot({ path: path.join(outDir, `${slug}-cover.png`) });
    console.log("wrote", `public/work/${slug}-cover.png`);
  }
  await browser.close();
})();
