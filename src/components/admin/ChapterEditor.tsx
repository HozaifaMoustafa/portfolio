"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { deleteChapter, saveChapter, type ChapterInput } from "@/app/admin/novel/actions";
import "@/app/halcyon/halcyon.css";
import { FONTS } from "@/components/halcyon/fonts";
import LivingBook from "@/components/halcyon/LivingBook";
import { countWords, END, langOf, type BookTitle, type Lang, type SceneId } from "@/lib/halcyon/manuscript";
import { readManuscript } from "@/lib/read-manuscript";
import { DropBox } from "./ChapterDrop";

/* Chapter editor on /admin/novel/[id]: one text per language, a real preview in the book, and who can read it. Ctrl/Cmd+S saves. */
const SCENE_NAME: Record<SceneId, string> = { desert: "Desert at night", city: "Old city at sunset", fire: "Campfire" };
const STATUS = [
  ["hidden", "Hidden", "Only you can see it."],
  ["excerpt", "Excerpt", "Readers get the part before the end mark."],
  ["full", "Full chapter", "Everyone can read all of it."],
] as const;
const field = "w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight placeholder:text-dust focus:border-feather focus:outline-none";
const tool = "rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-night-raised hover:text-starlight";

export default function ChapterEditor({ id, chapter, book, cover }: { id: string; chapter: ChapterInput; book: BookTitle; cover?: string }) {
  const [c, setC] = useState(chapter);
  const [live, setLive] = useState(chapter.status);
  const [lang, setLang] = useState<Lang>(chapter.ar.body || !chapter.en.body ? "ar" : "en");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const latest = useRef(c);
  const text = c[lang];

  const edit = (p: Partial<ChapterInput>) => {
    setC((o) => ({ ...o, ...p }));
    setDirty(true);
  };
  const write = (p: Partial<{ title: string; body: string }>) => edit({ [lang]: { ...text, ...p } });

  const save = useCallback(async () => {
    const sent = latest.current;
    setBusy(true);
    setError("");
    try {
      const r = await saveChapter(id, sent);
      if (r.error) setError(r.error);
      else {
        // Anything typed while it was saving is still unsaved.
        if (latest.current === sent) setDirty(false);
        setLive(r.status!);
        setNote(`Saved ${new Date(r.at!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      }
    } catch {
      setError("It wasn't saved. Check your connection and press Save again; your text is still here.");
    }
    setBusy(false);
  }, [id]);

  useEffect(() => {
    latest.current = c;
  }, [c]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [save]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** Goes through the browser's own typing, so Ctrl+Z undoes it like any other edit. */
  const type = (make: (sel: string) => string) => {
    const el = area.current!;
    el.focus();
    const s = make(el.value.slice(el.selectionStart, el.selectionEnd));
    if (!document.execCommand("insertText", false, s)) write({ body: el.value.slice(0, el.selectionStart) + s + el.value.slice(el.selectionEnd) });
  };
  const alone = (mark: string) => type((sel) => `${sel}\n\n${mark}\n\n`);

  async function take(f: File) {
    setReading(true);
    setError("");
    try {
      const m = await readManuscript(f);
      if (!m.body) throw new Error("No text was found in this file.");
      const l = langOf(m.body);
      if (!c[l].body.trim() || confirm(`Replace the ${l === "ar" ? "Arabic" : "English"} text of this chapter with “${f.name}”?`)) {
        edit({ [l]: { title: c[l].title || m.title, body: m.body } });
        setLang(l);
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setReading(false);
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end gap-4">
        <label className="grid w-28 gap-1.5 text-sm text-muted">
          Chapter
          <input type="number" min={0} max={999} value={Number.isNaN(c.number) ? "" : c.number} onChange={(e) => edit({ number: e.target.valueAsNumber })} className={field} />
        </label>
        <label className="grid min-w-52 gap-1.5 text-sm text-muted">
          Opening picture
          <select value={c.scene} onChange={(e) => edit({ scene: e.target.value as SceneId })} className={field}>
            {Object.entries(SCENE_NAME).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Language of the text" className="ml-auto flex rounded-full border border-line p-1">
          {(["ar", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`min-h-10 rounded-full px-5 text-sm font-medium ${lang === l ? "bg-night-raised text-starlight" : "text-dim hover:text-starlight"}`}>
              {l === "ar" ? "العربية" : "English"}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-6 grid gap-1.5 text-sm text-muted">
        Chapter title
        <input dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} value={text.title} maxLength={160} onChange={(e) => write({ title: e.target.value })} className={`${field} font-serif text-xl`} />
      </label>

      {lang === "en" && (
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm text-muted">
          <input type="checkbox" checked={Boolean(c.autoEn)} onChange={(e) => edit({ autoEn: e.target.checked })} className="size-4 accent-feather" />
          Tell readers this English is an automatic translation, not written by the author
        </label>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-1 border-b border-line pb-2" role="toolbar" aria-label="Text tools">
        <button type="button" className={`${tool} font-semibold`} onClick={() => type((s) => `**${s || "bold"}**`)}>Bold</button>
        <button type="button" className={`${tool} italic`} onClick={() => type((s) => `_${s || "italic"}_`)}>Italic</button>
        <button type="button" className={tool} onClick={() => type((s) => `\n\n### ${s || (lang === "ar" ? "عنوان" : "Heading")}\n\n`)}>Heading</button>
        <button type="button" className={tool} onClick={() => type((s) => (s || (lang === "ar" ? "بيت شعر" : "A line of verse")).replace(/^(?!>)(?=.)/gm, "> "))}>Verse</button>
        <button type="button" className={tool} onClick={() => alone("***")}>Scene break</button>
        <select
          aria-label="Insert a moving picture"
          value=""
          onChange={(e) => alone(`::${e.target.value}::`)}
          className={`${tool} bg-transparent`}
        >
          <option value="" disabled>Moving picture</option>
          {Object.entries(SCENE_NAME).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button type="button" className={tool} onClick={() => alone(END)}>End of excerpt</button>
        <span className="ml-auto text-xs text-dim">{countWords(text.body).toLocaleString("en")} words</span>
      </div>
      <textarea
        ref={area}
        aria-label={`Chapter text in ${lang === "ar" ? "Arabic" : "English"}`}
        dir={lang === "ar" ? "rtl" : "ltr"}
        lang={lang}
        value={text.body}
        onChange={(e) => write({ body: e.target.value })}
        onDrop={(e) => {
          const f = e.dataTransfer.files[0];
          if (!f) return;
          e.preventDefault();
          void take(f);
        }}
        placeholder={lang === "ar" ? "اكتب هنا، أو أفلت ملف الفصل فوق هذه المساحة. سطر فارغ يبدأ فقرة جديدة." : "Write here, or drop the chapter's file on this box. An empty line starts a new paragraph."}
        className={`${field} mt-3 min-h-[62vh] resize-y text-lg leading-loose`}
      />
      <div className="mt-4">
        <DropBox label="Replace this text from a file" busy={reading} onFile={(f) => void take(f)} />
      </div>

      <fieldset className="mt-8">
        <legend className="text-sm text-muted">Who can read it</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {STATUS.map(([k, name, what]) => (
            <label key={k} className={`cursor-pointer rounded-xl border px-4 py-3 focus-within:border-feather ${c.status === k ? "border-feather bg-feather-deep/20" : "border-line"}`}>
              <input type="radio" name="status" className="sr-only" checked={c.status === k} onChange={() => edit({ status: k })} />
              <span className="block font-medium">{name}</span>
              <span className="text-sm text-muted">{what}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="sticky bottom-0 mt-8 border-t border-line bg-night/95 py-4 backdrop-blur">
        {error && <p role="alert" className="mb-3 text-sm text-alert-soft">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void save()} disabled={busy} className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60">
            {c.status === live ? "Save" : c.status === "hidden" ? "Save and hide" : "Save and publish"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPreview(true);
              box.current?.showModal();
            }}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-starlight hover:border-feather"
          >
            See it in the book
          </button>
          <span className="text-sm text-dim" aria-live="polite">{busy ? "Saving…" : dirty ? "Unsaved changes" : note}</span>
          <form
            action={deleteChapter}
            className="ml-auto"
            onSubmit={(e) => {
              if (!confirm("Delete this chapter for good, in both languages?")) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={id} />
            <button className="rounded-full px-3 py-2.5 text-sm text-alert hover:bg-alert/10">Delete</button>
          </form>
        </div>
      </div>

      <dialog ref={box} onClose={() => setPreview(false)} aria-label="Preview in the book" className="m-0 h-dvh max-h-none w-screen max-w-none p-0">
        {preview && (
          <div className={`hc ${FONTS}`}>
            <button type="button" onClick={() => box.current?.close()} className="hc-btn fixed top-4 right-4 z-50">
              Back to editing
            </button>
            <div className="hc-novel">
              <LivingBook title={book} cover={cover} start={lang} chapters={[{ number: c.number || 0, scene: c.scene, excerpt: false, autoEn: c.autoEn, ...(c.ar.body.trim() ? { ar: c.ar } : {}), ...(c.en.body.trim() ? { en: c.en } : {}) }]} />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
