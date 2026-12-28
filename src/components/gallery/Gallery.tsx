"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GALLERY, type GalleryItem } from "./items";
import OpeningLink from "@/components/OpeningLink";
import SceneCanvas from "./SceneCanvas";
import WithW from "@/components/wiki/WithW";


/** The first link covers the whole panel, so a click anywhere opens the project. Code and the scene's button sit above it. */
function Doors({ item }: { item: GalleryItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-5">
      <OpeningLink slug={item.slug} href={item.href} className={`inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-base sm:px-6 font-semibold transition-shadow duration-300 after:absolute after:inset-0 group-hover/panel:shadow-[0_0_0_6px_rgb(128_128_128/0.35)] ${item.button}`}>
        {item.open}
        <span className="sr-only">: {item.title}</span>
        <span aria-hidden className="transition-transform duration-300 ease-out group-hover/panel:translate-x-1.5 motion-reduce:transition-none">→</span>
      </OpeningLink>
      {item.code && (
        <a href={item.code.url} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex min-h-11 items-center px-2 font-medium underline-offset-4 hover:underline">
          Code&nbsp;<span aria-hidden>↗</span>
          <span className="sr-only">
            {" "}
            for {item.title} on {item.code.label} (opens in a new tab)
          </span>
        </a>
      )}
    </div>
  );
}

function Words({ item }: { item: GalleryItem }) {
  return (
    <div>
      {item.name ? (
        <p className="mb-3 flex items-center gap-4 font-medium">
          {item.mark && <Image src={item.mark.src} alt="" width={item.mark.width} height={item.mark.height} unoptimized className="h-9 w-auto lg:h-14" />}
          {item.name}
        </p>
      ) : (
        // The logo says the name, so nothing repeats it.
        item.mark && <Image src={item.mark.src} alt={item.logo ?? ""} width={item.mark.width} height={item.mark.height} unoptimized className={`mb-3 w-auto sm:mb-4 lg:mb-7 ${item.mark.width > item.mark.height * 4 ? "h-6 lg:h-9" : "h-11 sm:h-14 lg:h-24"}`} />
      )}
      <h3 className="max-w-[16ch] text-balance font-serif text-[clamp(30px,4.4vw,62px)] font-semibold leading-[1.04] tracking-tight"><WithW text={item.question} /></h3>
      <p className="mt-4 flex items-baseline gap-3 lg:mt-8">
        <span className="shrink-0 text-3xl font-bold tracking-tight lg:text-5xl">{item.value}</span>
        <span className="max-w-[24ch] leading-snug">{item.label}</span>
      </p>
      <div className="mt-5 lg:mt-9">
        <Doors item={item} />
      </div>
    </div>
  );
}

/** Each project fills the screen, and the next one slides over it. Only the one on screen plays. */
export default function Gallery() {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      const one = r.height / GALLERY.length;
      const k = Math.floor((innerHeight * 0.5 - r.top) / one);
      setActive(k >= 0 && k < GALLERY.length ? k : -1);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);
  return (
    <div ref={box}>
      {GALLERY.map((item, i) => (
        <article key={item.slug} className={`group/panel relative top-0 flex min-h-svh cursor-pointer items-stretch px-[max(5vw,16px)] pt-24 pb-6 [@media(min-height:640px)]:sticky ${item.look}`}>
          <div className="mx-auto grid w-full max-w-6xl grid-rows-[auto_minmax(0,1fr)] gap-x-16 gap-y-5 lg:grid-cols-[1fr_1.1fr] lg:grid-rows-1 lg:items-center">
            <Words item={item} />
            <SceneCanvas kind={item.scene} active={active === i} className="h-full min-h-48 lg:h-[min(66svh,34rem)]" />
          </div>
        </article>
      ))}
    </div>
  );
}
