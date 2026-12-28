"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

/*
 * Night (the default) or light. The choice lives on <html data-theme> and in localStorage.
 * A script at the top of <body> (layout.tsx) sets it before the first paint, so a saved light theme never flashes dark.
 * Colours: the tokens in globals.css.
 */

export type Theme = "night" | "light";

const EVENT = "themechange";
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "night");

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, read, () => "night");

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

/**
 * A 404 raised inside a route is drawn in the browser, where the script in layout.tsx never runs.
 * This puts the saved light theme back before the page is painted.
 */
export function RestoreTheme() {
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem("theme") !== "light" || read() === "light") return;
    } catch {
      return;
    }
    document.documentElement.dataset.theme = "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#fdfcf9");
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return null;
}
