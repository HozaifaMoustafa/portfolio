/*
 * Wikimedia's public feed of changes, read straight from the visitor's browser (no key, no account).
 * Only edits to Wikipedia articles are kept. User names, page titles and comments are dropped here,
 * as the project's own pipeline does.
 */

export const LANES = [
  { code: "en", name: "English" },
  { code: "de", name: "German" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" },
  { code: "it", name: "Italian" },
  { code: "ar", name: "Arabic" },
  { code: "arz", name: "Egyptian Arabic" },
  { code: "", name: "All others" },
] as const;

export type Edit = { id: string; lang: string; lane: number; bot: boolean; bytes: number; url: string | null };

const FEED = "https://stream.wikimedia.org/v2/stream/recentchange";
const whole = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : null);

/** One line of the feed as an edit, or null when it is something else. The feed is outside data, so every field is checked. */
export function readEdit(line: string): Edit | null {
  let e;
  try {
    e = JSON.parse(line);
  } catch {
    return null;
  }
  if (e?.namespace !== 0 || (e.type !== "edit" && e.type !== "new")) return null;
  const lang = /^([a-z][a-z-]{1,15})\.wikipedia\.org$/.exec(String(e.server_name))?.[1];
  if (!lang) return null;
  const known = LANES.findIndex((l) => l.code === lang);
  const rev = whole(e.revision?.new);
  return {
    id: `${lang}-${rev ?? String(e.meta?.id)}`,
    lang,
    lane: known >= 0 ? known : LANES.length - 1,
    bot: e.bot === true,
    bytes: (whole(e.length?.new) ?? 0) - (whole(e.length?.old) ?? 0),
    url: rev === null ? null : `https://${lang}.wikipedia.org/w/index.php?diff=${rev}`,
  };
}

/** Opens the feed. The browser reconnects by itself after a short break; `onDown` hears about each one. */
export function openFeed(onEdit: (e: Edit) => void, onUp: () => void, onDown: () => void) {
  const source = new EventSource(FEED);
  source.onopen = onUp;
  source.onerror = onDown;
  source.onmessage = (m) => {
    const e = readEdit(m.data);
    if (e) onEdit(e);
  };
  return () => source.close();
}

// Wikipedia's own codes that aren't the language's standard code.
const NAMES: Record<string, string> = { simple: "Simple English", als: "Alemannic", arz: "Egyptian Arabic", "zh-min-nan": "Min Nan", "zh-yue": "Cantonese", "be-tarask": "Belarusian (Taraškievica)" };

export function languageName(code: string) {
  if (NAMES[code]) return NAMES[code];
  try {
    return new Intl.DisplayNames("en", { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}
