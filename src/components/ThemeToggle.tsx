"use client";

import { toggleTheme, useTheme } from "@/lib/theme";

/** Night or light. `row` is the full-width version inside the phone menu. */
export default function ThemeToggle({ row = false }: { row?: boolean }) {
  const next = useTheme() === "light" ? "Dark theme" : "Light theme";
  if (row)
    return (
      <button type="button" onClick={toggleTheme} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-starlight hover:bg-night-raised">
        {next}
      </button>
    );
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={next}
      title={next}
      className="hidden size-11 items-center justify-center rounded-full text-muted transition-colors hover:text-starlight sm:inline-flex"
    >
      <svg aria-hidden viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Both icons are in the page and CSS shows one, so the right one paints before JavaScript runs. */}
        <g className="night-only">
          <circle cx="10" cy="10" r="3.4" />
          <path d="M10 1.8v1.8M10 16.4v1.8M1.8 10h1.8M16.4 10h1.8M4.2 4.2l1.3 1.3M14.5 14.5l1.3 1.3M4.2 15.8l1.3-1.3M14.5 5.5l1.3-1.3" />
        </g>
        <path className="light-only" d="M16.8 12.2A7.2 7.2 0 0 1 7.8 3.2a7.2 7.2 0 1 0 9 9Z" />
      </svg>
    </button>
  );
}
