"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/content/halcyon";
import Onward from "./Onward";

const src = (p: Photo) => `/halcyon/photos/${p.id}.webp`;
const when = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** All the photos as one band of colour, then one by one, with the whole room taking the colour of the photo in view. */
export default function Spectrum({ photos }: { photos: Photo[] }) {
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(-1);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    root.current!.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const p = photos[at];
  return (
    <main ref={root} id="main" tabIndex={-1} className="hc-photos" style={p && ({ "--bg": p.bg, "--ink": p.ink } as React.CSSProperties)}>
      <section className="hc-band-head" data-i={-1}>
        <h1>Photos</h1>
        <p>Arranged by colour, they became one day: a blue night, the sea, a gold evening, the dark again.</p>
        <nav className="hc-band" aria-label="All photos, by colour">
          {photos.map((q, i) => (
            <a key={q.id} href={`#${q.id}`} style={{ background: q.bg }}>
              <Image src={src(q)} alt={q.alt} fill sizes="(max-width: 700px) 50vw, 34vw" loading={i < 10 ? "eager" : "lazy"} />
            </a>
          ))}
        </nav>
      </section>
      <nav className="hc-rail" aria-hidden>
        {photos.map((q, i) => (
          <a key={q.id} href={`#${q.id}`} tabIndex={-1} className={i === at ? "here" : ""} style={{ background: q.bg }} />
        ))}
      </nav>
      {photos.map((q, i) => (
        <section key={q.id} id={q.id} data-i={i} className={`hc-shot ${q.w > q.h * 1.2 ? "hc-shot-wide" : i % 2 ? "hc-shot-right" : ""}`}>
          <figure>
            <Image src={src(q)} alt={q.alt} width={q.w} height={q.h} sizes="(max-width: 900px) 94vw, 62vw" style={{ "--r": q.w / q.h } as React.CSSProperties} />
            <figcaption>
              {q.caption && (
                <span className="hc-cap" lang={q.lang} dir={q.lang ? "rtl" : undefined}>
                  {q.caption}
                </span>
              )}
              {q.place && <span>{q.place}</span>}
              {q.date && <span>{when(q.date)}</span>}
            </figcaption>
          </figure>
        </section>
      ))}
      <Onward from="photos" />
    </main>
  );
}
