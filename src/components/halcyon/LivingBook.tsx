"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { draw, reach, type Sheet } from "@/lib/halcyon/fold";
import { parse, type BookTitle, type Chapter, type Lang, type SceneId, type Word } from "@/lib/halcyon/manuscript";
import PixelScene from "./PixelScene";

/*
 * The novel. The Arabic edition is the default and opens from the right; the English one opens from the left.
 * Text is cut into pages in the browser, for the size of the book on this screen. On an upright phone or tablet it shows one page at a time.
 * A page is turned like paper: pull it by a corner (or, by touch, from anywhere) and it folds after the finger. The buttons and keys play the same fold.
 * Until a chapter is published, the book only says true things about itself.
 */
const FACTS: { scene: SceneId; en: string; ar: string }[] = [
  { scene: "desert", en: "The first chapter is being written.", ar: "الفصل الأول قيد الكتابة." },
  { scene: "city", en: "It will be told one chapter at a time, a new one every month.", ar: "ستُروى فصلًا بعد فصل، فصلٌ جديد كل شهر." },
  { scene: "fire", en: "In Arabic and in English.", ar: "بالعربية وبالإنجليزية." },
];
const SAY = {
  ar: { open: "افتح الكتاب", resume: "أكمل القراءة", next: "اقلب الصفحة", back: "الصفحة السابقة", close: "أغلق الكتاب", chapter: "الفصل", more: "بقية الفصل قريبًا." },
  en: { open: "Open the book", resume: "Continue reading", next: "Turn the page", back: "Page back", close: "Close the book", chapter: "Chapter", more: "The rest of this chapter is coming." },
};

/** Printed under the title of a chapter whose English isn't the author's. */
const AUTO = "Automatic translation by AI. The author wrote this chapter in Arabic; this English is not their own.";

type Para = { words: Word[]; cont: boolean; as?: "verse" | "head" } | "star";
const cls = (cont: boolean, as?: "verse" | "head") => (as ? `hc-${as}` : cont ? "hc-cont" : "");
/** Where a page begins: the chapter, and how many of its words come before. It holds for any screen size. */
type Place = { c: number; w: number };
type Page =
  | { k: "text"; paras: Para[]; head?: { n: number; title: string; auto?: boolean }; folio: number; at: Place }
  | { k: "scene"; id: SceneId }
  | { k: "fact"; i: number }
  | { k: "more" }
  | { k: "blank" };

const num = (n: number, l: Lang) => n.toLocaleString(l === "ar" ? "ar-EG" : "en-US", { useGrouping: false });

/** "3 pages left in this chapter". An excerpt isn't the whole chapter, so it doesn't say so. */
function left(n: number, l: Lang, excerpt: boolean) {
  if (l === "en") return (n ? `${n} ${n === 1 ? "page" : "pages"} left` : "Last page") + (excerpt ? "" : n ? " in this chapter" : " of this chapter");
  const t = n === 0 ? "الصفحة الأخيرة" : n === 1 ? "بقيت صفحة واحدة" : n === 2 ? "بقيت صفحتان" : `بقيت ${num(n, l)} ${n % 100 >= 3 && n % 100 <= 10 ? "صفحات" : "صفحة"}`;
  return excerpt ? t : `${t} ${n ? "في هذا الفصل" : "من هذا الفصل"}`;
}

/** The page to go back to, or 0 if that chapter is gone. */
function find(pages: Page[], p: Place) {
  return Math.max(0, pages.findLastIndex((q) => q.k === "text" && q.at.c === p.c && q.at.w <= p.w));
}

/** Fills pages the size of `box` with the text of the chapters. */
function layout(box: HTMLElement, chapters: Chapter[], lang: Lang, single: boolean): Page[] {
  const pages: Page[] = [];
  let folio = 0;
  let paras: Para[] = [];
  let chapter = 0;
  let seen = 0;
  let start = 0;
  let head: { n: number; title: string; auto?: boolean } | undefined;
  const full = () => box.scrollHeight > box.clientHeight + 1;
  const flush = (more = false) => {
    // A heading never stays alone at the foot of a page.
    const last = paras[paras.length - 1];
    const carry = more && paras.length > 1 && last !== "star" && last.as === "head" ? last : null;
    if (carry) paras.pop();
    if (paras.length || head) pages.push({ k: "text", paras, head, folio: ++folio, at: { c: chapter, w: start } });
    start = seen - (carry ? carry.words.length : 0);
    paras = [];
    head = undefined;
    box.replaceChildren();
    if (carry) {
      const p = document.createElement("p");
      p.className = "hc-head";
      box.append(p);
      write(p, carry.words);
      paras.push(carry);
    }
  };
  const write = (p: HTMLElement, words: Word[]) => {
    p.replaceChildren(...runs(words).flatMap((r, i) => {
      const e = document.createElement(r.b ? "b" : r.i ? "i" : "span");
      e.textContent = r.t;
      return i ? [" ", e] : [e];
    }));
  };
  for (const c of chapters) {
    const text = c[lang];
    if (!text) continue;
    if (!single && pages.length % 2) pages.push({ k: "blank" });
    pages.push({ k: "scene", id: c.scene });
    chapter = c.number;
    seen = start = 0;
    const auto = lang === "en" && c.autoEn;
    head = { n: c.number, title: text.title, auto };
    const h = document.createElement("h2");
    const s = document.createElement("small");
    s.textContent = `${SAY[lang].chapter} ${num(c.number, lang)}`;
    h.append(s, text.title);
    box.append(h);
    if (auto) {
      const p = document.createElement("p");
      p.className = "hc-auto";
      p.textContent = AUTO;
      box.append(p);
    }
    for (const b of parse(text.body)) {
      if (b.k === "scene") {
        flush();
        pages.push({ k: "scene", id: b.id });
        continue;
      }
      const p = document.createElement("p");
      if (b.k === "star") {
        p.className = "hc-star";
        p.textContent = "✦";
        box.append(p);
        if (full()) flush();
        else paras.push("star");
        continue;
      }
      let words = b.words;
      let cont = false;
      while (words.length) {
        const q = document.createElement("p");
        q.className = cls(cont, b.as);
        box.append(q);
        write(q, words);
        if (!full()) {
          paras.push({ words, cont, as: b.as });
          seen += words.length;
          break;
        }
        // A line of verse or a heading goes to the next page whole.
        if (b.as && paras.length) {
          flush(true);
          continue;
        }
        let [lo, hi] = [0, words.length - 1];
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          write(q, words.slice(0, mid));
          if (full()) hi = mid - 1;
          else lo = mid;
        }
        // A word that doesn't even fit an empty page is placed anyway, so this always moves on.
        if (!lo && !paras.length && !head) lo = 1;
        if (lo) paras.push({ words: words.slice(0, lo), cont, as: b.as });
        seen += lo;
        words = words.slice(lo);
        cont ||= lo > 0;
        flush(true);
      }
    }
    flush();
    if (c.excerpt) pages.push({ k: "more" });
  }
  if (!single && pages.length % 2) pages.push({ k: "blank" });
  return pages;
}
function runs(words: Word[]) {
  const out: Word[] = [];
  for (const w of words) {
    const l = out[out.length - 1];
    if (l && l.b === w.b && l.i === w.i) l.t += ` ${w.t}`;
    else out.push({ ...w });
  }
  return out;
}

function Face({ page, lang }: { page?: Page; lang: Lang }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  if (!page || page.k === "blank") return null;
  if (page.k === "scene") return <PixelScene id={page.id} />;
  if (page.k === "more")
    return (
      <p className="hc-soonpage" lang={lang} dir={dir}>
        {SAY[lang].more}
      </p>
    );
  if (page.k === "fact") {
    const f = FACTS[page.i];
    const other = lang === "ar" ? "en" : "ar";
    return (
      <div className="hc-text">
        <p lang={lang} dir={dir}>{f[lang]}</p>
        <svg viewBox="0 0 120 14" aria-hidden>
          <path d="M2 7H46M74 7H118M60 1L66 7L60 13L54 7ZM50 7L46 4V10ZM70 7L74 4V10Z" />
        </svg>
        <p lang={other} dir={other === "ar" ? "rtl" : "ltr"}>{f[other]}</p>
      </div>
    );
  }
  return (
    <>
      <div className="hc-prose" lang={lang} dir={dir}>
        {page.head && (
          <h2>
            <small>{`${SAY[lang].chapter} ${num(page.head.n, lang)}`}</small>
            {page.head.title}
          </h2>
        )}
        {page.head?.auto && <p className="hc-auto">{AUTO}</p>}
        {page.paras.map((p, i) =>
          p === "star" ? (
            <p key={i} className="hc-star">✦</p>
          ) : (
            <p key={i} className={cls(p.cont, p.as) || undefined}>
              {runs(p.words).map((r, k) => {
                const T = r.b ? "b" : r.i ? "i" : "span";
                return <T key={k}>{k ? ` ${r.t}` : r.t}</T>;
              })}
            </p>
          ),
        )}
      </div>
      <span className="hc-folio">{num(page.folio, lang)}</span>
    </>
  );
}

/** The sheet being turned: where its corner is now, where it lies flat, and where it ends up. */
type Turn = { d: 1 | -1; sheet: Sheet; at: [number, number]; from: number; to: number; busy: boolean };
/** A finger or mouse button that is down on the book. */
type Grab = { id: number; x: number; y: number; d?: 1 | -1; top: boolean; pulled: boolean; ends?: boolean; u: number; t: number; speed: number };
const CORNERS = [[1, true], [1, false], [-1, true], [-1, false]] as const;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const PHONE = "(max-width: 1100px) and (orientation: portrait)";
const onPhone = (f: () => void) => {
  const m = matchMedia(PHONE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

export default function LivingBook({ title, cover, chapters, start = "ar", remember = false }: { title: BookTitle; cover?: string; chapters: Chapter[]; start?: Lang; remember?: boolean }) {
  const [lang, setLang] = useState<Lang>(start);
  const [open, setOpen] = useState(false);
  const single = useSyncExternalStore(onPhone, () => matchMedia(PHONE).matches, () => false);
  const choose = (l: Lang) => {
    setLang(l);
    setOpen(false);
  };
  return (
    <>
      <h1 className="sr-only">{title.en || "The novel"}</h1>
      <Edition key={`${lang}${single}`} lang={lang} single={single} title={title} cover={cover} chapters={chapters.filter((c) => c[lang])} open={open} setOpen={setOpen} remember={remember}>
        <div className="hc-edition" role="group" aria-label="Edition">
          <button type="button" lang="ar" aria-pressed={lang === "ar"} onClick={() => choose("ar")}>العربية</button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => choose("en")}>English</button>
        </div>
      </Edition>
    </>
  );
}

type EditionProps = { lang: Lang; single: boolean; title: BookTitle; cover?: string; chapters: Chapter[]; open: boolean; setOpen: (o: boolean) => void; remember: boolean; children: React.ReactNode };

function Edition({ lang, single, title, cover, chapters, open, setOpen, remember, children }: EditionProps) {
  const facts: Page[] = FACTS.flatMap((f, i) => [{ k: "scene", id: f.scene }, { k: "fact", i }]);
  const [cut, setCut] = useState<Page[] | null>(null);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const leaves = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const frontShade = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const backShade = useRef<HTMLDivElement>(null);
  const live = useRef<Turn | null>(null);
  const grab = useRef<Grab | null>(null);
  const frame = useRef(0);
  const measure = useRef<HTMLDivElement>(null);
  const place = useRef<Place | null>(null);
  const shelf = `halcyon-novel-${lang}`;
  const rtl = lang === "ar";
  const say = SAY[lang];
  const pages = chapters.length ? (cut ?? []) : facts;
  const spreads = single ? pages.length : Math.ceil(pages.length / 2);
  const here = Math.min(at, Math.max(0, spreads - 1));

  // Cut the text into pages, and again whenever the book changes size.
  useEffect(() => {
    const box = measure.current;
    if (!box || !chapters.length) return;
    if (remember)
      try {
        const p = JSON.parse(localStorage.getItem(shelf) ?? "null");
        if (Number.isInteger(p?.c) && Number.isInteger(p?.w)) place.current = p;
      } catch {}
    let size = "";
    const go = () => {
      const now = `${box.clientWidth}x${box.clientHeight}`;
      if (now === size || !box.clientWidth) return;
      size = now;
      const next = layout(box, chapters, lang, single);
      setCut(next);
      if (place.current) {
        const p = find(next, place.current);
        setAt(single ? p : p >> 1);
      }
      box.replaceChildren();
    };
    const watch = new ResizeObserver(go);
    void document.fonts.load(`20px ${getComputedStyle(box).fontFamily}`, "أب ab").catch(() => {}).then(() => watch.observe(box));
    return () => watch.disconnect();
  }, [chapters, lang, single, remember, shelf]);

  /** Goes to a spread and keeps the place, in this browser only. */
  function put(s: number) {
    setAt(s);
    const p = (single ? [pages[s]] : pages.slice(s * 2, s * 2 + 2)).find((q) => q?.k === "text");
    if (p?.k === "text") place.current = p.at;
    else if (!s) place.current = null;
    if (!remember) return;
    try {
      if (s && place.current) localStorage.setItem(shelf, JSON.stringify(place.current));
      else if (!s) localStorage.removeItem(shelf);
    } catch {}
  }
  /** Lays the drawing over the sheet, straight on the elements: this runs on every frame. */
  function paint() {
    const t = live.current;
    if (!t || !front.current || !frontShade.current || !under.current || !flap.current || !back.current || !backShade.current) return;
    draw({ front: front.current, frontShade: frontShade.current, under: under.current, flap: flap.current, back: back.current, backShade: backShade.current }, t.sheet, t.at[0], t.at[1], single);
  }
  const repaint = useEffectEvent(paint);
  useLayoutEffect(() => repaint(), [turn]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Takes hold of the next or previous sheet by its top or bottom corner. */
  function lift(d: 1 | -1, top: boolean) {
    const box = leaves.current;
    if (!box || here + d < 0 || here + d >= spreads) return null;
    cancelAnimationFrame(frame.current);
    const [w, h] = [box.clientWidth, box.clientHeight];
    // With one page at a time, going back brings the last sheet in again from over the spine.
    const over = single && d < 0;
    const ahead = rtl ? -1 : 1;
    const t: Turn = { d, sheet: { w, h, top, dir: over || d > 0 ? ahead : (-ahead as 1 | -1) }, at: [over ? -w : w, top ? 0 : h], from: over ? -w : w, to: over ? w : -w, busy: false };
    live.current = t;
    setTurn({ from: here, to: here + d });
    return t;
  }
  /** Lets the sheet fall to `u`, its corner rising a little on the way. */
  function fall(t: Turn, u: number, ms: number, rise: number, done?: () => void) {
    const [u0, v0] = t.at;
    const v1 = t.sheet.top ? 0 : t.sheet.h;
    let began = 0;
    cancelAnimationFrame(frame.current);
    const step = (now: number) => {
      began ||= now;
      const k = Math.min(1, Math.max(0, (now - began) / ms));
      const e = rise ? k * k * (3 - 2 * k) : 1 - (1 - k) ** 3;
      const up = Math.sin(Math.PI * e) * rise * t.sheet.h * (t.sheet.top ? 1 : -1);
      t.at = k < 1 ? reach(t.sheet, u0 + (u - u0) * e, v0 + (v1 - v0) * e + up) : [u, v1];
      paint();
      if (k < 1) frame.current = requestAnimationFrame(step);
      else done?.();
    };
    frame.current = requestAnimationFrame(step);
  }
  const drop = () => {
    live.current = null;
    setTurn(null);
  };
  /** Finishes the turn from wherever the sheet is, or lays it back. */
  function settle(t: Turn, on: boolean, rise = 0) {
    t.busy = true;
    if (on) put(here + t.d);
    const u = on ? t.to : t.from;
    if (still()) return drop();
    const far = Math.abs(u - t.at[0]) / (2 * t.sheet.w);
    fall(t, u, rise ? 950 : 220 + 480 * far, rise, drop);
  }
  function go(d: 1 | -1, top = false) {
    if (live.current?.busy || grab.current) return;
    if (here + d < 0) return setOpen(false);
    const t = live.current?.d === d ? live.current : lift(d, top);
    if (t) settle(t, true, 0.13);
  }

  /** Under the mouse, a corner lifts a little to show that it can be pulled. */
  function peel(d: 1 | -1, top: boolean) {
    if (live.current || grab.current || still()) return;
    const t = lift(d, top);
    if (!t) return;
    const w = t.sheet.w;
    const v = top ? w * 0.09 : t.sheet.h - w * 0.09;
    let began = 0;
    const [u0, v0] = t.at;
    const u1 = t.from - Math.sign(t.from) * w * 0.13;
    const step = (now: number) => {
      began ||= now;
      const e = 1 - (1 - Math.min(1, Math.max(0, (now - began) / 260))) ** 3;
      t.at = reach(t.sheet, u0 + (u1 - u0) * e, v0 + (v - v0) * e);
      paint();
      if (e < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }
  function unpeel() {
    const t = live.current;
    if (t && !t.busy && !grab.current) settle(t, false);
  }

  function hold(e: React.PointerEvent, d?: 1 | -1, corner = false) {
    if (!open || grab.current || live.current?.busy || e.button) return;
    // With a mouse the words can still be selected; the paper around them can be pulled.
    if (!d && e.pointerType === "mouse" && e.target instanceof Element && e.target.closest(".hc-prose *, .hc-text p")) return;
    const box = leaves.current?.getBoundingClientRect();
    if (!box) return;
    if (e.pointerType === "mouse") e.preventDefault();
    const top = corner && live.current ? live.current.sheet.top : e.clientY < box.top + box.height / 2;
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, d, top, pulled: false, u: 0, t: e.timeStamp, speed: 0 };
    leaves.current?.setPointerCapture(e.pointerId);
  }
  function pull(e: React.PointerEvent) {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - g.x, e.clientY - g.y];
    const ahead = rtl ? 1 : -1;
    if (!g.pulled) {
      if (g.d ? Math.hypot(dx, dy) < 5 : Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
      g.pulled = true;
      g.d ??= Math.sign(dx) === ahead ? 1 : -1;
      if (live.current?.d !== g.d && !lift(g.d, g.top)) g.ends = true;
    }
    const along = dx * ahead * (g.d ?? 1);
    const dt = e.timeStamp - g.t;
    if (dt > 0) g.speed = g.speed * 0.4 + ((along - g.u) / dt) * 0.6;
    [g.u, g.t] = [along, e.timeStamp];
    const t = live.current;
    const box = leaves.current?.getBoundingClientRect();
    if (!t || g.ends || !box) return;
    cancelAnimationFrame(frame.current);
    const { w, h, top, dir } = t.sheet;
    // How far the finger was from the spine: a pull that starts mid-page still brings the corner to the spine with it.
    const start = dir > 0 ? g.x - box.left - (rtl ? w : 0) : box.left + (rtl ? w : 0) - g.x;
    const v = (top ? 0 : h) + dy;
    t.at = t.from > 0 ? reach(t.sheet, w - along * (start > 0 ? w / Math.max(start, w * 0.4) : 1), v) : reach(t.sheet, -w + (along * 2 * w) / Math.max(w - start, w * 0.5), v);
    paint();
  }
  function release(e: React.PointerEvent, gone = false) {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    grab.current = null;
    const t = live.current;
    if (!g.pulled) {
      if (g.d && !gone) go(g.d, g.top);
      return;
    }
    if (g.ends) {
      if (!gone && (g.d ?? 1) < 0 && !here && g.u > 45) setOpen(false);
      return;
    }
    if (!t) return;
    const speed = e.timeStamp - g.t > 90 ? 0 : g.speed;
    const done = Math.abs(t.from - t.at[0]) / (2 * t.sheet.w);
    settle(t, !gone && (speed > 0.3 || (done > 0.22 && speed > -0.3)));
  }

  // The arrow keys turn pages wherever the focus is; the one that goes forward also opens the book.
  const key = useEffectEvent((e: KeyboardEvent) => {
    if ((e.key !== "ArrowRight" && e.key !== "ArrowLeft") || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
    const d = (e.key === "ArrowRight") === rtl ? -1 : 1;
    if (open) go(d);
    else if (d > 0) setOpen(true);
  });
  useEffect(() => {
    const on = (e: KeyboardEvent) => key(e);
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);

  // How much of this chapter is still ahead of what is open now.
  const seenTo = pages.slice(0, single ? here + 1 : here * 2 + 2);
  const nowText = seenTo.findLast((p) => p.k === "text") ?? pages.find((p) => p.k === "text");
  const now = nowText?.k === "text" ? nowText.at.c : undefined;
  const ahead = pages.slice(seenTo.length).filter((p) => p.k === "text" && p.at.c === now).length;
  const openSay = here ? say.resume : say.open;

  // `a` is the page you read first, `b` the one facing it.
  const a = (s: number) => (single ? undefined : pages[s * 2]);
  const b = (s: number) => pages[single ? s : s * 2 + 1];
  const lo = turn ? Math.min(turn.from, turn.to) : here;
  const hi = turn ? Math.max(turn.from, turn.to) : here;
  const mirrored = turn && turn.to < turn.from && !single;
  const l = rtl ? "ar" : undefined;
  return (
    <div
      className={`hc-desk ${open ? "hc-isopen" : ""} ${rtl ? "hc-rtl" : ""} ${single ? "hc-single" : ""} ${cover ? "hc-pictured" : ""}`}
    >
      <div className="hc-tome">
        <div ref={leaves} className="hc-leaves" inert={!open} aria-live="polite" onPointerDown={(e) => hold(e)} onPointerMove={pull} onPointerUp={(e) => release(e)} onPointerCancel={(e) => release(e, true)}>
          <div className="hc-page hc-pl">{open && <Face page={a(lo)} lang={lang} />}</div>
          <div className="hc-page hc-pr">
            {open && <Face page={b(hi)} lang={lang} />}
            <div ref={measure} className="hc-prose hc-measure" lang={lang} dir={rtl ? "rtl" : "ltr"} aria-hidden />
          </div>
          {turn && (
            <div className={`hc-sheet ${mirrored ? "hc-mirrored" : ""}`} aria-hidden>
              <div ref={under} className="hc-under" />
              <div ref={front} className={`hc-page ${mirrored ? "hc-pl" : "hc-pr"}`}>
                <Face page={mirrored ? a(turn.from) : b(lo)} lang={lang} />
                <div ref={frontShade} className="hc-shade" />
              </div>
              <div ref={flap} className="hc-flap">
                <div ref={back} className={`hc-page ${mirrored ? "hc-pr" : "hc-pl"}`}>
                  <Face page={mirrored ? b(turn.to) : a(hi)} lang={lang} />
                  <div ref={backShade} className="hc-shade" />
                </div>
              </div>
            </div>
          )}
          {open &&
            CORNERS.filter(([d]) => (d > 0 ? here < spreads - 1 : true)).map(([d, top]) => (
              <div
                key={`${d}${top}`}
                className={`hc-corner ${d > 0 ? "hc-ahead" : "hc-behind"} ${top ? "hc-top" : ""}`}
                onPointerDown={(e) => {
                  hold(e, d, true);
                  e.stopPropagation();
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && peel(d, top)}
                onPointerLeave={(e) => e.pointerType === "mouse" && unpeel()}
              />
            ))}
        </div>
        <button type="button" className="hc-cover" onClick={() => setOpen(true)} disabled={open} aria-label={title[lang] ? `${openSay}: ${title[lang]}` : openSay} lang={l}>
          {cover ? (
            // The title is part of the picture. Served from our own database, already shrunk.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" draggable={false} />
          ) : (
            <>
          <svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden>
            <path d="M16 16H284V384H16ZM26 26H274V374H26ZM26 86L86 26M214 26L274 86M26 314L86 374M214 374L274 314M26 66L66 26M234 26L274 66M26 334L66 374M234 374L274 334" />
            <path d="M150 92L172 138L220 122L204 170L250 192L204 214L220 262L172 246L150 292L128 246L80 262L96 214L50 192L96 170L80 122L128 138Z" />
            <path d="M150 122L164 158L198 144L184 178L220 192L184 206L198 240L164 226L150 262L136 226L102 240L116 206L80 192L116 178L102 144L136 158Z" />
            <circle cx="150" cy="192" r="20" />
          </svg>
          <span lang="ar">{title.ar || "الرواية"}</span>
          <span>{title.en || "The novel"}</span>
            </>
          )}
        </button>
      </div>
      <div className="hc-turns" dir={rtl ? "rtl" : "ltr"}>
        {open ? (
          <>
            <button type="button" lang={l} onClick={() => go(-1)}>{here ? say.back : say.close}</button>
            {chapters.length > 1 && (
              <select
                aria-label={say.chapter}
                lang={l}
                value={Math.max(0, pages.slice(0, single ? here + 1 : here * 2 + 2).filter((p) => p.k === "text" && p.head).length - 1)}
                onChange={(e) => {
                  const p = pages.flatMap((q, i) => (q.k === "text" && q.head ? [i] : []))[Number(e.target.value)];
                  put(single ? p : p >> 1);
                }}
              >
                {chapters.map((c, i) => (
                  <option key={c.number} value={i}>{`${say.chapter} ${num(c.number, lang)}`}</option>
                ))}
              </select>
            )}
            <button type="button" lang={l} onClick={() => go(1)} disabled={here >= spreads - 1}>{say.next}</button>
            {now !== undefined && <p className="hc-left" lang={l}>{left(ahead, lang, chapters.find((c) => c.number === now)?.excerpt ?? false)}</p>}
          </>
        ) : (
          <button type="button" lang={l} onClick={() => setOpen(true)}>{openSay}</button>
        )}
      </div>
      {children}
    </div>
  );
}
