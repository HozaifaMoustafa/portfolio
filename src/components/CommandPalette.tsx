"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

/*
 * Jump anywhere, or ask: press "/" (or Ctrl/Cmd + K) on any page.
 * The list of pages comes from the server (see SitePalette) so no page content ships in the bundle.
 * Typing filters the pages; when Ask is on, the first option sends the text to /ask?q=…
 * Other parts of the page can open it with: window.dispatchEvent(new Event("open-palette")).
 */

export type PaletteItem = { title: string; href: string; hint: string };
type Option = PaletteItem & { ask?: boolean };

export const OPEN_PALETTE = "open-palette";

function typing(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export default function CommandPalette({ items, askOn }: { items: PaletteItem[]; askOn: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const options = useMemo<Option[]>(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = words.length
      ? items.filter((it) => words.every((w) => `${it.title} ${it.hint}`.toLowerCase().includes(w)))
      : items;
    const out: Option[] = hits.slice(0, 8);
    if (askOn && q.trim().length > 2) out.unshift({ title: `Ask: “${q.trim()}”`, href: `/ask?q=${encodeURIComponent(q.trim())}`, hint: "An AI answers from this site's pages", ask: true });
    return out;
  }, [q, items, askOn]);

  function open() {
    setQ("");
    setActive(0);
    if (!dialog.current?.open) dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  }

  function close() {
    dialog.current?.close();
  }

  function go(o: Option | undefined) {
    if (!o) return;
    close();
    router.push(o.href);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, open);
    };
  }, []);

  const activeId = options[active] ? `palette-opt-${active}` : undefined;

  return (
    <dialog
      ref={dialog}
      aria-label="Search the site or ask"
      onClick={(e) => e.target === dialog.current && close()}
      className="m-0 mx-auto mt-[12vh] w-[min(640px,calc(100vw-32px))] max-w-none rounded-3xl border border-line bg-night-raised p-0 text-starlight shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop:bg-night-deep/70 backdrop:backdrop-blur-sm print:hidden"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(options[active]);
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-dim">
            <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M13.5 13.5 18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value.slice(0, 300));
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, options.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            placeholder={askOn ? "Jump to a page, or ask about my work" : "Jump to a page"}
            className="min-h-14 w-full bg-transparent text-base text-starlight placeholder:text-dim"
            style={{ outline: "none" }}
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-xs text-dim sm:inline">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
          {options.map((o, i) => (
            <li
              key={o.href}
              id={`palette-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(o)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-2xl px-3 py-2 ${i === active ? "bg-feather/15" : ""}`}
            >
              <span className="min-w-0">
                <span className={`block truncate text-sm ${o.ask ? "font-medium text-feather-soft" : "text-starlight"}`}>{o.title}</span>
                <span className="block truncate text-xs text-dim">{o.hint}</span>
              </span>
              {i === active ? (
                <span aria-hidden className="shrink-0 text-xs text-dim">
                  Enter
                </span>
              ) : null}
            </li>
          ))}
          {options.length === 0 ? <li className="px-3 py-4 text-sm text-dim">Nothing matches. Try another word.</li> : null}
        </ul>
      </form>
    </dialog>
  );
}
