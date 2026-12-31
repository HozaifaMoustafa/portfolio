"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import Mark from "@/components/Mark";
import ThemeToggle from "@/components/ThemeToggle";
import PhoneMenu from "@/components/nav/PhoneMenu";
import { CurrentStarLinks, StarLinks } from "@/components/nav/StarLinks";
import { OPEN_PALETTE } from "@/components/CommandPalette";

export const EMAIL = SITE.email;

const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE));

// The button goes to /start: two questions, the closest projects, then the form. The plain contact section
// ("/#contact") stays on the home page, in the hero and in the footer.
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);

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
          scrolled ? "border-b border-line bg-night/95" : "border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-[max(5vw,16px)] py-4"
        >
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Hozaifa Moustafa, home">
            <Mark size={36} className="rounded-lg" />
            <span className="hidden whitespace-nowrap font-serif text-lg font-semibold tracking-tight lg:inline">Hozaifa Moustafa</span>
          </Link>
          <div className="hidden md:block">
            <Suspense fallback={<StarLinks path="" />}>
              <CurrentStarLinks />
            </Suspense>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Search or ask (press /)"
              title="Search or ask (press /)"
              className="hidden min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:text-starlight md:inline-flex"
            >
              <svg aria-hidden viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <circle cx="9" cy="9" r="6" />
                <path d="M13.5 13.5 18 18" />
              </svg>
              <kbd className="hidden rounded-md border border-line px-1.5 text-xs leading-5 text-dim lg:inline">/</kbd>
            </button>
            <ThemeToggle />
            {/* Quiet over the hero, which has its own main button; filled once you scroll past it. */}
            <Link
              href="/start"
              className={`ml-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors duration-300 sm:px-5 ${
                scrolled
                  ? "border-transparent bg-feather-deep text-on-accent hover:bg-feather"
                  : "border-line bg-night/60 hover:border-feather hover:text-feather-soft"
              }`}
            >
              <span className="md:hidden">Hire me</span>
              <span className="hidden md:inline">Start a project</span>
            </Link>
            <PhoneMenu onSearch={openPalette} email={EMAIL} />
          </div>
        </nav>
      </header>
    </>
  );
}
