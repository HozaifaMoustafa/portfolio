"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GALLERY, type GalleryItem } from "./items";
import SceneCanvas from "./SceneCanvas";
import WithW from "@/components/wiki/WithW";

/* Three shapes for the same gallery, for Hozaifa to choose from. Only one scene plays at a time in each. */

function Doors({ item }: { item: GalleryItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link href={item.href} className={`inline-flex min-h-12 items-center rounded-full px-6 text-base font-semibold transition-opacity hover:opacity-85 ${item.button}`}>
        {item.open}
        <span className="sr-only">: {item.title}</span>
      </Link>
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
      <p className="font-medium">{item.name}</p>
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

/** 1. Each project fills the screen, and the next one slides over it. */
export function ScrollPanels() {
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

/** 2. All projects at once; the one you point at (or that is in the middle of a phone's screen) plays. */
export function MovingGrid() {
  const box = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const el = box.current;
    if (!el || !matchMedia("(hover: none)").matches) return;
    const read = () => {
      const middle = innerHeight / 2;
      setActive([...el.children].findIndex((c) => {
        const r = c.getBoundingClientRect();
        return r.top < middle && r.bottom > middle;
      }));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  return (
    <ul ref={box} className="mx-auto grid max-w-6xl gap-5 px-4 md:grid-cols-6 xl:px-0">
      {GALLERY.map((item, i) => (
        <li key={item.slug} className={i < 2 ? "md:col-span-3" : "md:col-span-2"}>
          <article
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(-1)}
            onFocus={() => setActive(i)}
            className={`flex h-full flex-col rounded-2xl p-5 ${item.look}`}
          >
            <SceneCanvas kind={item.scene} active={active === i} button={false} className={i < 2 ? "h-80" : "h-64"} />
            <h3 className={`mt-3 text-balance font-serif font-semibold leading-tight tracking-tight ${i < 2 ? "text-3xl" : "text-2xl"}`}><WithW text={item.question} /></h3>
            <p className="mt-3 mb-6 leading-snug">
              <strong className="text-xl font-bold">{item.value}</strong> {item.label}
            </p>
            <div className="mt-auto">
              <Doors item={item} />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

/** 3. A museum wall that moves sideways, by swipe, trackpad or the two buttons. */
export function SideGallery() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const read = () => {
    const el = track.current;
    if (!el) return;
    const middle = el.getBoundingClientRect().left + el.clientWidth / 2;
    const far = [...el.children].map((c) => {
      const r = c.getBoundingClientRect();
      return Math.abs(r.left + r.width / 2 - middle);
    });
    setAt(far.indexOf(Math.min(...far)));
  };
  const go = (k: number) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.children[k]?.scrollIntoView({ behavior: still ? "auto" : "smooth", inline: "center", block: "nearest" });
  };
  const arrow = "size-12 cursor-pointer rounded-full border border-line text-xl transition-colors hover:border-feather disabled:cursor-default disabled:opacity-40";
  return (
    <div>
      <ul ref={track} onScroll={read} className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(calc(50vw-34rem),8vw)] pb-4 [scrollbar-width:none]">
        {GALLERY.map((item, i) => (
          <li key={item.slug} className="w-[84vw] max-w-[68rem] shrink-0 snap-center">
            <article className={`grid h-full gap-x-12 gap-y-5 rounded-3xl p-5 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:p-12 ${item.look}`}>
              <Words item={item} />
              <SceneCanvas kind={item.scene} active={visible && at === i} className="h-72 lg:h-[27rem]" />
            </article>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-center gap-5 px-4">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous project" className={arrow}>
          ←
        </button>
        <p aria-live="polite" className="min-w-16 text-center tabular-nums text-muted">
          {at + 1} of {GALLERY.length}
        </p>
        <button type="button" onClick={() => go(at + 1)} disabled={at === GALLERY.length - 1} aria-label="Next project" className={arrow}>
          →
        </button>
      </div>
    </div>
  );
}
