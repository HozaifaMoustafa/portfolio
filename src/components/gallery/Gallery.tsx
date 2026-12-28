"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GALLERY, type GalleryItem } from "./items";
import OpeningLink from "@/components/OpeningLink";
import SceneCanvas from "./SceneCanvas";
import WithW from "@/components/wiki/WithW";


function Doors({ item }: { item: GalleryItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <OpeningLink slug={item.slug} href={item.href} className={`inline-flex min-h-12 items-center rounded-full px-6 text-base font-semibold transition-opacity hover:opacity-85 ${item.button}`}>
        {item.open}
        <span className="sr-only">: {item.title}</span>
      </OpeningLink>
      {item.code && (
        <a href={item.code.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline">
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
      <p className="flex items-center gap-4 font-medium">
        {item.mark && (
          <Image src={item.mark.src} alt="" width={item.mark.width} height={item.mark.height} unoptimized className={item.mark.width > item.mark.height * 4 ? "h-4 w-auto lg:h-6" : "h-9 w-auto lg:h-14"} />
        )}
        {item.name}
      </p>
      <h3 className="mt-3 max-w-[16ch] text-balance font-serif text-[clamp(30px,4.4vw,62px)] font-semibold leading-[1.04] tracking-tight"><WithW text={item.question} /></h3>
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
        <article key={item.slug} className={`top-0 flex min-h-svh items-stretch px-[max(5vw,16px)] pt-24 pb-6 [@media(min-height:640px)]:sticky ${item.look}`}>
          <div className="mx-auto grid w-full max-w-6xl grid-rows-[auto_minmax(0,1fr)] gap-x-16 gap-y-5 lg:grid-cols-[1fr_1.1fr] lg:grid-rows-1 lg:items-center">
            <Words item={item} />
            <SceneCanvas kind={item.scene} active={active === i} className="h-full min-h-56 lg:h-[min(66svh,34rem)]" />
          </div>
        </article>
      ))}
    </div>
  );
}
