/*
 * The text format of a chapter, shared by the book, the admin editor and the file import. Plain text with four marks:
 * an empty line starts a new paragraph, **bold**, _italic_, and a line of its own with
 *   ***        a break between two scenes
 *   ::desert:: a full page with a moving picture (desert, city or fire)
 *   ::end::    where the public excerpt stops
 */
export const SCENE_IDS = ["desert", "city", "fire"] as const;
export type SceneId = (typeof SCENE_IDS)[number];
export type Lang = "ar" | "en";
export const END = "::end::";

/** What the public book receives. A language is missing until its text exists. */
export type Chapter = { number: number; scene: SceneId; excerpt: boolean } & { [L in Lang]?: { title: string; body: string } };
export type BookTitle = { ar: string; en: string };

export type Word = { t: string; b: boolean; i: boolean };
export type Block = { k: "p"; words: Word[] } | { k: "star" } | { k: "scene"; id: SceneId };

export function parse(body: string): Block[] {
  const out: Block[] = [];
  for (const raw of body.replace(/\r/g, "").split(/\n\s*\n|\n(?=(?:\*\*\*|::\w+::)\s*(?:\n|$))|(?<=^(?:\*\*\*|::\w+::)\s*)\n/m)) {
    const s = raw.trim();
    if (!s || s === END) continue;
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
        if (words.length) out.push({ k: "p", words });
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
export const countWords = (s: string) => s.replace(/::\w+::|\*{2,3}/g, " ").split(/\s+/).filter(Boolean).length;
