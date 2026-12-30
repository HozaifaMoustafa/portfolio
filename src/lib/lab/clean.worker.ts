/// <reference lib="webworker" />
import { apply, study, type Choices, type Cleaned, type Sheet, type Study } from "./clean";
import { openFile, toCsv, toExcel } from "./clean-file";

/* Keeps the open file off the main thread, so a big one doesn't freeze the page. Nothing leaves the browser. */

export type Ask =
  | { do: "open"; file: File }
  | { do: "sheet"; sheet: number; header?: number }
  | { do: "choose"; choices: Choices }
  | { do: "csv" }
  | { do: "excel"; log: Parameters<typeof toExcel>[1] };
/** What the page shows: everything but the rows, which stay here. */
export type View = Omit<Cleaned, "rows" | "asTyped" | "formats"> & {
  sheets: string[];
  sheet: number;
  header: number;
  /** The first rows, to choose the one with the column names. */
  top: string[];
  rowsIn: number;
  rowsOut: number;
  oldEncoding: boolean;
};

let sheets: Sheet[] = [];
let oldEncoding = false;
let at = 0;
let studied: Study;
let clean: Cleaned;

const view = (): View => {
  const { rows, asTyped, formats, ...rest } = clean;
  void asTyped;
  void formats;
  return {
    ...rest,
    sheets: sheets.map((s) => s.name),
    sheet: at,
    header: studied.header,
    top: studied.sheet.rows.slice(0, 10).map((r) => r.filter((v) => v !== null && v !== "").slice(0, 4).map((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim())).join(", ").slice(0, 60)),
    rowsIn: rows.length + clean.removed,
    rowsOut: rows.length,
    oldEncoding,
  };
};

self.onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    if (data.do === "csv") return self.postMessage({ ok: toCsv(clean) });
    if (data.do === "excel") return self.postMessage({ ok: await toExcel(clean, data.log) });
    if (data.do === "open") ({ sheets, oldEncoding } = await openFile(data.file.name, await data.file.arrayBuffer()));
    if (data.do !== "choose") {
      at = data.do === "sheet" ? data.sheet : 0;
      studied = study(sheets[at], data.do === "sheet" ? data.header : undefined);
    }
    clean = apply(studied, data.do === "choose" ? data.choices : { done: {}, order: {} });
    self.postMessage({ ok: view() });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : "This file couldn't be read." });
  }
};
