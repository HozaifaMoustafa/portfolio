"use client";

import { useSyncExternalStore } from "react";

/*
 * Light (the default) or night. The choice lives on <html data-theme> and in localStorage.
 * A script at the top of <body> (layout.tsx) sets it before the first paint, so a saved night theme never flashes white.
 * Colours: the tokens in globals.css.
 */

export type Theme = "night" | "light";

const EVENT = "themechange";
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "night");

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, read, () => "light");

export function toggleTheme() {
  const next: Theme = read() === "light" ? "night" : "light";
  if (next === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#fdfcf9" : "#13162e");
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
  window.dispatchEvent(new Event(EVENT));
}
