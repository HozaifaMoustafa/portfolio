"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { OPENINGS } from "@/lib/openings";

const COVER = 700;
const CLEAR = 700;
/** If the new page takes longer than this, the screen clears anyway. */
const GIVE_UP = 6000;
let playing = false;

/** Runs the project's opening over everything. `go` changes the page once the screen is covered. */
function play(slug: string, path: string, from: { x: number; y: number }, go: () => void) {
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d");
  if (!c) return go();
  playing = true;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.opening = slug;
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100dvh;z-index:200;pointer-events:none";
  document.body.append(canvas);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const ratio = Math.min(1.5, devicePixelRatio);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  const paint = OPENINGS[slug];
  let p = 0;
  let before = 0;
  let coveredAt = 0;
  let there = 0;
  const end = () => {
    canvas.remove();
    playing = false;
    removeEventListener("pagehide", end);
  };
  addEventListener("pagehide", end);
  const tick = (now: number) => {
    if (!canvas.isConnected) return;
    const dt = before ? Math.min(40, now - before) : 0;
    before = now;
    if (p < 1) p = Math.min(1, p + dt / COVER);
    else {
      if (!coveredAt) {
        coveredAt = now;
        go();
      }
      // The address changes with the new page; three more frames let it paint before it is shown.
      if (location.pathname === path) there++;
      if (there > 3 || now - coveredAt > GIVE_UP) p += dt / CLEAR;
    }
    if (p >= 2) return end();
    c.clearRect(0, 0, w, h);
    paint(c, w, h, p, from);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** A link into a project's page that plays the project's own opening. A new tab, reduced motion or no opening: a plain link. */
export default function OpeningLink({ slug, href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { slug: string; href: string }) {
  const router = useRouter();
  return (
    <Link
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!OPENINGS[slug] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        if (playing) return;
        // The keyboard has no pointer position: start from the middle of the link.
        const r = e.currentTarget.getBoundingClientRect();
        const from = e.detail ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        play(slug, href, from, () => router.push(href));
      }}
    />
  );
}
