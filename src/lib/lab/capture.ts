/*
 * Inbox triage (/lab/inbox-triage): reads a dictated or typed line and pulls out its deadline and link.
 * A port of split_dictated() and parse_when() from personal-os (tools/_fomo.py), so the page and the
 * real tool understand a line the same way. Change both together. Dates are UTC midnights: no time zones.
 */

const DAY = 86_400_000;
const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const FULL = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTHS = new Map<string, number>([...FULL.map((m, i) => [m, i + 1] as const), ...FULL.map((m, i) => [m.slice(0, 3), i + 1] as const), ["sept", 9]]);
const MONTH_RE = [...MONTHS.keys()].sort((a, b) => b.length - a.length).join("|");

export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (t: number, n: number) => t + n * DAY;
export const daysBetween = (a: number, b: number) => Math.round((b - a) / DAY);
/** Today's date where the visitor is, as a UTC midnight. */
export const localToday = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

const weekday = (t: number) => (new Date(t).getUTCDay() + 6) % 7; // Monday is 0
const mod = (a: number, n: number) => ((a % n) + n) % n;
function safeDate(y: number, m: number, d: number): number | null {
  if (y < 100) return null;
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  return back.getUTCMonth() === m - 1 && back.getUTCDate() === d ? t : null;
}

export function parseWhen(text: string, today: number): number | null {
  const s = text
    .toLowerCase()
    .replace(/[,.]/g, " ")
    .trim()
    .replace(/\b(the|of|on|this|coming)\b/g, " ")
    .replace(/(\d+)(st|nd|rd|th)\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return null;
  let m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) return safeDate(+m[1], +m[2], +m[3]);
  m = s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/); // day/month/year
  if (m) return safeDate(+m[3], +m[2], +m[1]);
  if (/\btoday\b|\btonight\b/.test(s)) return today;
  if (/\btomorrow\b/.test(s)) return addDays(today, 1);
  m = s.match(/\bin (\d+|a|one|two|three|four) (day|days|week|weeks|month|months)\b/);
  if (m) {
    const n = /\d/.test(m[1]) ? +m[1] : { a: 1, one: 1, two: 2, three: 3, four: 4 }[m[1]]!;
    return addDays(today, n * (m[2].startsWith("week") ? 7 : m[2].startsWith("month") ? 30 : 1));
  }
  m = s.match(/\b(next )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
  if (m) {
    const target = WEEKDAYS.indexOf(m[2]);
    if (m[1]) return addDays(today, 7 - weekday(today) + target); // that day in the following week
    return addDays(today, mod(target - weekday(today), 7) || 7); // "friday": the coming one
  }
  let day: number, month: number, year: string | undefined;
  m = s.match(new RegExp(`\\b(\\d{1,2}) (${MONTH_RE})\\b(?: (\\d{4}))?`));
  if (m) [day, month, year] = [+m[1], MONTHS.get(m[2])!, m[3]];
  else {
    m = s.match(new RegExp(`\\b(${MONTH_RE}) (\\d{1,2})\\b(?: (\\d{4}))?`));
    if (!m) return null;
    [day, month, year] = [+m[2], MONTHS.get(m[1])!, m[3]];
  }
  if (year) return safeDate(+year, month, day);
  const y = new Date(today).getUTCFullYear();
  const candidate = safeDate(y, month, day);
  return candidate !== null && candidate < addDays(today, -31) ? safeDate(y + 1, month, day) : candidate; // "20 January" said in December
}

const TAIL = new Set(["is", "on", "at", "this", "next", "coming", "today", "tonight", "tomorrow", "in", "it's"]);
function dateWord(word: string) {
  const w = word.toLowerCase().replace(/^,+|,+$/g, "");
  return TAIL.has(w) || /^\d+$/.test(w) || MONTHS.has(w) || WEEKDAYS.includes(w) || /^\d{1,2}(st|nd|rd|th)$/.test(w);
}
const strip = (s: string, chars: string) => {
  let a = 0;
  let b = s.length;
  while (a < b && chars.includes(s[a])) a++;
  while (b > a && chars.includes(s[b - 1])) b--;
  return s.slice(a, b);
};

export type Captured = { text: string; due: number | null; link: string | null };

export function capture(raw: string, today: number): Captured {
  let t = raw.replaceAll("’", "'").replace(/\s+/g, " ").trim();
  for (;;) {
    const next = t.replace(/^(?:um+|uh+|erm|so|okay|ok|right|well|like|note to self)\b[,:\s]*/i, ""); // dictation fillers
    if (next === t) break;
    t = next;
  }
  t = strip(t, " -.;");
  let link: string | null = null;
  let m = t.match(/(https?:\/\/[^\s\]]+|www\.[^\s\]]+)/i);
  if (m) {
    link = m[1].replace(/[.,;)]+$/, "");
    if (/^www\./i.test(link)) link = `https://${link}`;
    t = strip(t.slice(0, m.index!) + t.slice(m.index! + m[0].length), " -,;").replace(/\s+/g, " ");
  }
  let due: number | null = null;
  m = t.match(/\b(?:due|by|deadline(?: is)?|before|until|closes?(?: on)?)\s+(.+)$/i);
  if (m) {
    due = parseWhen(m[1], today);
    if (due !== null) {
      const before = strip(t.slice(0, m.index!), " -,;");
      if (before) t = before;
      else {
        // "deadline 24 December for the scholarship essay": keep what follows the date
        const words = m[1].split(" ");
        for (let j = 1; j <= words.length; j++) {
          if (parseWhen(words.slice(0, j).join(" "), today) !== due) continue;
          let rest = words.slice(j);
          while (rest.length && ["for", "the", "-", ":", "to"].includes(rest[0].toLowerCase())) rest = rest.slice(1);
          t = strip(rest.join(" "), " -,;") || t;
          break;
        }
      }
    }
  }
  if (due === null) {
    // a date said at the end: "... is next thursday", "... on 14 January"
    const words = t.split(" ");
    let k = 0;
    for (let i = 1; i <= Math.min(3, words.length - 1); i++) {
      if (parseWhen(words.slice(-i).join(" "), today) !== null) {
        k = i;
        break;
      }
    }
    if (k) {
      while (k < words.length - 1 && dateWord(words[words.length - k - 1])) k++;
      due = parseWhen(words.slice(-k).join(" "), today);
      t = strip(words.slice(0, -k).join(" "), " -,;");
    }
  }
  t = t.replaceAll("[", "(").replaceAll("]", ")");
  return { text: t ? t[0].toUpperCase() + t.slice(1) : t, due, link };
}

export const SAMPLE_INBOX = `um the robotics society open day is next friday www.example.org/openday
Databases coursework due in 9 days
Everyone is learning Rust, should I?
Hackathon sign-up, closes on Sunday
Renew the library card
Online course bundle at a discount by tomorrow
Internship application due in 3 weeks
Watch that conference playlist`;
