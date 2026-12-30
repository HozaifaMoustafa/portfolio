import type { Cv, CvLine } from "./cv";

/*
 * Turns a PDF or Word CV into lines, in the browser. The file never leaves the device.
 * `text` keeps the order the file stores its words in, which is close to what hiring software gets.
 * `lines` is rebuilt from where the words sit on the page, to find bullets and headings.
 */

type Word = { s: string; x: number; y: number; w: number; size: number };
const BULLET = /^[•▪◦●○■□‣⁃∙·➢➤►❖✓✔*\uf0b7\uf0a7\uf0d8\uf076\uf06e–—-]$/u;
const LEAD = /^\s*(?:[•▪◦●○■□‣⁃∙➢➤►❖✓✔\uf0b7\uf0a7\uf0d8\uf076\uf06e]\s*|[*–—-]\s+)/u;

const clean = (s: string) => s.normalize("NFKC").replace(/[\u00ad\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, " ").trim();

/** Words on one page, grouped into rows from top to bottom. */
function rowsOf(words: Word[]): Word[][] {
  const rows: Word[][] = [];
  for (const w of [...words].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0].y - w.y) < Math.max(row[0].size, w.size) * 0.4) row.push(w);
    else rows.push([w]);
  }
  return rows.map((r) => r.sort((a, b) => a.x - b.x));
}

/**
 * The x where a second column starts, or null. A column is a place where many pieces of text begin, with other text ending
 * before it and almost nothing running across it. Dates on the right and indented bullets don't pass.
 */
function columnAt(rows: Word[][]): number | null {
  // Pieces: words of one row that sit close together.
  const pieces: { x: number; end: number; y: number; s: string }[] = [];
  for (const r of rows) {
    let last: Word | undefined;
    for (const w of r) {
      const piece = pieces.at(-1);
      if (last && piece && w.x - (last.x + last.w) < w.size * 1.5) {
        piece.end = Math.max(piece.end, w.x + w.w);
        piece.s += ` ${w.s}`;
      } else pieces.push({ x: w.x, end: w.x + w.w, y: w.y, s: w.s });
      last = w;
    }
  }
  if (pieces.length < 14) return null;
  const from = Math.min(...pieces.map((p) => p.x));
  const width = Math.max(...pieces.map((p) => p.end)) - from;
  const date = /^\W*(?:[A-Za-z]{3,9}\.?\s*)?(?:19|20)\d\d/;
  for (const at of [...new Set(pieces.map((p) => Math.round(p.x)))].sort((a, b) => a - b)) {
    if (at < from + width * 0.15 || at > from + width * 0.88) continue;
    const right = pieces.filter((p) => p.x >= at - 3 && !date.test(p.s));
    const starts = right.filter((p) => p.x < at + 5);
    const left = pieces.filter((p) => p.end < at - 3 && p.s.trim().length > 2);
    const across = pieces.filter((p) => p.x < at - 3 && p.end > at + 3);
    if (starts.length < 3 || right.length < 6 || left.length < 6 || across.length > pieces.length * 0.15) continue;
    // Towns and short labels lined up on the right are not a column.
    if (right.length < 12 && right.reduce((n, p) => n + p.s.length, 0) / right.length < 20) continue;
    // Side by side, not one after the other.
    const ys = right.map((p) => p.y);
    if (left.filter((p) => p.y <= Math.max(...ys) + 4 && p.y >= Math.min(...ys) - 4).length >= 5) return at;
  }
  return null;
}

const join = (r: Word[]) => {
  let out = "";
  r.forEach((w, i) => {
    const before = r[i - 1];
    if (before && w.x - (before.x + before.w) > w.size * 0.12 && !out.endsWith(" ")) out += " ";
    out += w.s;
  });
  return clean(out);
};

/** `drawn`: the file has no bullet characters (some programs draw them as shapes), so an indented line counts as one. */
function linesOf(rows: Word[][], drawn = false): CvLine[] {
  const margin = Math.min(...rows.map((r) => r[0].x));
  const out: CvLine[] = [];
  let open: { line: CvLine; textX: number; y: number; size: number } | null = null;
  for (const r of rows) {
    const text = join(r);
    if (!text) continue;
    const { size, y } = r[0];
    const indented = drawn && r[0].x - margin > size * 0.9 && r[0].x - margin < size * 6;
    // The next line of a drawn bullet has the same indent and carries on mid-sentence.
    if (indented && open && /^[\p{Ll}\d(&]/u.test(text) && Math.abs(r[0].x - open.textX) < 2 && open.y - y < open.size * 2) {
      open.line.text = clean(`${open.line.text} ${text}`);
      open.y = y;
      continue;
    }
    const marked = indented || BULLET.test(r[0].s.trim()) || LEAD.test(text);
    if (marked) {
      const body = r.find((w) => !BULLET.test(w.s.trim()) && w.s.trim());
      const line = { text: clean(text.replace(LEAD, "")), bullet: true };
      if (!line.text) continue;
      out.push(line);
      const alone = BULLET.test(r[0].s.trim());
      open = { line, textX: indented ? r[0].x : alone && body ? body.x : r[0].x + size * 0.9, y, size };
    } else if (open && open.y - y > 0 && open.y - y < open.size * 2 && Math.abs(size - open.size) < 0.7 && Math.abs(r[0].x - open.textX) < size * 0.8) {
      // The bullet's second line starts under its text.
      open.line.text = clean(open.line.text.endsWith("-") ? open.line.text.slice(0, -1) + text : `${open.line.text} ${text}`);
      open.y = y;
    } else {
      out.push({ text, bullet: false });
      open = null;
    }
  }
  return out;
}

async function readPdf(file: File): Promise<Cv> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const pdf = await task.promise;
    const text: string[] = [];
    const blocks: Word[][][] = [];
    const links = new Set<string>();
    let columns = false;
    for (let n = 1; n <= Math.min(pdf.numPages, 8); n++) {
      const page = await pdf.getPage(n);
      const words: Word[] = [];
      let raw = "";
      for (const it of (await page.getTextContent()).items) {
        if (!("str" in it)) continue;
        raw += it.str + (it.hasEOL ? "\n" : "");
        if (it.str.trim()) words.push({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width, size: Math.hypot(it.transform[2], it.transform[3]) || 10 });
      }
      text.push(raw);
      for (const a of await page.getAnnotations()) if (typeof a.url === "string") links.add(a.url);
      const split = columnAt(rowsOf(words));
      if (split === null) blocks.push(rowsOf(words));
      else {
        columns = true;
        blocks.push(rowsOf(words.filter((w) => w.x < split - 3)), rowsOf(words.filter((w) => w.x >= split - 3)));
      }
    }
    let lines = blocks.flatMap((b) => linesOf(b));
    if (!lines.some((l) => l.bullet)) lines = blocks.flatMap((b) => linesOf(b, true));
    return { source: "pdf", fileName: file.name, pages: pdf.numPages, text: text.join("\n").normalize("NFKC"), lines, links: [...links], columns };
  } catch (e) {
    if ((e as Error)?.name === "PasswordException") throw new Error("This PDF has a password. Save a copy without one and try again.");
    throw new Error("This PDF couldn't be read. Export it again from Word or your editor, then retry.");
  } finally {
    void task.destroy();
  }
}

async function readDocx(file: File): Promise<Cv> {
  const { convertToHtml } = await import("mammoth");
  const { value } = await convertToHtml({ arrayBuffer: await file.arrayBuffer() }).catch(() => {
    throw new Error("This Word file couldn't be read. Save it again as .docx and retry.");
  });
  const doc = new DOMParser().parseFromString(value, "text/html");
  const lines: CvLine[] = [];
  doc.body.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li").forEach((e) => {
    if (e.tagName === "P" && e.closest("li")) return;
    const own = e.cloneNode(true) as Element;
    own.querySelectorAll("ul,ol").forEach((x) => x.remove());
    own.querySelectorAll("br").forEach((x) => x.replaceWith("\n"));
    for (const part of (own.textContent ?? "").split("\n")) {
      const text = clean(part);
      if (text) lines.push({ text: clean(text.replace(LEAD, "")), bullet: e.tagName === "LI" || LEAD.test(text) });
    }
  });
  // A layout table has long text side by side in a row.
  const columns = [...doc.querySelectorAll("tr")].some((r) => [...r.children].filter((c) => (c.textContent ?? "").trim().length > 80).length > 1);
  const links = [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!).filter((h) => /^(https?|mailto):/.test(h));
  return { source: "docx", fileName: file.name, text: lines.map((l) => l.text).join("\n"), lines, links, columns };
}

export const MAX_FILE = 10 * 1024 * 1024;

export async function readCv(file: File): Promise<Cv> {
  if (file.size > MAX_FILE) throw new Error("This file is over 10 MB. A CV should be well under 1 MB: export it again without big pictures.");
  const kind = file.name.split(".").pop()?.toLowerCase();
  if (kind === "pdf" || file.type === "application/pdf") return readPdf(file);
  if (kind === "docx") return readDocx(file);
  throw new Error("Choose a PDF or a Word file (.docx).");
}

/** Pasted text: a whole CV, or only its bullets. */
export function readText(text: string): Cv {
  const lines = text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => ({ text: clean(l.replace(/^\s*\\resumeItem\{(.*)\}\s*$/, "$1").replace(/\\textbf\{([^}]*)\}/g, "$1").replace(/\\([%&$#_])/g, "$1").replace(LEAD, "").replace(/^\s*\d+[.)]\s+/, "")), bullet: LEAD.test(l) || /^\s*\\resumeItem/.test(l) }));
  return { source: "text", text, lines, links: [], columns: false };
}
