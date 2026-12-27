/*
 * The text format of a chapter, shared by the book, the admin editor and the file import. Plain text with four marks:
 * an empty line starts a new paragraph, **bold**, _italic_, and a line of its own with
 *   ### text   a heading inside the chapter
 *   > text     a line of verse; lines next to each other stay separate lines
 *   ***        a break between two scenes
 *   ::desert:: a full page with a moving picture (desert, city or fire)
 *   ::end::    where the public excerpt stops
 */
export const SCENE_IDS = ["desert", "city", "fire"] as const;
export type SceneId = (typeof SCENE_IDS)[number];
export type Lang = "ar" | "en";
export const END = "::end::";

/** What the public book receives. A language is missing until its text exists. */
/** autoEn: the English is an automatic translation, not the author's; the book says so above the text. */
export type Chapter = { number: number; scene: SceneId; excerpt: boolean; autoEn?: boolean } & { [L in Lang]?: { title: string; body: string } };
export type BookTitle = { ar: string; en: string };

export type Word = { t: string; b: boolean; i: boolean };
/** `as` is for paragraphs that aren't plain prose. */
export type Block = { k: "p"; words: Word[]; as?: "verse" | "head" } | { k: "star" } | { k: "scene"; id: SceneId };

export function parse(body: string): Block[] {
  const out: Block[] = [];
  // Headings and lines of verse stand alone, whatever is next to them.
  body = body.replace(/\r/g, "").replace(/^[ \t]*(#{1,6} .*|>.*)$/gm, "\n$1\n");
  for (const raw of body.replace(/\r/g, "").split(/\n\s*\n|\n(?=(?:\*\*\*|::\w+::)\s*(?:\n|$))|(?<=^(?:\*\*\*|::\w+::)\s*)\n/m)) {
    let s = raw.trim();
    if (!s || s === END) continue;
    const as = /^#{1,6} /.test(s) ? "head" : s.startsWith(">") ? "verse" : undefined;
    if (as) s = s.replace(/^(#{1,6} |>\s*)/, "");
    if (/^\*\s?\*\s?\*$/.test(s)) out.push({ k: "star" });
    else {
      const id = SCENE_IDS.find((x) => s === `::${x}::`);
      if (id) out.push({ k: "scene", id });
      else {
        let b = false;
        let i = false;
        const words: Word[] = [];
        for (const w of s.split(/\s+/)) {
          let t = w;
          if (t.startsWith("**")) [b, t] = [true, t.slice(2)];
          if (t.startsWith("_")) [i, t] = [true, t.slice(1)];
          const endB = b && /\*\*([^\p{L}\p{N}]*)$/u.test(t);
          if (endB) t = t.replace(/\*\*([^\p{L}\p{N}]*)$/u, "$1");
          const endI = i && /_([^\p{L}\p{N}]*)$/u.test(t);
          if (endI) t = t.replace(/_([^\p{L}\p{N}]*)$/u, "$1");
          if (t) words.push({ t, b, i });
          if (endB) b = false;
          if (endI) i = false;
        }
        if (words.length) out.push({ k: "p", words, ...(as ? { as } : {}) });
      }
    }
  }
  return out;
}

/** Only the part before the excerpt mark. Used on the server, so the rest never leaves it. */
export function excerptOf(body: string) {
  const at = body.indexOf(END);
  return at < 0 ? "" : body.slice(0, at).trim();
}

export function langOf(text: string): Lang {
  const ar = (text.match(/[\u0600-\u06ff]/g) ?? []).length;
  const en = (text.match(/[a-z]/gi) ?? []).length;
  return ar >= en ? "ar" : "en";
}
export const countWords = (s: string) => s.replace(/::\w+::|\*{2,3}|^[ \t]*(#+ |>)/gm, " ").split(/\s+/).filter(Boolean).length;
