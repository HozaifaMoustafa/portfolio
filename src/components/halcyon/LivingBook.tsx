"use client";

import { useEffect, useRef, useState } from "react";
import PixelScene, { type SceneId } from "./PixelScene";

/* Until the first chapter arrives the book has only true things to say about itself. No story text lives here. */
const PAGES: { scene: SceneId; en: string; ar: string }[] = [
  { scene: "desert", en: "The first chapter is being written.", ar: "الفصل الأول قيد الكتابة." },
  { scene: "city", en: "It will be told one chapter at a time, a new one every month.", ar: "ستُروى فصلًا بعد فصل، فصلٌ جديد كل شهر." },
  { scene: "fire", en: "In Arabic and in English.", ar: "بالعربية وبالإنجليزية." },
];

const Left = ({ i }: { i: number }) => <PixelScene id={PAGES[i].scene} />;
const Right = ({ i }: { i: number }) => (
  <div className="hc-text">
    <p lang="ar" dir="rtl">{PAGES[i].ar}</p>
    <svg viewBox="0 0 120 14" aria-hidden>
      <path d="M2 7H46M74 7H118M60 1L66 7L60 13L54 7ZM50 7L46 4V10ZM70 7L74 4V10Z" />
    </svg>
    <p>{PAGES[i].en}</p>
  </div>
);

export default function LivingBook() {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const down = useRef(0);

  function go(d: number) {
    const to = at + d;
    if (turn) return;
    if (to < 0) return setOpen(false);
    if (to >= PAGES.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setAt(to);
    setTurn({ from: at, to });
    setAt(to);
  }

  useEffect(() => {
    if (!turn || !leaf.current) return;
    const on = turn.to > turn.from;
    const a = leaf.current.animate([{ transform: `rotateY(${on ? 0 : -180}deg)` }, { transform: `rotateY(${on ? -180 : 0}deg)` }], { duration: 1050, easing: "cubic-bezier(.45,.05,.3,1)", fill: "both" });
    a.onfinish = () => setTurn(null);
    return () => a.cancel();
  }, [turn]);

  const on = turn && turn.to > turn.from;
  return (
    <div
      className={`hc-desk ${open ? "hc-isopen" : ""}`}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onPointerDown={(e) => (down.current = e.clientX)}
      onPointerUp={(e) => {
        const d = e.clientX - down.current;
        if (open && Math.abs(d) > 45) go(d < 0 ? 1 : -1);
      }}
    >
      <h1 className="sr-only">The novel</h1>
      <div className="hc-tome">
        <div className="hc-leaves" inert={!open} aria-live="polite">
          <div className="hc-page hc-pl">{open && <Left i={turn && on ? turn.from : at} />}</div>
          <div className="hc-page hc-pr">
            <Right i={turn && !on ? turn.from : at} />
          </div>
          {turn && (
            <div ref={leaf} className="hc-leaf" aria-hidden>
              <div className="hc-page hc-pr">
                <Right i={on ? turn.from : turn.to} />
              </div>
              <div className="hc-page hc-pl hc-back">
                <Left i={on ? turn.to : turn.from} />
              </div>
            </div>
          )}
        </div>
        <button type="button" className="hc-cover" onClick={() => setOpen(true)} disabled={open} aria-label="Open the novel">
          <svg viewBox="0 0 300 400" aria-hidden>
            <path d="M16 16H284V384H16ZM26 26H274V374H26ZM26 86L86 26M214 26L274 86M26 314L86 374M214 374L274 314M26 66L66 26M234 26L274 66M26 334L66 374M234 374L274 334" />
            <path d="M150 92L172 138L220 122L204 170L250 192L204 214L220 262L172 246L150 292L128 246L80 262L96 214L50 192L96 170L80 122L128 138Z" />
            <path d="M150 122L164 158L198 144L184 178L220 192L184 206L198 240L164 226L150 262L136 226L102 240L116 206L80 192L116 178L102 144L136 158Z" />
            <circle cx="150" cy="192" r="20" />
          </svg>
          <span lang="ar">الرواية</span>
          <span>The novel</span>
        </button>
      </div>
      <div className="hc-turns">
        {open ? (
          <>
            <button type="button" onClick={() => go(-1)}>{at ? "Page back" : "Close the book"}</button>
            <button type="button" onClick={() => go(1)} disabled={at === PAGES.length - 1}>Turn the page</button>
          </>
        ) : (
          <button type="button" onClick={() => setOpen(true)}>Open the book</button>
        )}
      </div>
    </div>
  );
}
