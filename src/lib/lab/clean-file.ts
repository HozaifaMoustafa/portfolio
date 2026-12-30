import Papa from "papaparse";
import readXlsx from "read-excel-file/universal-single-thread";
import writeXlsx from "write-excel-file/universal-single-thread";
import { isTime, MAX_CELLS, MAX_ROWS, type Cleaned, type Raw, type Sheet } from "./clean";

/* Files in and out of "Clean my file". Runs in clean.worker.ts: nothing leaves the browser. */

/** Excel's built-in number formats arrive as ids. Dates don't matter here: they get one format on the way out. */
const BUILT_IN: Record<number, string> = { 1: "0", 2: "0.00", 3: "#,##0", 4: "#,##0.00", 9: "0%", 10: "0.00%" };

function check(sheet: Sheet): Sheet {
  if (!sheet.rows.some((r) => r.some((v) => v !== null && v !== ""))) return { ...sheet, rows: [] };
  if (sheet.rows.length > MAX_ROWS || sheet.rows.length * (sheet.rows[0]?.length ?? 1) > MAX_CELLS) throw new Error("This file is too big for a browser. It works up to 200,000 rows.");
  return sheet;
}

/** UTF-8 if it is valid. If not, an old Windows file: Arabic when its letters read as Arabic, else Western European. */
export function decode(bytes: Uint8Array): { text: string; old: boolean } {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes), old: false };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes), old: false };
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), old: false };
  } catch {
    const arabic = new TextDecoder("windows-1256").decode(bytes);
    // Arabic words are runs of Arabic letters; an accent in a French word is one letter alone.
    const words = arabic.match(/[\u0621-\u064A]{2,}/g)?.join("").length ?? 0;
    const others = arabic.match(/[^\u0000-\u007F]/g)?.length ?? 0;
    return { text: words > others / 2 ? arabic : new TextDecoder("windows-1252").decode(bytes), old: true };
  }
}

export async function openFile(name: string, bytes: ArrayBuffer): Promise<{ sheets: Sheet[]; oldEncoding: boolean }> {
  const head = new Uint8Array(bytes, 0, Math.min(4, bytes.byteLength));
  const zip = head[0] === 0x50 && head[1] === 0x4b;
  if (zip) {
    let book;
    try {
      book = await readXlsx(bytes, { trim: false, detailed: true });
    } catch {
      throw new Error("This Excel file couldn't be opened. Open it in Excel, save it again as .xlsx, and try that copy.");
    }
    const sheets = book.map(({ sheet, cells, mergedCells }) => {
      const width = cells.reduce((w, r) => Math.max(w, r.length), 0);
      const formats = Array.from({ length: width }, (_, c) => {
        const cell = cells.find((r) => typeof r[c]?.value === "number" && (r[c].format || r[c].formatId))?.[c];
        return cell && (cell.format ?? BUILT_IN[cell.formatId ?? 0]);
      });
      return check({
        name: sheet,
        rows: cells.map((r) => r.map((x) => (x?.value ?? null) as Raw)),
        csv: false,
        formats,
        merged: (mergedCells ?? []).map(([[top, left], [bottom, right]]) => [top - 1, left - 1, bottom - 1, right - 1]), // the reader counts from 1
      });
    });
    const full = sheets.filter((s) => s.rows.length > 1);
    if (!full.length) throw new Error("There is no table in this file: it needs column names and at least one row.");
    return { sheets: full, oldEncoding: false };
  }
  // The old .xls and a file with a password start with the same four bytes.
  if (head[0] === 0xd0 && head[1] === 0xcf) throw new Error("This is an old .xls file, or it has a password. In Excel, save it as .xlsx without a password, then open that.");
  if (!/\.(csv|tsv|txt)$/i.test(name)) throw new Error("Choose an Excel file (.xlsx) or a CSV.");
  const { text, old } = decode(new Uint8Array(bytes));
  const { data } = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { delimitersToGuess: [",", ";", "\t", "|"] });
  const sheet = check({ name: "CSV", rows: data, csv: true, formats: [], merged: [] });
  if (sheet.rows.length < 2) throw new Error("There is no table in this file: it needs column names and at least one row.");
  return { sheets: [sheet], oldEncoding: old };
}

/** With the byte-order mark, so Excel shows Arabic correctly. */
export function toCsv(c: Cleaned): Blob {
  const cell = (v: Raw, typed?: string) => {
    if (typed !== undefined) return typed;
    if (v === null) return "";
    if (!(v instanceof Date)) return v;
    const iso = v.toISOString();
    if (isTime(v)) return iso.slice(11, 19);
    return iso.slice(11, 19) === "00:00:00" ? iso.slice(0, 10) : `${iso.slice(0, 10)} ${iso.slice(11, 19)}`;
  };
  return new Blob(["\uFEFF", Papa.unparse([c.names, ...c.rows.map((r, i) => r.map((v, j) => cell(v, c.asTyped[i][j])))])], { type: "text/csv;charset=utf-8" });
}

export async function toExcel(c: Cleaned, log: { sheet: string; logSheet: string; rows: string[][]; rtl: boolean }): Promise<Blob> {
  const bold = (value: string) => ({ value, fontWeight: "bold" as const });
  const cell = (v: Raw, j: number) => {
    if (v === null || v === "") return null;
    if (v instanceof Date) {
      if (isTime(v)) return { value: (v.getTime() / 86_400_000) % 1 < 0 ? ((v.getTime() / 86_400_000) % 1) + 1 : (v.getTime() / 86_400_000) % 1, type: Number, format: "hh:mm:ss" };
      return { value: v, type: Date, format: v.getTime() % 86_400_000 === 0 ? "yyyy-mm-dd" : "yyyy-mm-dd hh:mm:ss" };
    }
    if (typeof v === "number") return c.formats[j] ? { value: v, type: Number, format: c.formats[j] } : { value: v, type: Number };
    if (typeof v === "boolean") return { value: v, type: Boolean };
    return { value: v, type: String };
  };
  const width = (j: number) => ({ width: Math.min(42, Math.max(10, c.names[j].length + 3, ...c.rows.slice(0, 200).map((r) => (r[j] instanceof Date ? 12 : String(r[j] ?? "").length + 2)))) });
  return writeXlsx([
    { sheet: log.sheet, data: [c.names.map(bold), ...c.rows.map((r) => r.map(cell))], stickyRowsCount: 1, columns: c.names.map((_, j) => width(j)) },
    { sheet: log.logSheet, data: log.rows.map((r, i) => r.map((v) => (i ? { value: v, type: String } : bold(v)))), stickyRowsCount: 1, rightToLeft: log.rtl, columns: [34, 24, 10, 34, 34].map((width) => ({ width })) },
  ]).toBlob();
}
