/*
 * Data-quality profiler for the Lab's CSV checker (/lab/data-quality).
 * Pure functions, no DOM: runs in a Web Worker (profile.worker.ts) or on the main thread as a fallback.
 * Nothing here sends data anywhere.
 */

export type ColType = "integer" | "decimal" | "date" | "boolean" | "text" | "empty";

export type Severity = "high" | "medium" | "low";

export type Issue = {
  kind:
    | "duplicate_rows"
    | "bad_rows"
    | "encoding"
    | "missing_tokens"
    | "missing"
    | "whitespace"
    | "case_variants"
    | "numbers_as_text"
    | "mixed_types"
    | "date_formats"
    | "ambiguous_dates"
    | "outliers"
    | "constant"
    | "duplicate_header"
    | "blank_header"
    | "header_spaces";
  severity: Severity;
  column?: string;
  message: string;
  count?: number;
  examples?: string[];
};

export type ColumnProfile = {
  index: number;
  name: string;
  type: ColType;
  /** Share of non-missing values that match `type` (0..1). */
  typeShare: number;
  count: number;
  missing: number;
  /** Values that look filled but mean "missing" (NA, null, -, …). Included in `missing`. */
  missingTokens: number;
  unique: number;
  whitespace: number;
  top: { value: string; count: number }[];
  numeric?: { min: number; max: number; mean: number; median: number; outliers: number; negatives: number };
  dates?: { min: string; max: string; formats: string[]; ambiguous: number; failed: number };
};

export type Report = {
  fileName: string;
  rows: number;
  columns: number;
  profiledRows: number;
  truncated: boolean;
  delimiter: string;
  duplicateRows: number;
  emptyRows: number;
  badRows: number;
  encodingIssues: number;
  score: number;
  grade: "Clean" | "Needs a little work" | "Needs work";
  issues: Issue[];
  cols: ColumnProfile[];
};

/** Profiling stops after this many rows (the report says so). */
export const MAX_ROWS = 300_000;

const MISSING_TOKENS = new Set(["na", "n/a", "nan", "null", "none", "nil", "-", "--", "?", "#n/a", "missing", "undefined"]);
const TRUE_FALSE = new Set(["true", "false", "yes", "no", "y", "n"]);

const RE_INT = /^[+-]?\d+$/;
const RE_DEC = /^[+-]?(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?$/;
// Numbers a spreadsheet would show but a CSV loader reads as text: thousands commas, currency, percent.
const RE_FORMATTED_NUM = /^[+-]?[$€£¥]?\s?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?\s?(%|egp|sar|usd|eur|le|ج\.م)?$/i;

type DateFormat = "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY" | "D/M/YYYY (ambiguous)" | "YYYY/MM/DD" | "DD-MM-YYYY" | "Month name";
const MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
const RE_ISO = /^(\d{4})-(\d{1,2})-(\d{1,2})([ T]\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const RE_YMD_SLASH = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/;
const RE_DMY = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})( \d{1,2}:\d{2}(:\d{2})?)?$/;
const RE_DMY_DASH = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
const RE_MONTHNAME = new RegExp(`^(\\d{1,2}[ -](${MONTHS})[a-z]*[ -,]*\\d{4}|(${MONTHS})[a-z]*[ -]\\d{1,2},? \\d{4})$`, "i");

function validYMD(y: number, m: number, d: number) {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Recognises a date and its format. `ambiguous` = both day-first and month-first would be valid. */
function parseDate(v: string): { format: DateFormat; iso: string; ambiguous: boolean } | null {
  let m = RE_ISO.exec(v);
  if (m) return validYMD(+m[1], +m[2], +m[3]) ? { format: "YYYY-MM-DD", iso: `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`, ambiguous: false } : null;
  m = RE_YMD_SLASH.exec(v);
  if (m) return validYMD(+m[1], +m[2], +m[3]) ? { format: "YYYY/MM/DD", iso: `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`, ambiguous: false } : null;
  m = RE_DMY.exec(v) ?? RE_DMY_DASH.exec(v);
  if (m) {
    const a = +m[1], b = +m[2], y = +m[3];
    const dayFirst = validYMD(y, b, a);
    const monthFirst = validYMD(y, a, b);
    if (dayFirst && monthFirst && a !== b) {
      return { format: "D/M/YYYY (ambiguous)", iso: `${y}-${String(b).padStart(2, "0")}-${String(a).padStart(2, "0")}`, ambiguous: true };
    }
    if (dayFirst) return { format: v.includes("-") ? "DD-MM-YYYY" : "DD/MM/YYYY", iso: `${y}-${String(b).padStart(2, "0")}-${String(a).padStart(2, "0")}`, ambiguous: false };
    if (monthFirst) return { format: "MM/DD/YYYY", iso: `${y}-${String(a).padStart(2, "0")}-${String(b).padStart(2, "0")}`, ambiguous: false };
    return null;
  }
  if (RE_MONTHNAME.test(v)) {
    const t = Date.parse(v);
    if (!Number.isNaN(t)) return { format: "Month name", iso: new Date(t).toISOString().slice(0, 10), ambiguous: false };
  }
  return null;
}

type Kind = "integer" | "decimal" | "date" | "boolean" | "text";

function kindOf(v: string): Kind {
  if (RE_INT.test(v)) return "integer";
  if (RE_DEC.test(v)) return "decimal";
  if (TRUE_FALSE.has(v.toLowerCase())) return "boolean";
  if (parseDate(v)) return "date";
  return "text";
}

function quantile(sorted: number[], q: number) {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

const short = (s: string) => (s.length > 40 ? s.slice(0, 37) + "…" : s);
const show = (s: string) => `"${short(s)}"`;

export function profileRows(
  fileName: string,
  data: string[][],
  meta: { delimiter: string; badRows: number; truncated: boolean; totalRows: number },
): Report {
  const header = (data[0] ?? []).map((h) => h ?? "");
  const rows = data.slice(1);
  const nCols = Math.max(header.length, ...rows.slice(0, 1000).map((r) => r.length));
  const issues: Issue[] = [];

  // Header checks.
  const seen = new Map<string, number>();
  header.forEach((h, i) => {
    const name = h.trim();
    if (!name) issues.push({ kind: "blank_header", severity: "medium", column: `Column ${i + 1}`, message: `Column ${i + 1} has no name.` });
    else if (h !== name) issues.push({ kind: "header_spaces", severity: "low", column: name, message: `The name ${show(h)} has spaces at the start or end.` });
    const key = name.toLowerCase();
    if (name) seen.set(key, (seen.get(key) ?? 0) + 1);
  });
  for (const [key, n] of seen) {
    if (n > 1) issues.push({ kind: "duplicate_header", severity: "medium", column: key, message: `${n} columns are named ${show(key)}. Most tools will rename or drop one.` });
  }

  // Row-level checks.
  let emptyRows = 0;
  let encodingIssues = 0;
  const rowKeys = new Map<string, number>();
  let duplicateRows = 0;
  for (const r of rows) {
    if (r.every((c) => !c || !c.trim())) {
      emptyRows++;
      continue;
    }
    const key = r.join("\u0001");
    const n = rowKeys.get(key) ?? 0;
    if (n > 0) duplicateRows++;
    rowKeys.set(key, n + 1);
    for (const c of r) if (c && c.includes("\uFFFD")) encodingIssues++;
  }
  const realRows = rows.length - emptyRows;

  const cols: ColumnProfile[] = [];
  for (let ci = 0; ci < nCols; ci++) {
    const name = header[ci]?.trim() || `Column ${ci + 1}`;
    let missing = 0, missingTokens = 0, whitespace = 0;
    const counts = new Map<string, number>();
    const kinds: Record<Kind, number> = { integer: 0, decimal: 0, date: 0, boolean: 0, text: 0 };
    const tokenExamples = new Set<string>();
    const wsExamples = new Set<string>();
    let formattedNums = 0;
    const formattedExamples = new Set<string>();
    const nums: number[] = [];
    const dateFormats = new Map<string, number>();
    let ambiguous = 0;
    let dateMin = "", dateMax = "";

    for (const r of rows) {
      if (r.every((c) => !c || !c.trim())) continue;
      const raw = r[ci] ?? "";
      const v = raw.trim();
      if (!v) {
        missing++;
        continue;
      }
      if (MISSING_TOKENS.has(v.toLowerCase())) {
        missing++;
        missingTokens++;
        if (tokenExamples.size < 4) tokenExamples.add(v);
        continue;
      }
      if (raw !== v) {
        whitespace++;
        if (wsExamples.size < 3) wsExamples.add(raw);
      }
      counts.set(v, (counts.get(v) ?? 0) + 1);
      const k = kindOf(v);
      kinds[k]++;
      if (k === "integer" || k === "decimal") nums.push(Number(v));
      else if (k === "text" && RE_FORMATTED_NUM.test(v)) {
        formattedNums++;
        if (formattedExamples.size < 3) formattedExamples.add(v);
      } else if (k === "date") {
        const d = parseDate(v)!;
        dateFormats.set(d.format, (dateFormats.get(d.format) ?? 0) + 1);
        if (d.ambiguous) ambiguous++;
        if (!dateMin || d.iso < dateMin) dateMin = d.iso;
        if (!dateMax || d.iso > dateMax) dateMax = d.iso;
      }
    }

    const filled = realRows - missing;
    const numeric = kinds.integer + kinds.decimal;
    // Pick the column's type: the kind that covers most filled values (numbers written with commas count as numbers).
    const candidates: [ColType, number][] = [
      ["integer", kinds.decimal > 0 ? 0 : kinds.integer + formattedNums],
      ["decimal", kinds.decimal > 0 ? numeric + formattedNums : 0],
      ["date", kinds.date],
      ["boolean", kinds.boolean + (kinds.integer > 0 && [...counts.keys()].every((x) => ["0", "1"].includes(x) || TRUE_FALSE.has(x.toLowerCase())) ? kinds.integer : 0)],
      ["text", kinds.text - formattedNums],
    ];
    candidates.sort((a, b) => b[1] - a[1]);
    let type: ColType = filled === 0 ? "empty" : candidates[0][0];
    // 0/1-only columns are numbers unless there are words like yes/no too.
    if (type === "boolean" && kinds.boolean === 0) type = "integer";
    const typeShare = filled ? candidates[0][1] / filled : 1;

    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value, count]) => ({ value, count }));
    const col: ColumnProfile = { index: ci, name, type, typeShare, count: realRows, missing, missingTokens, unique: counts.size, whitespace, top };

    if ((type === "integer" || type === "decimal") && nums.length) {
      const sorted = [...nums].sort((a, b) => a - b);
      const q1 = quantile(sorted, 0.25);
      const q3 = quantile(sorted, 0.75);
      const iqr = q3 - q1;
      const lo = q1 - 3 * iqr;
      const hi = q3 + 3 * iqr;
      const med = quantile(sorted, 0.5);
      // Extreme = outside 3× the middle spread AND far from the median, so normal skew (big orders) isn't flagged.
      const isExtreme = (x: number) => iqr > 0 && (x < lo || x > hi) && Math.abs(x - med) > 5 * Math.max(Math.abs(med), iqr);
      const outliers = sorted.filter(isExtreme).length;
      col.numeric = {
        min: sorted[0],
        max: sorted[sorted.length - 1],
        mean: sorted.reduce((s, x) => s + x, 0) / sorted.length,
        median: med,
        outliers,
        negatives: sorted.filter((x) => x < 0).length,
      };
      if (outliers > 0) {
        const ex = sorted.filter(isExtreme).slice(-3).map(String);
        issues.push({ kind: "outliers", severity: "low", column: name, count: outliers, examples: ex, message: `${outliers} value${outliers > 1 ? "s are" : " is"} far outside the usual range. Check they're real, not typos.` });
      }
    }
    if (type === "date") {
      const formats = [...dateFormats.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f);
      col.dates = { min: dateMin, max: dateMax, formats, ambiguous, failed: filled - kinds.date };
      const realFormats = formats.filter((f) => f !== "D/M/YYYY (ambiguous)");
      if (realFormats.length > 1) {
        issues.push({ kind: "date_formats", severity: "high", column: name, examples: realFormats, message: `Dates are written in ${realFormats.length} different formats (${realFormats.join(", ")}). Tools will read some of them wrong.` });
      }
      if (ambiguous > 0) {
        const fmt = realFormats.find((f) => f === "DD/MM/YYYY" || f === "MM/DD/YYYY" || f === "DD-MM-YYYY");
        issues.push({
          kind: "ambiguous_dates",
          severity: fmt ? "low" : "medium",
          column: name,
          count: ambiguous,
          message: fmt
            ? `${ambiguous} dates like 03/04/2024 could be read either way. Other rows suggest ${fmt}, so set that format when you load the file.`
            : `${ambiguous} dates like 03/04/2024 could be 3 April or 4 March, and nothing in the column tells which. Ask whoever made the file.`,
        });
      }
    }

    if (missingTokens > 0) {
      issues.push({ kind: "missing_tokens", severity: "high", column: name, count: missingTokens, examples: [...tokenExamples], message: `${missingTokens} cell${missingTokens > 1 ? "s" : ""} hold text that means "missing" (${[...tokenExamples].map(show).join(", ")}). Tools will treat ${missingTokens > 1 ? "them" : "it"} as real values.` });
    }
    const missShare = realRows ? missing / realRows : 0;
    if (filled > 0 && missShare >= 0.05) {
      issues.push({ kind: "missing", severity: missShare >= 0.3 ? "high" : "medium", column: name, count: missing, message: `${Math.round(missShare * 100)}% of the column is empty. Decide whether to fill, flag or drop those rows.` });
    }
    if (whitespace > 0) {
      issues.push({ kind: "whitespace", severity: "medium", column: name, count: whitespace, examples: [...wsExamples].map((x) => JSON.stringify(x)), message: `${whitespace} value${whitespace > 1 ? "s have" : " has"} spaces at the start or end, so "Cairo" and "Cairo " count as different.` });
    }
    if (formattedNums > 0 && (type === "integer" || type === "decimal")) {
      issues.push({ kind: "numbers_as_text", severity: "high", column: name, count: formattedNums, examples: [...formattedExamples], message: `${formattedNums} number${formattedNums > 1 ? "s are" : " is"} written with commas, currency or % (${[...formattedExamples].map(show).join(", ")}), so they load as text and break sums.` });
    }
    if (type !== "empty" && type !== "text" && filled - candidates[0][1] > 0) {
      const odd = [...counts.keys()].filter((x) => {
        const k = kindOf(x);
        const asType = type === "decimal" ? k === "integer" || k === "decimal" || RE_FORMATTED_NUM.test(x) : type === "integer" ? k === "integer" || RE_FORMATTED_NUM.test(x) : k === type || (type === "boolean" && ["0", "1"].includes(x));
        return !asType;
      });
      issues.push({ kind: "mixed_types", severity: typeShare < 0.98 ? "high" : "medium", column: name, count: filled - candidates[0][1], examples: odd.slice(0, 3), message: `Mostly ${type === "decimal" || type === "integer" ? "numbers" : type + "s"}, but ${filled - candidates[0][1]} value${filled - candidates[0][1] > 1 ? "s aren't" : " isn't"} (${odd.slice(0, 3).map(show).join(", ")}).` });
    }
    if (type === "text") {
      // Same value written differently: "Cairo", "cairo", "CAIRO ".
      const groups = new Map<string, Set<string>>();
      for (const v of counts.keys()) {
        const key = v.toLowerCase().replace(/\s+/g, " ").trim();
        if (!groups.has(key)) groups.set(key, new Set());
        groups.get(key)!.add(v);
      }
      const variants = [...groups.values()].filter((g) => g.size > 1);
      if (variants.length > 0 && counts.size <= Math.max(50, realRows * 0.5)) {
        issues.push({ kind: "case_variants", severity: "medium", column: name, count: variants.length, examples: [...variants[0]].slice(0, 3), message: `${variants.length} value${variants.length > 1 ? "s are" : " is"} written in more than one way (e.g. ${[...variants[0]].slice(0, 3).map(show).join(", ")}), which splits them in charts and counts.` });
      }
    }
    if (filled > 1 && counts.size === 1 && realRows > 5) {
      issues.push({ kind: "constant", severity: "low", column: name, message: `Every row has the same value (${show(top[0].value)}). The column adds nothing; consider dropping it.` });
    }
    cols.push(col);
  }

  if (duplicateRows > 0) {
    issues.push({
      kind: "duplicate_rows",
      severity: duplicateRows / Math.max(1, realRows) > 0.01 ? "high" : "medium",
      count: duplicateRows,
      message: `${duplicateRows} row${duplicateRows > 1 ? "s are exact copies" : " is an exact copy"} of another row. They inflate every total.`,
    });
  }
  if (meta.badRows > 0) {
    issues.push({ kind: "bad_rows", severity: "high", count: meta.badRows, message: `${meta.badRows} row${meta.badRows > 1 ? "s have" : " has"} more or fewer cells than the header, usually a stray comma or line break inside a value.` });
  }
  if (encodingIssues > 0) {
    issues.push({ kind: "encoding", severity: "medium", count: encodingIssues, message: `${encodingIssues} cell${encodingIssues > 1 ? "s contain" : " contains"} broken characters (�). The file was probably saved in a different encoding; re-save it as UTF-8.` });
  }

  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);

  // Score: start at 100 and take off points per problem, weighted by how much it hurts analysis.
  const penalty = issues.reduce((s, i) => s + (i.severity === "high" ? 9 : i.severity === "medium" ? 4 : 1.5), 0);
  const score = Math.max(0, Math.round(100 - penalty));

  return {
    fileName,
    rows: meta.totalRows,
    columns: nCols,
    profiledRows: realRows,
    truncated: meta.truncated,
    delimiter: meta.delimiter,
    duplicateRows,
    emptyRows,
    badRows: meta.badRows,
    encodingIssues,
    score,
    grade: score >= 90 ? "Clean" : score >= 70 ? "Needs a little work" : "Needs work",
    issues,
    cols,
  };
}
