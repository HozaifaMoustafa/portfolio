/*
 * "Clean my file" (/lab/clean-file): the rules. Pure functions, no DOM, so they run in clean.worker.ts and in scripts/test-clean.mts.
 * study() looks at the file once; apply() makes the clean rows for the visitor's choices.
 * A cell is only changed when its new value is certain. Everything else becomes a question or a note.
 */

export type Raw = string | number | boolean | Date | null;
export type Sheet = {
  name: string;
  rows: Raw[][];
  /** From a CSV every cell is text, so turning a plain "12" into a number isn't a change worth listing. */
  csv: boolean;
  /** Excel number formats by column, kept for the clean file. */
  formats: (string | undefined)[];
  /** Merged areas below their first cell: [top row, left column, bottom row, right column]. */
  merged: [number, number, number, number][];
};

export type Step = "above" | "total" | "emptyRows" | "emptyColumns" | "duplicates" | "names" | "merged" | "spaces" | "blanks" | "numbers" | "dates" | "spelling" | "arabic";
export type Change = {
  id: string;
  step: Step;
  column?: string;
  count: number;
  examples: [string, string][];
  /** Dates: the order the other dates in the column prove. */
  order?: Order;
  /** Whether it is done unless the visitor says otherwise. */
  usual: boolean;
  on: boolean;
};
export type Order = "day" | "month";
export type Question = { column: number; name: string; count: number; example: string; answer?: Order | "leave" };
export type NoteKind = "missing" | "notNumbers" | "notDates" | "currencies" | "swapped" | "extreme" | "repeatedId" | "kept" | "broken" | "uneven";
export type Note = { kind: NoteKind; column?: string; count: number; share?: number; examples: string[] };
export type Choices = { done: Record<string, boolean>; order: Record<number, Order | "leave"> };

type Type = "number" | "date" | "text";
type Num = { value: number; unit: string; plain: boolean };
type Day = { value: Date; plain: boolean; both?: Date; first?: Order };
type Column = {
  name: string;
  type: Type;
  code: boolean;
  empty: boolean;
  order?: Order;
  same: Map<string, string>;
  sameArabic: Map<string, string>;
};
export type Study = {
  sheet: Sheet;
  header: number;
  /** The rows under the names as they are in the file, and with the merged cells filled in. */
  original: Raw[][];
  body: Raw[][];
  columns: Column[];
  changes: Omit<Change, "on">[];
  questions: Omit<Question, "answer">[];
  notes: Note[];
  emptyRows: Set<number>;
  total: number;
  idColumn: number;
};

export const MAX_ROWS = 200_000;
export const MAX_CELLS = 3_000_000;

const BLANK = new Set(["na", "n/a", "#n/a", "nan", "null", "none", "nil", "-", "--", "—", "?", "missing", "undefined", "#ref!", "#value!", "#div/0!", "#name?", "لا يوجد", "غير متوفر"]);
const TOTAL = /^((grand|sub)[\s-]*)?totals?:?$|^(ال)?[إا]جمالي( الكلي)?:?$|^المجموع( الكلي)?:?$/i;
const ID_NAME = /(^|[^a-z])(id|code|no|sku)([^a-z]|$)|[a-z]I[Dd]$|رقم|كود/i;

/** Spaces a person can't see: runs of spaces, non-breaking spaces, zero-width and direction marks. Line breaks inside a cell stay. */
export const tidy = (s: string) =>
  s
    .replace(/[\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .trim();

const latinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

const HAS_DIGIT = /[\d٠-٩۰-۹]/;

const MONEY: [string, string][] = [
  ["USD", "US\\$|\\$|USD"],
  ["EUR", "€|EUR"],
  ["EGP", "EGP|E£|L\\.?E\\.?|ج\\.? ?م\\.?|جنيه(?: مصري)?"],
  ["GBP", "£|GBP"],
  ["SAR", "SAR|SR|ر\\.? ?س\\.?|ريال(?: سعودي)?"],
  ["AED", "AED|د\\.? ?إ\\.?|درهم(?: إماراتي)?"],
];
const ANY_MONEY = MONEY.map(([, p]) => p).join("|");
const NUMBER = new RegExp(`^(\\()?([+-])?(${ANY_MONEY})? ?([+-])?(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?|\\.\\d+)(e[+-]?\\d+)? ?(%|${ANY_MONEY})?(\\))?$`, "i");
const moneyName = (s: string) => MONEY.find(([, p]) => new RegExp(`^(?:${p})$`, "i").test(s))?.[0] ?? "";

export function readNumber(s: string): Num | null {
  if (!HAS_DIGIT.test(s)) return null;
  const m = NUMBER.exec(latinDigits(s).replace(/٬/g, ",").replace(/٫/g, ".").replace(/٪/g, "%").replace(/−/g, "-"));
  if (!m) return null;
  const [, open, s1, before, s2, digits, exp, after, close] = m;
  if (!!open !== !!close || (s1 && s2) || (open && (s1 || s2)) || (before && after)) return null;
  const size = Number(digits.replace(/,/g, "") + (exp ?? ""));
  if (!Number.isFinite(size)) return null;
  const percent = after === "%";
  const value = (open || s1 === "-" || s2 === "-" ? -1 : 1) * (percent ? Number((size / 100).toPrecision(15)) : size);
  return { value, unit: percent ? "%" : moneyName(before ?? after ?? ""), plain: /^-?\d+(\.\d+)?$/.test(s) };
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل|ابريل|إبريل", "مايو", "يونيو|يونية", "يوليو|يولية", "أغسطس|اغسطس", "سبتمبر", "أكتوبر|اكتوبر", "نوفمبر", "ديسمبر"].map((m) => new RegExp(`^(?:${m})$`));
const monthNo = (s: string) => {
  const i = MONTHS.indexOf(s.slice(0, 3).toLowerCase());
  if (i >= 0 && /^[a-z]+$/i.test(s)) return i + 1;
  return AR_MONTHS.findIndex((r) => r.test(s)) + 1;
};
const TIME = "(?:[ T](\\d{1,2}):(\\d{2})(?::(\\d{2})(?:\\.\\d+)?)?(?: ?(am|pm))?)?";
const YMD = new RegExp(`^(\\d{4})([-/.])(\\d{1,2})\\2(\\d{1,2})${TIME}$`, "i");
const DMY = new RegExp(`^(\\d{1,2})([-/.])(\\d{1,2})\\2(\\d{4})${TIME}$`, "i");
const D_MON_Y = new RegExp(`^(\\d{1,2})[ -]([^\\d\\s,-]+)[ ,-]+(\\d{4})${TIME}$`, "i");
const MON_D_Y = new RegExp(`^([^\\d\\s,-]+) (\\d{1,2}),? (\\d{4})${TIME}$`, "i");

function makeDate(y: number, m: number, d: number, time: (string | undefined)[]): Date | null {
  let h = Number(time[0] ?? 0);
  const half = time[3]?.toLowerCase();
  if (half && (h < 1 || h > 12)) return null;
  if (half) h = (h % 12) + (half === "pm" ? 12 : 0);
  const at = new Date(Date.UTC(y, m - 1, d, h, Number(time[1] ?? 0), Number(time[2] ?? 0)));
  return y >= 1900 && y <= 2100 && at.getUTCMonth() === m - 1 && at.getUTCDate() === d && at.getUTCHours() === h ? at : null;
}

/** `both` is the month-first reading when the text allows both; `first` is the only order that fits. */
export function readDate(text: string): Day | null {
  if (!HAS_DIGIT.test(text)) return null;
  const s = latinDigits(text);
  let m = YMD.exec(s);
  if (m) {
    const value = makeDate(+m[1], +m[3], +m[4], m.slice(5));
    return value && { value, plain: text === showDate(value) };
  }
  m = DMY.exec(s);
  if (m) {
    const day = makeDate(+m[4], +m[3], +m[1], m.slice(5));
    const month = makeDate(+m[4], +m[1], +m[3], m.slice(5));
    if (day && month && m[1] !== m[3] && +m[1] !== +m[3]) return { value: day, both: month, plain: false };
    const value = day ?? month;
    return value && { value, plain: false, first: +m[1] === +m[3] ? undefined : day ? "day" : "month" };
  }
  m = D_MON_Y.exec(s);
  if (m && monthNo(m[2])) {
    const value = makeDate(+m[3], monthNo(m[2]), +m[1], m.slice(4));
    return value && { value, plain: false };
  }
  m = MON_D_Y.exec(s);
  if (m && monthNo(m[1])) {
    const value = makeDate(+m[3], monthNo(m[1]), +m[2], m.slice(4));
    return value && { value, plain: false };
  }
  return null;
}

export const isTime = (d: Date) => d.getUTCFullYear() < 1901;
export function showDate(d: Date): string {
  const iso = d.toISOString();
  const clock = iso.slice(11, d.getUTCSeconds() ? 19 : 16);
  if (isTime(d)) return clock;
  return iso.slice(0, 10) + (clock === "00:00" ? "" : ` ${clock}`);
}
export const show = (v: Raw): string => (v === null ? "" : v instanceof Date ? showDate(v) : String(v));

/** The same Arabic word typed in different ways: hamzas, taa marbuta, alef maqsura, diacritics, tatweel. */
const plainArabic = (s: string) =>
  s.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");

const isBlank = (v: Raw) => v === null || (typeof v === "string" && tidy(v) === "");
const meansBlank = (s: string) => BLANK.has(s.toLowerCase());

/** The row with the column names: the first one that is about as wide as the table and is all text. */
export function findHeader(rows: Raw[][]): number {
  const wide = rows.slice(0, 40).map((r) => r.filter((v) => !isBlank(v)).length);
  const usual = [...wide].sort((a, b) => b - a)[Math.floor(wide.length / 4)] ?? 0;
  for (let i = 0; i < Math.min(10, rows.length - 1); i++) {
    if (wide[i] >= Math.max(1, usual * 0.6) && rows[i].every((v) => v === null || typeof v === "string")) return i;
  }
  return Math.max(0, wide.findIndex((n) => n > 0));
}

const add = (list: [string, string][], from: string, to: string) => {
  if (list.length < 3 && !list.some(([f]) => f === from)) list.push([from, to]);
};
const keep = (list: string[], s: string) => {
  if (list.length < 3 && !list.includes(s)) list.push(s);
};

export function study(sheet: Sheet, headerRow?: number): Study {
  const header = headerRow ?? findHeader(sheet.rows);
  const names = (sheet.rows[header] ?? []).map((v) => tidy(show(v)));
  const original = sheet.rows.slice(header + 1);
  let body = original;
  const changes: Study["changes"] = [];
  const notes: Note[] = [];
  const questions: Study["questions"] = [];

  let width = names.length;
  while (width && !names[width - 1]) width--;
  const named = width;
  let uneven = 0;
  for (const r of body) {
    let last = r.length;
    while (last && isBlank(r[last - 1])) last--;
    if (last > named || (sheet.csv && r.length < named && last > 0)) uneven++;
    if (last > width) width = last;
  }
  if (sheet.csv && uneven) notes.push({ kind: "uneven", count: uneven, examples: [] });

  const above = sheet.rows.slice(0, header).filter((r) => r.some((v) => !isBlank(v)));
  if (above.length) changes.push({ id: "above", step: "above", count: above.length, examples: above.slice(0, 2).map((r) => [r.filter((v) => !isBlank(v)).map(show).join(" "), ""]), usual: true });

  // Merged cells hold their value in the first cell only; every row it covers should have it.
  const mergedCount: { count: number; examples: [string, string][] } = { count: 0, examples: [] };
  for (const [top, left, bottom, right] of sheet.merged) {
    if (top <= header) continue;
    const value = sheet.rows[top]?.[left] ?? null;
    if (value === null || bottom === top) continue;
    mergedCount.count += bottom - top;
    add(mergedCount.examples, "", show(value));
    if (body === original) body = original.map((r) => [...r]);
    for (let r = top + 1; r <= bottom; r++) for (let c = left; c <= right; c++) if (body[r - header - 1]) body[r - header - 1][c] = c === left ? value : null;
  }
  if (mergedCount.count) changes.push({ id: "merged", step: "merged", ...mergedCount, usual: true });

  const emptyRows = new Set<number>();
  body.forEach((r, i) => {
    if (r.every(isBlank)) emptyRows.add(i);
  });
  let last = body.length - 1;
  while (last >= 0 && emptyRows.has(last)) last--;
  // Empty lines after the data aren't a change anyone needs to hear about.
  const inside = [...emptyRows].filter((i) => i < last).length;
  if (inside) changes.push({ id: "emptyRows", step: "emptyRows", count: inside, examples: [], usual: true });
  let total = -1;
  if (last > 0) {
    const first = body[last].find((v) => !isBlank(v));
    if (typeof first === "string" && TOTAL.test(tidy(first))) {
      total = last;
      changes.push({ id: "total", step: "total", count: 1, examples: [[body[last].filter((v) => !isBlank(v)).map(show).join(" · "), ""]], usual: true });
    }
  }

  const columns: Column[] = [];
  const nameFixes: [string, string][] = [];
  let nameCount = 0;
  let emptyColumns = 0;
  const used = new Set(names.map((n) => n.toLowerCase()).filter(Boolean));
  const taken = new Set<string>();
  let idColumn = -1;
  const rowCount = body.length - emptyRows.size - (total >= 0 ? 1 : 0);

  for (let c = 0; c < width; c++) {
    let name = names[c] || `Column ${c + 1}`;
    if (taken.has(name.toLowerCase())) {
      let n = 2;
      while (taken.has(`${name} (${n})`.toLowerCase()) || used.has(`${name} (${n})`.toLowerCase())) n++;
      name = `${name} (${n})`;
    }
    taken.add(name.toLowerCase());

    const spaces = { count: 0, examples: [] as [string, string][] };
    const blanks = { count: 0, examples: [] as [string, string][] };
    const texts: string[] = [];
    let filled = 0;
    let typedNumbers = 0;
    let typedDates = 0;
    let lowDays = 0;
    let broken = 0;
    let code = false;
    const values: number[] = [];
    for (let r = 0; r < body.length; r++) {
      if (emptyRows.has(r) || r === total) continue;
      const v = body[r][c] ?? null;
      if (isBlank(v)) continue;
      if (typeof v === "string") {
        const s = tidy(v);
        if (meansBlank(s)) {
          blanks.count++;
          add(blanks.examples, s, "");
          continue;
        }
        if (s !== v) {
          spaces.count++;
          add(spaces.examples, v, s);
        }
        if (/^\+?0\d+$|^\+\d{7,}$|^\d{16,}$/.test(latinDigits(s))) code = true;
        if (s.includes("\uFFFD")) broken++;
        texts.push(s);
      } else if (typeof v === "number") {
        typedNumbers++;
        values.push(v);
      } else if (v instanceof Date) {
        typedDates++;
        if (v.getUTCDate() <= 12) lowDays++;
      }
      filled++;
    }

    const empty = filled === 0 && !names[c];
    if (empty) emptyColumns++;
    else if (sheet.rows[header][c] !== name) {
      nameCount++;
      add(nameFixes, show(sheet.rows[header][c] ?? null), name);
    }

    const nums = texts.map(readNumber);
    const days = texts.map(readDate);
    const numCount = nums.filter(Boolean).length;
    const dayCount = days.filter(Boolean).length;
    const units = new Set(nums.flatMap((n) => (n ? [n.unit] : [])));
    const money = [...units].filter((u) => u && u !== "%");
    const mixedUnits = money.length > 1 || (units.has("%") && (money.length > 0 || units.has("") || typedNumbers > 0));

    let type: Type = "text";
    if (filled && !code && (typedNumbers + numCount) / filled >= 0.8) type = mixedUnits ? "text" : "number";
    else if (filled && (typedDates + dayCount) / filled >= 0.8) type = "date";
    if (mixedUnits && !code && numCount / Math.max(1, filled) >= 0.8) notes.push({ kind: "currencies", column: name, count: numCount, examples: [...new Map(nums.map((n, i) => [n?.unit, texts[i]] as const)).entries()].filter(([u]) => u !== undefined).map(([, s]) => s).slice(0, 3) });

    const col: Column = { name, type, code, empty, same: new Map(), sameArabic: new Map() };
    const column = names[c] || name;
    if (spaces.count) changes.push({ id: `spaces:${c}`, step: "spaces", column, ...spaces, usual: true });
    if (blanks.count) changes.push({ id: `blanks:${c}`, step: "blanks", column, ...blanks, usual: true });

    if (type === "number") {
      const fix = { count: 0, examples: [] as [string, string][] };
      const odd = { count: 0, examples: [] as string[] };
      nums.forEach((n, i) => {
        if (!n) {
          odd.count++;
          keep(odd.examples, texts[i]);
          return;
        }
        values.push(n.value);
        if (sheet.csv && n.plain) return;
        fix.count++;
        add(fix.examples, texts[i], n.unit === "%" ? `${n.value} (${Number((n.value * 100).toPrecision(12))}%)` : String(n.value));
      });
      if (fix.count) changes.push({ id: `numbers:${c}`, step: "numbers", column, ...fix, usual: true });
      if (odd.count) notes.push({ kind: "notNumbers", column: name, ...odd });
      const far = extremes(values);
      if (far.length) notes.push({ kind: "extreme", column: name, count: far.length, examples: far.slice(-3).map(String) });
    }

    if (type === "date") {
      const only = { day: 0, month: 0 };
      let both = 0;
      let example = "";
      days.forEach((d, i) => {
        if (d?.first) only[d.first]++;
        if (d?.both) {
          both++;
          example ||= texts[i];
        }
      });
      if (both) {
        if (only.day && !only.month) col.order = "day";
        else if (only.month && !only.day) col.order = "month";
        else questions.push({ column: c, name, count: both, example });
      }
      const fix = { count: 0, examples: [] as [string, string][] };
      const odd = { count: 0, examples: [] as string[] };
      // One example that shows the order first, then the others.
      const list = days.map((d, i) => [d, texts[i]] as const);
      for (const [d, s] of [...list.filter(([d]) => d?.first).slice(0, 1), ...list]) {
        if (d && !(sheet.csv && d.plain)) add(fix.examples, s, showDate(col.order === "month" && d.both ? d.both : d.value));
      }
      for (const [d, s] of list) {
        if (!d) {
          odd.count++;
          keep(odd.examples, s);
        } else if (!(sheet.csv && d.plain)) fix.count++;
      }
      if (fix.count) changes.push({ id: `dates:${c}`, step: "dates", column, ...fix, order: both ? col.order : undefined, usual: true });
      if (odd.count) notes.push({ kind: "notDates", column: name, ...odd });
      // Excel reads 03/04 in the computer's own order and leaves 24/07 as text. Both in one column means some days and months were swapped.
      const left = days.filter((d) => d?.first).length;
      if (typedDates >= 3 && lowDays === typedDates && left > 0) notes.push({ kind: "swapped", column: name, count: typedDates, examples: texts.filter((_, i) => days[i]?.first).slice(0, 1) });
    }

    if (type === "text" && !code) {
      const counts = new Map<string, number>();
      for (const s of texts) counts.set(s, (counts.get(s) ?? 0) + 1);
      if (counts.size <= Math.max(50, filled * 0.5)) {
        col.same = oneSpelling(counts, (s) => s.toLowerCase().replace(/\s+/g, " "));
        const merged = new Map<string, number>();
        for (const [s, n] of counts) {
          const to = col.same.get(s) ?? s;
          merged.set(to, (merged.get(to) ?? 0) + n);
        }
        col.sameArabic = oneSpelling(merged, (s) => plainArabic(s.toLowerCase().replace(/\s+/g, " ")));
        for (const [step, map, from] of [["spelling", col.same, counts], ["arabic", col.sameArabic, merged]] as const) {
          if (!map.size) continue;
          const examples: [string, string][] = [];
          let count = 0;
          for (const [s, to] of map) {
            count += from.get(s) ?? 0;
            add(examples, s, to);
          }
          changes.push({ id: `${step}:${c}`, step, column, count, examples, usual: step === "spelling" });
        }
      }
    }
    if (code) notes.push({ kind: "kept", column: name, count: filled, examples: texts.filter((s) => /^\+?0\d+$|^\+\d{7,}$|^\d{16,}$/.test(latinDigits(s))).slice(0, 1) });
    if (broken) notes.push({ kind: "broken", column: name, count: broken, examples: texts.filter((s) => s.includes("\uFFFD")).slice(0, 2) });
    const missing = rowCount - filled;
    if (!empty && rowCount && missing / rowCount >= 0.05) notes.push({ kind: "missing", column: name, count: missing, share: missing / rowCount, examples: [] });
    if (idColumn < 0 && ID_NAME.test(name) && filled >= rowCount * 0.95 && type !== "date") idColumn = c;
    columns.push(col);
  }
  if (nameCount) changes.push({ id: "names", step: "names", count: nameCount, examples: nameFixes, usual: true });
  if (emptyColumns) changes.push({ id: "emptyColumns", step: "emptyColumns", count: emptyColumns, examples: [], usual: true });

  return { sheet, header, original, body, columns, changes, questions, notes, emptyRows, total, idColumn };
}

/** From each spelling to the most common one. On a tie, the one that is neither all small nor all capital letters. */
function oneSpelling(counts: Map<string, number>, key: (s: string) => string): Map<string, string> {
  const groups = new Map<string, string[]>();
  for (const s of counts.keys()) {
    const k = key(s);
    const g = groups.get(k);
    if (g) g.push(s);
    else groups.set(k, [s]);
  }
  const shape = (s: string) => (s !== s.toLowerCase() && s !== s.toUpperCase() ? 1 : 0);
  const out = new Map<string, string>();
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    const best = [...g].sort((a, b) => counts.get(b)! - counts.get(a)! || shape(b) - shape(a))[0];
    for (const s of g) if (s !== best) out.set(s, best);
  }
  return out;
}

/** Far outside the middle half and far from the median, so a normal long tail isn't called wrong. */
function extremes(values: number[]): number[] {
  if (values.length < 12) return [];
  const v = Float64Array.from(values).sort();
  const at = (q: number) => v[Math.floor((v.length - 1) * q)];
  const [q1, mid, q3] = [at(0.25), at(0.5), at(0.75)];
  const middle = q3 - q1;
  if (!middle) return [];
  return [...v.filter((x) => (x < q1 - 3 * middle || x > q3 + 3 * middle) && Math.abs(x - mid) > 5 * Math.max(Math.abs(mid), middle))];
}

export type Cleaned = {
  names: string[];
  rows: Raw[][];
  /** Same shape as rows: what a CSV should show when it differs from the value (a plain "149.50" stays as typed). */
  asTyped: (string | undefined)[][];
  formats: (string | undefined)[];
  changes: Change[];
  questions: Question[];
  notes: Note[];
  removed: number;
  /** Rows that changed most visibly, with the old value of each changed cell. */
  preview: { row: number; cells: { now: string; was?: string }[] }[];
};

export function apply(s: Study, choices: Choices): Cleaned {
  const done = (id: string, usual = true) => choices.done[id] ?? usual;
  const usualOf = new Map(s.changes.map((c) => [c.id, c.usual]));
  const doing = (id: string) => usualOf.has(id) && done(id, usualOf.get(id));
  const has = (step: Step) => s.columns.map((_, c) => doing(`${step}:${c}`));
  const [spaces, blanks, numbers, dates, spelling, arabic] = (["spaces", "blanks", "numbers", "dates", "spelling", "arabic"] as const).map(has);
  const kept = s.columns.map((_, c) => c).filter((c) => !(s.columns[c].empty && doing("emptyColumns")));
  const order = s.columns.map((col, c) => col.order ?? choices.order[c]);
  const open = new Set(s.questions.filter((q) => !choices.order[q.column] || choices.order[q.column] === "leave").map((q) => q.column));

  const body = doing("merged") ? s.body : s.original;

  const cell = (raw: Raw, c: number): Raw => {
    if (typeof raw !== "string") return raw;
    const text = tidy(raw);
    if (!text) return null;
    if (meansBlank(text)) return blanks[c] ? null : spaces[c] ? text : raw;
    const col = s.columns[c];
    if (col.type === "number") {
      const n = readNumber(text);
      if (n && (numbers[c] || (s.sheet.csv && n.plain))) return n.value;
    } else if (col.type === "date" && !open.has(c)) {
      const d = readDate(text);
      if (d && (dates[c] || (s.sheet.csv && d.plain))) return order[c] === "month" && d.both ? d.both : d.value;
    }
    let out = spaces[c] ? text : raw;
    if (spelling[c]) out = col.same.get(text) ?? out;
    if (arabic[c]) out = col.sameArabic.get(col.same.get(text) ?? text) ?? out;
    return out;
  };

  const rows: Raw[][] = [];
  const asTyped: Cleaned["asTyped"] = [];
  const from: number[] = [];
  const seen = new Set<string>();
  const dropEmpty = !usualOf.has("emptyRows") || doing("emptyRows");
  let lastFull = s.body.length - 1;
  while (lastFull >= 0 && s.emptyRows.has(lastFull)) lastFull--;
  let copies = 0;
  let copyExample = "";
  const dropCopies = done("duplicates", s.idColumn >= 0);
  body.forEach((r, i) => {
    if (i > lastFull || (s.emptyRows.has(i) && dropEmpty) || (i === s.total && doing("total"))) return;
    const out = kept.map((c) => cell(r[c] ?? null, c));
    if (!s.emptyRows.has(i)) {
      const key = out.map((v) => (v === null ? "" : `${typeof v}${v instanceof Date ? v.getTime() : v}`)).join("\u0001");
      if (seen.has(key)) {
        copies++;
        copyExample ||= out.filter((v) => v !== null).map(show).join(" · ");
        if (dropCopies) return;
      }
      seen.add(key);
    }
    rows.push(out);
    from.push(i);
    asTyped.push(kept.map((c, k) => (s.sheet.csv && typeof out[k] === "number" && typeof r[c] === "string" && readNumber(tidy(r[c]))?.plain ? tidy(r[c]) : undefined)));
  });

  const changes: Change[] = s.changes.filter((c) => !(c.step === "dates" && open.has(Number(c.id.split(":")[1])))).map((c) => {
    // The examples of a column whose order was a question follow the answer.
    const n = Number(c.id.split(":")[1]);
    const examples = c.step === "dates" && order[n] === "month" ? c.examples.map(([f]): [string, string] => {
      const d = readDate(f)!;
      return [f, showDate(d.both ?? d.value)];
    }) : c.examples;
    return { ...c, examples, on: done(c.id, c.usual) };
  });
  if (copies) changes.push({ id: "duplicates", step: "duplicates", count: copies, examples: [[copyExample, ""]], usual: s.idColumn >= 0, on: dropCopies });

  const notes = [...s.notes];
  const idAt = kept.indexOf(s.idColumn);
  if (idAt >= 0) {
    const times = new Map<string, number>();
    for (const r of rows) if (r[idAt] !== null) times.set(show(r[idAt]), (times.get(show(r[idAt])) ?? 0) + 1);
    const again = [...times].filter(([, n]) => n > 1);
    // An ID that repeats all the time is a customer or product code, not the row's own ID.
    if (again.length && (dropCopies || !copies) && times.size >= rows.length * 0.9) notes.push({ kind: "repeatedId", column: s.columns[s.idColumn].name, count: again.length, examples: again.slice(0, 3).map(([v]) => v) });
  }

  const names = kept.map((c) => (doing("names") || !usualOf.has("names") ? s.columns[c].name : show(s.sheet.rows[s.header][c] ?? null)));
  const formats = kept.map((c) => s.sheet.formats[c] ?? (s.changes.find((x) => x.id === `numbers:${c}`)?.examples[0]?.[1].endsWith("%)") ? "0.##%" : undefined));

  const preview: Cleaned["preview"] = [];
  const shown = new Set<string>();
  // First the rows that show a kind of change not seen yet, so eight rows tell the whole story.
  const scan = Math.min(rows.length, 5000);
  for (const pass of [0, 1]) {
    for (let k = 0; k < scan && preview.length < 8; k++) {
      if (preview.some((p) => p.row === from[k] + s.header + 2)) continue;
      const fresh: string[] = [];
      const cells = rows[k].map((v, j) => {
        const raw = s.original[from[k]][kept[j]] ?? null;
        const typedSame = s.sheet.csv && typeof raw === "string" && (asTyped[k][j] === raw || show(v) === raw);
        const same = typedSame || (typeof raw === typeof v && show(raw) === show(v)) || (isBlank(raw) && v === null);
        if (same) return { now: asTyped[k][j] ?? show(v) };
        fresh.push(`${j}:${typeof v}`);
        return { now: asTyped[k][j] ?? show(v), was: show(raw) };
      });
      if (pass === 0 ? fresh.some((f) => !shown.has(f)) : preview.length < 5) {
        fresh.forEach((f) => shown.add(f));
        preview.push({ row: from[k] + s.header + 2, cells });
      }
    }
  }
  preview.sort((a, b) => a.row - b.row);

  return { names, rows, asTyped, formats, changes, questions: s.questions.map((q) => ({ ...q, answer: choices.order[q.column] })), notes, removed: s.body.slice(0, lastFull + 1).length - rows.length, preview };
}
