"use client";

import { useActionState, useEffect, useRef, useState, startTransition } from "react";
import Markdown from "@/components/notes/Markdown";
import { toWebp } from "@/lib/to-webp";
import { deleteNote, saveNote, uploadNoteImage, type SaveState } from "@/app/admin/notes/actions";

/*
 * Note editor on /admin/notes/[id]: Markdown on the left, live preview on the right (tabs on phones).
 * Fields are controlled, so saving never clears what you typed. Ctrl/Cmd+S saves.
 */

type Props = {
  note: { id: string; title: string; summary: string; body: string; tags: string; status: "draft" | "published"; slug?: string };
};

const initial: SaveState = { status: "idle" };

const input =
  "w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight placeholder:text-dust focus:border-feather focus:outline-none";

export default function NoteEditor({ note }: Props) {
  const [title, setTitle] = useState(note.title === "Untitled" ? "" : note.title);
  const [summary, setSummary] = useState(note.summary);
  const [tags, setTags] = useState(note.tags);
  const [body, setBody] = useState(note.body);
  const [status, setStatus] = useState(note.status);
  const [slug, setSlug] = useState(note.slug);
  const [view, setView] = useState<"write" | "preview">("write");
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>();
  const [state, action, pending] = useActionState(saveNote, initial);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Apply the result of a save to the local status.
  const [seenAt, setSeenAt] = useState<number>();
  if (state.status === "ok" && state.at !== seenAt) {
    setSeenAt(state.at);
    setDirty(false);
    if (state.slug) setSlug(state.slug);
    if (state.noteStatus) setStatus(state.noteStatus);
  }

  const submit = (intent: "save" | "publish" | "unpublish") => {
    const fd = new FormData();
    fd.set("id", note.id);
    fd.set("title", title);
    fd.set("summary", summary);
    fd.set("tags", tags);
    fd.set("body", body);
    fd.set("intent", intent);
    startTransition(() => action(fd));
  };

  // Ctrl/Cmd+S saves; warn before leaving with unsaved changes.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        submitRef.current("save");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setDirty(true);
  };

  /** Wraps the selection (or inserts a placeholder) with Markdown syntax. */
  const wrap = (before: string, after = "", placeholder = "") => {
    const el = textarea.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = body.slice(s, e) || placeholder;
    const next = body.slice(0, s) + before + selected + after + body.slice(e);
    edit(setBody)(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };
  const linePrefix = (prefix: string) => {
    const el = textarea.current;
    if (!el) return;
    const s = body.lastIndexOf("\n", el.selectionStart - 1) + 1;
    edit(setBody)(body.slice(0, s) + prefix + body.slice(s));
    requestAnimationFrame(() => el.focus());
  };

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError(undefined);
    try {
      const fd = new FormData();
      fd.set("id", note.id);
      fd.set("image", file.type === "image/gif" ? file : await toWebp(file));
      const res = await uploadNoteImage(fd);
      if (res.error || !res.url) {
        setUploadError(res.error ?? "Upload failed.");
        return;
      }
      const alt = file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ");
      wrap(`\n![${alt}](${res.url})\n`);
    } catch {
      setUploadError("Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  };

  const tool = "rounded-lg px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-night-raised hover:text-starlight";
  const words = body.split(/\s+/).filter(Boolean).length;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            status === "published" ? "bg-feather-deep/40 text-feather-soft" : "bg-night-raised text-dim"
          }`}
        >
          {status === "published" ? "Live" : "Draft"}
        </span>
        {status === "published" && slug && (
          <a href={`/notes/${slug}`} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
            /notes/{slug} <span aria-hidden>↗</span>
          </a>
        )}
        <span className="text-dim" aria-live="polite">
          {pending
            ? "Saving…"
            : state.status === "error"
              ? ""
              : dirty
                ? "Unsaved changes"
                : state.status === "ok"
                  ? `Saved ${new Date(state.at!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                  : ""}
        </span>
      </div>
      {state.status === "error" && (
        <p role="alert" className="mt-4 rounded-xl border border-[#f3a8a8]/40 bg-[#f3a8a8]/10 px-4 py-3 text-sm text-[#f3c4c4]">
          {state.message}
        </p>
      )}

      <div className="mt-6 grid gap-4">
        <label className="grid gap-1.5">
          <span className="text-sm text-muted">Title</span>
          <input dir="auto" value={title} onChange={(e) => edit(setTitle)(e.target.value)} placeholder="What the note is about" className={`${input} font-serif text-xl`} maxLength={120} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm text-muted">
            Summary <span className="text-dim">(one or two sentences for cards, search and sharing)</span>
          </span>
          <textarea dir="auto" value={summary} onChange={(e) => edit(setSummary)(e.target.value)} rows={2} maxLength={280} className={input} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm text-muted">
            Tags <span className="text-dim">(comma separated, up to 6: e.g. power bi, teaching, sql)</span>
          </span>
          <input dir="auto" value={tags} onChange={(e) => edit(setTags)(e.target.value)} className={input} />
        </label>
      </div>

      <div className="mt-8 ml-auto flex w-fit rounded-full border border-line p-0.5 lg:hidden">
        {(["write", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={`rounded-full px-3 py-1 text-xs capitalize ${view === v ? "bg-night-raised text-starlight" : "text-dim"}`}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1 overflow-x-auto lg:mt-8 border-b border-line pb-2 [&>button]:shrink-0">
        <button type="button" className={tool} onClick={() => linePrefix("## ")} title="Heading">
          H2
        </button>
        <button type="button" className={tool} onClick={() => linePrefix("### ")} title="Smaller heading">
          H3
        </button>
        <button type="button" className={`${tool} font-semibold`} onClick={() => wrap("**", "**", "bold")} title="Bold">
          B
        </button>
        <button type="button" className={`${tool} italic`} onClick={() => wrap("_", "_", "italic")} title="Italic">
          I
        </button>
        <button type="button" className={tool} onClick={() => wrap("[", "](https://)", "link text")} title="Link">
          Link
        </button>
        <button type="button" className={tool} onClick={() => linePrefix("- ")} title="List">
          List
        </button>
        <button type="button" className={tool} onClick={() => linePrefix("> ")} title="Quote">
          Quote
        </button>
        <button type="button" className={`${tool} font-mono`} onClick={() => wrap("\n```sql\n", "\n```\n", "SELECT 1;")} title="Code block">
          {"</>"}
        </button>
        <button type="button" className={tool} onClick={() => fileInput.current?.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "Image"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
      </div>
      {uploadError && (
        <p role="alert" className="mt-2 text-sm text-[#f3c4c4]">
          {uploadError}
        </p>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <label className={view === "write" ? "block" : "hidden lg:block"}>
          <span className="sr-only">Note body (Markdown)</span>
          <textarea
            ref={textarea}
            dir="auto"
            value={body}
            onChange={(e) => edit(setBody)(e.target.value)}
            onPaste={(e) => {
              const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
              if (f) {
                e.preventDefault();
                upload(f);
              }
            }}
            onDrop={(e) => {
              const f = [...e.dataTransfer.files].find((x) => x.type.startsWith("image/"));
              if (f) {
                e.preventDefault();
                upload(f);
              }
            }}
            placeholder={"Write in Markdown.\n\n## A heading\n\nA paragraph with **bold** and a [link](https://…).\n\nPaste or drop an image to upload it."}
            className={`${input} min-h-[60vh] resize-y font-mono text-[15px] leading-relaxed`}
          />
          <span className="mt-1.5 block text-xs text-dim">
            {words} words · about {Math.max(1, Math.round(words / 220))} min read
          </span>
        </label>
        <div className={`${view === "preview" ? "block" : "hidden lg:block"} min-h-[60vh] rounded-xl border border-line px-5 py-4`} aria-label="Preview">
          {title && <h2 className="mb-6 font-serif text-3xl font-semibold tracking-tight" dir="auto">{title}</h2>}
          {body.trim() ? <Markdown>{body}</Markdown> : <p className="text-dim">The preview shows here.</p>}
        </div>
      </div>

      <div className="sticky bottom-0 mt-8 flex items-center gap-2 border-t sm:gap-3 border-line bg-night/95 py-4 backdrop-blur">
        <button
          type="button"
          onClick={() => submit("save")}
          disabled={pending}
          className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-starlight transition-colors hover:border-feather disabled:opacity-60 sm:px-5"
        >
          {status === "published" ? "Save" : "Save draft"}
        </button>
        <button
          type="button"
          onClick={() => submit("publish")}
          disabled={pending}
          className="rounded-full bg-feather-deep px-4 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather disabled:opacity-60 sm:px-5"
        >
          {status === "published" ? "Update live" : "Publish"}
        </button>
        {status === "published" && (
          <button type="button" onClick={() => submit("unpublish")} disabled={pending} className="rounded-full px-2 py-2.5 text-sm text-muted hover:text-starlight sm:px-4">
            Unpublish
          </button>
        )}
        <form
          action={deleteNote}
          className="ml-auto"
          onSubmit={(e) => {
            if (!confirm("Delete this note and its images for good?")) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={note.id} />
          <button className="rounded-full px-2 py-2.5 text-sm text-[#f3a8a8] hover:bg-[#f3a8a8]/10 sm:px-4">Delete</button>
        </form>
      </div>
    </div>
  );
}
