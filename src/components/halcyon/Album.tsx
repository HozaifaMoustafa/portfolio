"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/content/halcyon";

const src = (p: Photo) => `/halcyon/photos/${p.id}.webp`;
const when = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Rows of prints that develop as they scroll into view; choosing one opens it large. */
export default function Album({ photos }: { photos: Photo[] }) {
  const box = useRef<HTMLDialogElement>(null);
  const swipe = useRef(0);
  const [at, setAt] = useState<number | null>(null);
  const open = at !== null;
  const step = (d: number) => setAt((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  useEffect(() => {
    if (open && !box.current?.open) box.current?.showModal();
  }, [open]);

  const p = at === null ? null : photos[at];
  return (
    <>
      <ul className="hc-album">
        {photos.map((q, i) => (
          <li key={q.id} style={{ "--r": q.w / q.h } as React.CSSProperties}>
            <button type="button" onClick={() => setAt(i)} aria-label={`Open photo: ${q.alt}`}>
              <Image src={src(q)} alt="" width={q.w} height={q.h} sizes="(max-width: 700px) 92vw, 45vw" loading={i < 3 ? "eager" : "lazy"} />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={box}
        className="hc-box"
        aria-label="Photo"
        onClose={() => setAt(null)}
        onClick={(e) => e.target === e.currentTarget && box.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          const d = e.clientX - swipe.current;
          if (e.pointerType === "touch" && Math.abs(d) > 50) step(d < 0 ? 1 : -1);
        }}
      >
        {p && (
          <figure>
            <Image key={p.id} src={src(p)} alt={p.alt} width={p.w} height={p.h} sizes="96vw" loading="eager" draggable={false} style={{ "--r": p.w / p.h } as React.CSSProperties} />
            <figcaption aria-live="polite">
              {p.caption && (
                <span className="hc-cap" lang={p.lang} dir={p.lang ? "rtl" : undefined}>
                  {p.caption}
                </span>
              )}
              <span>{[p.place, p.date && when(p.date)].filter(Boolean).join(", ")}</span>
            </figcaption>
          </figure>
        )}
        <div className="hc-boxbar">
          <button type="button" onClick={() => step(-1)}>Previous</button>
          <button type="button" onClick={() => step(1)}>Next</button>
          <button type="button" onClick={() => box.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
