"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const EMAIL = SITE.email;

// Section links use "/#id" so they also work from other pages (like the 404).
// On phones only the `phone` links fit in the bar; the rest sit behind "More".
const LINKS = [
  { href: "/work", label: "Work", phone: true },
  { href: "/notes", label: "Notes" },
  { href: "/lab", label: "Lab" },
  { href: "/roadmaps", label: "Roadmaps", phone: true },
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact", phone: true },
];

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
            <Image src="/brand/mark-small-night.svg" alt="" width={36} height={36} loading="eager" fetchPriority="high" className="rounded-lg" />
            <span className="hidden font-serif text-lg font-semibold tracking-tight sm:inline">Hozaifa Moustafa</span>
          </Link>
          <div className="flex items-center sm:gap-1 lg:gap-2">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-2 py-2 text-sm text-muted transition-colors hover:text-starlight sm:px-3 lg:px-4 ${
                  l.phone ? "" : "hidden sm:inline-block"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div ref={moreRef} className="relative sm:hidden">
              <button
                type="button"
                aria-expanded={more}
                aria-controls="nav-more"
                onClick={() => setMore((m) => !m)}
                className="rounded-full px-2 py-2 text-sm text-muted transition-colors hover:text-starlight"
              >
                More
              </button>
              {more ? (
                <ul
                  id="nav-more"
                  className="absolute right-0 top-full mt-2 min-w-40 rounded-2xl border border-line bg-night/95 p-2 shadow-xl backdrop-blur-md"
                >
                  {LINKS.filter((l) => !l.phone).map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setMore(false)}
                        className="block rounded-xl px-4 py-3 text-sm text-starlight hover:bg-night-raised"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <a href={`mailto:${EMAIL}`} className="block rounded-xl px-4 py-3 text-sm text-feather-soft hover:bg-night-raised">
                      Get in touch
                    </a>
                  </li>
                </ul>
              ) : null}
            </div>
            <a
              href={`mailto:${EMAIL}`}
              className="ml-1 hidden rounded-full border border-line bg-night/60 px-5 py-2.5 text-sm font-medium transition-colors hover:border-feather hover:text-feather-soft sm:inline-block"
            >
              Get in touch
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}
