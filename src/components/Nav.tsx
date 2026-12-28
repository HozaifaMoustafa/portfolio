"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";
import Mark from "@/components/Mark";
import ThemeToggle from "@/components/ThemeToggle";
import { OPEN_PALETTE } from "@/components/CommandPalette";

export const EMAIL = SITE.email;

const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE));

// On phones only the `phone` links fit in the bar; the rest sit behind "More".
// The button goes to /start: two questions, the closest projects, then the form. The plain contact section
// ("/#contact") stays on the home page, in the hero and in the footer.
const LINKS = [
  { href: "/work", label: "Work", phone: true },
  { href: "/notes", label: "Notes" },
  { href: "/lab", label: "Lab" },
  { href: "/roadmaps", label: "Roadmaps", phone: true },
  { href: "/about", label: "About" },
];

const isCurrent = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

function MainLinks({ path }: { path: string }) {
  return LINKS.map((l) => {
    const here = isCurrent(path, l.href);
    return (
      <Link
        key={l.href}
        href={l.href}
        aria-current={here ? "page" : undefined}
        className={`relative min-h-11 items-center rounded-full px-2 text-sm transition-colors hover:text-starlight sm:px-3 lg:px-4 ${
          l.phone ? "inline-flex" : "hidden sm:inline-flex"
        } ${here ? "text-starlight" : "text-muted"}`}
      >
        {l.label}
        {here && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-feather-soft" aria-hidden />}
      </Link>
    );
  });
}

// The current path is runtime data, so it sits behind Suspense: the prerendered shell shows the links without
// the "you are here" dot, and the dot streams in. Reading it outside Suspense broke page revalidation.
function CurrentMainLinks() {
  return <MainLinks path={usePathname() ?? ""} />;
}

function MoreLinks({ onPick }: { onPick: () => void }) {
  const path = usePathname() ?? "";
  return LINKS.filter((l) => !l.phone).map((l) => (
    <li key={l.href}>
      <Link
        href={l.href}
        onClick={onPick}
        aria-current={isCurrent(path, l.href) ? "page" : undefined}
        className="block rounded-xl px-4 py-3 text-sm text-starlight hover:bg-night-raised aria-[current=page]:text-feather-soft"
      >
        {l.label}
      </Link>
    </li>
  ));
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!more) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !moreRef.current?.contains(e.target as Node)) setMore(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [more]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-starlight px-5 py-2.5 text-sm font-semibold text-night-deep transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] print:hidden transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-b border-line bg-night/95 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-[max(5vw,16px)] py-4"
        >
          <Link href="/" className="flex items-center gap-3" aria-label="Hozaifa Moustafa, home">
            <Mark size={36} className="rounded-lg" />
            <span className="hidden font-serif text-lg font-semibold tracking-tight sm:inline">Hozaifa Moustafa</span>
          </Link>
          <div className="flex items-center sm:gap-1 lg:gap-2">
            <Suspense fallback={<MainLinks path="" />}>
              <CurrentMainLinks />
            </Suspense>
            <div ref={moreRef} className="relative sm:hidden">
              <button
                type="button"
                aria-expanded={more}
                aria-controls="nav-more"
                onClick={() => setMore((m) => !m)}
                className="inline-flex min-h-11 items-center rounded-full px-2 text-sm text-muted transition-colors hover:text-starlight"
              >
                More
              </button>
              {more ? (
                <ul
                  id="nav-more"
                  className="absolute right-0 top-full mt-2 min-w-40 rounded-2xl border border-line bg-night/95 p-2 shadow-xl backdrop-blur-md"
                >
                  <MoreLinks onPick={() => setMore(false)} />
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMore(false);
                        openPalette();
                      }}
                      className="block w-full rounded-xl px-4 py-3 text-left text-sm text-starlight hover:bg-night-raised"
                    >
                      Search or ask
                    </button>
                  </li>
                  <li>
                    <ThemeToggle row />
                  </li>
                  <li>
                    <a href={`mailto:${EMAIL}`} className="block rounded-xl px-4 py-3 text-sm text-muted hover:bg-night-raised">
                      Email me
                    </a>
                  </li>
                </ul>
              ) : null}
            </div>
            <button
              type="button"
              onClick={openPalette}
              aria-label="Search or ask (press /)"
              title="Search or ask (press /)"
              className="hidden min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:text-starlight sm:inline-flex"
            >
              <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4">
                <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M13.5 13.5 18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <kbd className="hidden rounded-md border border-line px-1.5 text-xs leading-5 text-dim lg:inline">/</kbd>
            </button>
            <ThemeToggle />
            <Link
              href="/start"
              className="ml-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-line bg-night/60 px-3 min-[380px]:px-4 text-sm font-medium transition-colors hover:border-feather hover:text-feather-soft sm:px-5"
            >
              <span className="sm:hidden">Hire me</span>
              <span className="hidden sm:inline">Start a project</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
