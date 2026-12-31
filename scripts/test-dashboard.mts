/* Checks the dashboard checker: node --experimental-strip-types scripts/test-dashboard.mts [files.pbix to print] */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { deflateRawSync } from "node:zlib";
import { charts, findings, questions, result } from "../src/lib/lab/dashboard.ts";
import { PBIX_ERRORS, readPbix } from "../src/lib/lab/pbix.ts";
import type { T } from "../src/lib/i18n.ts";

const t = Object.assign((s: string, ...v: (string | number)[]) => s.replace(/\{(\d)\}/g, (_, i) => String(v[Number(i)])), { any: (s: string) => s, ar: false }) as unknown as T;

/** A small zip, as Power BI writes it. */
function zip(files: Record<string, Buffer>, name: string) {
  const parts: Buffer[] = [];
  const dir: Buffer[] = [];
  let at = 0;
  for (const [path, body] of Object.entries(files)) {
    const packed = deflateRawSync(body);
    const n = Buffer.from(path);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(8, 10);
    c.writeUInt32LE(packed.length, 20);
    c.writeUInt32LE(body.length, 24);
    c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(at, 42);
    parts.push(local, n, packed);
    dir.push(c, n);
    at += 30 + n.length + packed.length;
  }
  const d = Buffer.concat(dir);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt32LE(d.length, 12);
  end.writeUInt32LE(at, 16);
  return new File([new Uint8Array(Buffer.concat([...parts, d, end]))], name);
}
const lit = (v: string) => ({ expr: { Literal: { Value: v } } });
const title = (p: object) => ({ title: [{ properties: p }] });

const old = (type: string, vcObjects = {}, more = {}) => ({ config: JSON.stringify({ singleVisual: { visualType: type, vcObjects, ...more } }) });
const layout = {
  sections: [
    { displayName: "Page 2", ordinal: 1, visualContainers: [old("pieChart", title({ text: lit("'Share of returns'") })), old("lineChart", title({ show: lit("false") }))] },
    { displayName: "Returns", ordinal: 0, visualContainers: [...Array(7)].map(() => old("clusteredBarChart")).concat(old("card"), old("slicer"), old("textbox"), old("lineChart", {}, { display: { mode: "hidden" } })) },
    { displayName: "Tooltip", ordinal: 2, config: '{"visibility":1}', visualContainers: [old("lineChart")] },
  ],
};
const a = await readPbix(zip({ Version: Buffer.from("1"), "Report/Layout": Buffer.from(JSON.stringify(layout), "utf16le") }, "old.pbix"));
assert.deepEqual(a.pages.map((p) => p.name), ["Returns", "Page 2"]);
assert.equal(charts(a.pages[0]).length, 7);
const fa = findings(a, t);
assert.deepEqual(Object.fromEntries(Object.entries(fa).map(([k, v]) => [k, v.ok])), { crowded: false, titles: false, pie: null, names: false });
assert.match(fa.titles.note, /Returns.*\(7\)/);

const j = (v: unknown) => Buffer.from(JSON.stringify(v));
const root = "Report/definition/pages/";
const b = await readPbix(
  zip(
    {
      [`${root}pages.json`]: j({ pageOrder: ["p2", "p1"] }),
      [`${root}p1/page.json`]: j({ name: "p1", displayName: "الصفحة 1" }),
      [`${root}p1/visuals/v/visual.json`]: j({ visual: { visualType: "columnChart", visualContainerObjects: title({ text: lit("'Sum of Sales by Month'") }) } }),
      [`${root}p2/page.json`]: j({ name: "p2", displayName: "Overview" }),
      [`${root}p2/visuals/v/visual.json`]: j({ visual: { visualType: "columnChart", visualContainerObjects: title({ text: { expr: { Measure: {} } } }) } }),
      [`${root}p2/visuals/w/visual.json`]: j({ isHidden: true, visual: { visualType: "pieChart" } }),
      [`${root}p3/page.json`]: j({ name: "p3", displayName: "Tip", visibility: "HiddenInViewMode" }),
    },
    "new.pbix",
  ),
);
assert.deepEqual(b.pages.map((p) => [p.name, p.visuals.map((v) => v.title)]), [["Overview", ["own"]], ["الصفحة 1", ["auto"]]]);
const fb = findings(b, t);
assert.deepEqual([fb.crowded.ok, fb.titles.ok, fb.pie.ok, fb.names.ok], [true, false, true, false]);

const refuses = (file: File, message: string) => assert.rejects(readPbix(file), (e: Error) => e.message === message);
await refuses(new File(["x"], "report.pdf"), PBIX_ERRORS.type);
await refuses(new File(["not a zip"], "report.pbix"), PBIX_ERRORS.closed);
await refuses(new File([], "report.pbix"), PBIX_ERRORS.closed);
await refuses(zip({ "Report/Layout": Buffer.from('{"sections":[]}', "utf16le") }, "empty.pbix"), PBIX_ERRORS.empty);

const items = questions(t);
assert.equal(items.length, 15);
assert.equal(new Set(items.map((i) => i.weight)).size, 15);
const r = result(items, { names: false, answer: false, totals: false, pie: false, question: true });
assert.deepEqual([r.first.map((i) => i.id), r.later.map((i) => i.id), r.ready, r.answered], [["totals", "answer", "pie"], ["names"], 1, 5]);
console.log("all good");

for (const path of process.argv.slice(2)) {
  const got = await readPbix(new File([new Uint8Array(readFileSync(path))], basename(path))).catch((e: Error) => e.message);
  console.log(`\n${basename(path)}:`, typeof got === "string" ? got : findings(got, t));
}
