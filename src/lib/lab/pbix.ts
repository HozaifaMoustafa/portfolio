/*
 * Reads the pages and visuals of a Power BI file for the dashboard checker (/lab/dashboard-check). Nothing else is opened:
 * not the data, not the queries. A .pbix is a zip, so only the few small report files inside are unpacked, even from a
 * large file. Two layouts exist: one Report/Layout (older files) and a folder per page (Report/definition, the newer one).
 */

export type Visual = { type: string; /** "auto" is the title Power BI writes by itself, "off" is hidden. */ title: "own" | "auto" | "off" };
export type Page = { name: string; visuals: Visual[] };
export type Report = { fileName: string; pages: Page[] };

/** Shown to the visitor through t.any(), so each one has a line in ar.ts. */
export const PBIX_ERRORS = {
  type: "Choose a Power BI file that ends in .pbix or .pbit.",
  closed: "This file couldn't be opened. If it is protected by your school or company, answer the questions yourself instead.",
  empty: "No pages with visuals were found in this file. Answer the questions yourself instead.",
} as const;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const parse = (v: unknown): Json => {
  try {
    return obj(typeof v === "string" ? JSON.parse(v) : v);
  } catch {
    return {};
  }
};

const LIMIT = 80 * 1024 * 1024;

/** The zip's list of files, each with a function that unpacks it. */
async function entries(file: Blob): Promise<Map<string, () => Promise<Uint8Array>>> {
  const tail = new DataView(await file.slice(Math.max(0, file.size - 65_557)).arrayBuffer());
  let end = tail.byteLength - 22;
  while (end >= 0 && tail.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error(PBIX_ERRORS.closed);
  const start = tail.getUint32(end + 16, true);
  const dir = new DataView(await file.slice(start, start + tail.getUint32(end + 12, true)).arrayBuffer());
  const out = new Map<string, () => Promise<Uint8Array>>();
  for (let at = 0; at + 46 <= dir.byteLength && dir.getUint32(at, true) === 0x02014b50; ) {
    const [method, packed, full] = [dir.getUint16(at + 10, true), dir.getUint32(at + 20, true), dir.getUint32(at + 24, true)];
    const [nameLen, extra, note] = [dir.getUint16(at + 28, true), dir.getUint16(at + 30, true), dir.getUint16(at + 32, true)];
    const where = dir.getUint32(at + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(dir.buffer, at + 46, nameLen));
    out.set(name, async () => {
      if (full > LIMIT) throw new Error(PBIX_ERRORS.closed);
      const head = new DataView(await file.slice(where, where + 30).arrayBuffer());
      const from = where + 30 + head.getUint16(26, true) + head.getUint16(28, true);
      const body = file.slice(from, from + packed);
      const stream = method === 8 ? body.stream().pipeThrough(new DecompressionStream("deflate-raw")) : body.stream();
      return new Uint8Array(await new Response(stream).arrayBuffer());
    });
    at += 46 + nameLen + extra + note;
  }
  return out;
}

/** Report/Layout is UTF-16, the newer files are UTF-8. */
function text(b: Uint8Array) {
  const wide = (b[0] === 0xff && b[1] === 0xfe) || (b.length > 1 && b[1] === 0);
  return new TextDecoder(wide ? "utf-16le" : "utf-8").decode(b);
}

const literal = (v: unknown) => obj(obj(obj(v).expr).Literal).Value;

/** Titles Power BI writes ("Sum of Sales by Month") are sometimes stored as if someone had typed them. */
const WRITTEN_BY_POWER_BI = /^'?(sum|average|count|min|max|minimum|maximum|median|first|last|earliest|latest) of .+ by /i;

function visual(type: unknown, container: unknown): Visual | null {
  if (typeof type !== "string") return null;
  const title = obj(obj(list(obj(container).title)[0]).properties);
  const own = title.text;
  const words = literal(own);
  if (literal(title.show) === "false") return { type, title: "off" };
  return { type, title: own && words !== "''" && !(typeof words === "string" && WRITTEN_BY_POWER_BI.test(words)) ? "own" : "auto" };
}

function oldLayout(layout: Json): Page[] {
  return list(layout.sections)
    .map(obj)
    .sort((a, b) => Number(a.ordinal ?? 0) - Number(b.ordinal ?? 0))
    .filter((s) => parse(s.config).visibility !== 1)
    .map((s) => ({
      name: String(s.displayName ?? ""),
      visuals: list(s.visualContainers).flatMap((v) => {
        const single = obj(parse(obj(v).config).singleVisual);
        if (obj(single.display).mode === "hidden") return [];
        return visual(single.visualType, single.vcObjects) ?? [];
      }),
    }));
}

async function newLayout(zip: Map<string, () => Promise<Uint8Array>>): Promise<Page[]> {
  const read = async (name: string) => parse(text(await zip.get(name)!()));
  const root = "Report/definition/pages/";
  const order = zip.has(`${root}pages.json`) ? list((await read(`${root}pages.json`)).pageOrder) : [];
  const folders = [...zip.keys()].filter((k) => k.startsWith(root) && k.endsWith("/page.json")).map((k) => k.slice(0, -"page.json".length));
  const pages = await Promise.all(
    folders.map(async (folder) => {
      const page = await read(`${folder}page.json`);
      const files = [...zip.keys()].filter((k) => k.startsWith(`${folder}visuals/`) && k.endsWith("/visual.json"));
      const visuals = (await Promise.all(files.map(read))).flatMap((v) => (v.isHidden === true ? [] : (visual(obj(v.visual).visualType, obj(v.visual).visualContainerObjects) ?? [])));
      const place = order.indexOf(page.name);
      return { place: place < 0 ? order.length : place, hidden: page.visibility === "HiddenInViewMode", name: String(page.displayName ?? ""), visuals };
    }),
  );
  return pages
    .filter((p) => !p.hidden)
    .sort((a, b) => a.place - b.place)
    .map(({ name, visuals }) => ({ name, visuals }));
}

export async function readPbix(file: Blob & { name?: string }): Promise<Report> {
  const fileName = file.name ?? "";
  if (!/\.pbi[xt]$/i.test(fileName)) throw new Error(PBIX_ERRORS.type);
  let pages: Page[];
  try {
    const zip = await entries(file);
    const layout = zip.get("Report/Layout");
    pages = layout ? oldLayout(parse(text(await layout()).replace(/^\ufeff/, ""))) : await newLayout(zip);
  } catch {
    throw new Error(PBIX_ERRORS.closed);
  }
  if (!pages.some((p) => p.visuals.length)) throw new Error(PBIX_ERRORS.empty);
  return { fileName, pages };
}
