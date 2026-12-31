"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Mark from "@/components/Mark";
import ThemeToggle from "@/components/ThemeToggle";
import { LINKS, isCurrent } from "@/components/nav/links";

const ROW = 60; // px, the height of one link; the thread is drawn on the same grid
const X = [14, 26, 10, 22, 14]; // where each star sits across the 36px column

/** The phone menu: a full screen of large links on one thread. A native modal dialog, so focus and Escape just work. */
export default function PhoneMenu({ onSearch, email }: { onSearch: () => void; email: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    if (!el.open) el.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 768px)");
    const shut = () => wide.matches && el.close();
    wide.addEventListener("change", shut);
    return () => {
      root.style.overflow = before;
      wide.removeEventListener("change", shut);
    };
  }, [open]);

  const close = () => dialog.current?.close();

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 pl-2 text-sm text-starlight"
      >
        <Lines />
        Menu
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        className="nav-sheet m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-night-deep text-starlight"
      >
        {open ? <Sheet close={close} onSearch={onSearch} email={email} /> : null}
      </dialog>
    </div>
  );
}

function Lines({ cross = false }: { cross?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d={cross ? "M5 5l10 10M15 5L5 15" : "M3 7h14M3 13h14"} />
    </svg>
  );
}

function Sheet({ close, onSearch, email }: { close: () => void; onSearch: () => void; email: string }) {
  const path = usePathname() ?? "";
  const points = X.map((x, i) => `${x},${ROW / 2 + i * ROW}`).join(" ");
  const small = "flex min-h-11 w-full items-center text-left text-base text-muted";
  return (
    <div className="flex min-h-full flex-col px-[max(5vw,16px)] pb-[calc(env(safe-area-inset-bottom)+20px)] pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between py-4">
        <Link href="/" onClick={close} aria-label="Hozaifa Moustafa, home" className="flex min-h-11 items-center gap-3">
          <Mark size={36} className="rounded-lg" />
          <span className="font-serif text-lg font-semibold tracking-tight">Hozaifa Moustafa</span>
        </Link>
        <button type="button" onClick={close} className="inline-flex min-h-11 items-center gap-2 pl-2 text-sm">
          <Lines cross />
          Close
        </button>
      </div>

      <nav aria-label="Main" className="relative mt-4">
        <svg aria-hidden width="36" height={ROW * LINKS.length} className="absolute left-0 top-0 overflow-visible">
          <polyline points={points} pathLength={1} className="nav-thread fill-none stroke-dust" strokeWidth="1.2" />
          {LINKS.map((l, i) => {
            const here = isCurrent(path, l.href);
            return <circle key={l.href} cx={X[i]} cy={ROW / 2 + i * ROW} r={here ? 6 : 4} className={here ? "fill-feather-soft" : "fill-starlight"} />;
          })}
        </svg>
        <ul>
          {LINKS.map((l, i) => (
            <li key={l.href} className="nav-row" style={{ "--i": i } as React.CSSProperties}>
              <Link
                href={l.href}
                onClick={close}
                aria-current={isCurrent(path, l.href) ? "page" : undefined}
                className="flex items-center pl-14 font-serif text-[2rem] font-semibold leading-none tracking-tight aria-[current=page]:text-feather-soft"
                style={{ height: ROW }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ul className="mb-6 mt-6 grid grid-cols-2 gap-x-6 border-t border-line pt-4">
        <li>
          <Link href="/showcase" onClick={close} className={small}>
            Student projects
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              close();
              onSearch();
            }}
            className={small}
          >
            Search or ask
          </button>
        </li>
        <li>
          <a href={`mailto:${email}`} className={small}>
            Email me
          </a>
        </li>
        <li>
          <ThemeToggle row />
        </li>
      </ul>

      <Link
        href="/start"
        onClick={close}
        className="mt-auto flex min-h-12 items-center justify-center rounded-full bg-feather-deep px-6 text-base font-semibold text-on-accent hover:bg-feather"
      >
        Start a project
      </Link>
    </div>
  );
}
