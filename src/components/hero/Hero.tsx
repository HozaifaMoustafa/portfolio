"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { preload } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroState, settleHero } from "@/lib/heroState";
import { canRun3D } from "@/lib/canRun3D";

/** Stagger index for the CSS rise-in (see .hero-rise in globals.css). */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export default function Hero() {
  // Fetch the still mark early (it is small) so devices without 3D can show it the moment they decide.
  preload("/brand/mark-night-transparent.svg", { as: "image", fetchPriority: "high" });
  const root = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const markTl = useRef<gsap.core.Timeline | null>(null);
  const [inView, setInView] = useState(true);
  // "wait": not decided yet; "3d": load the scene; "still": keep the static mark.
  const [mode, setMode] = useState<"wait" | "3d" | "still">("wait");

  // Load the 3D scene only once the page is idle, so text and first paint come first.
  useEffect(() => {
    const decide = () => setMode(canRun3D() ? "3d" : "still");
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(decide, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(decide, 600);
    return () => clearTimeout(t);
  }, []);

  const onSceneReady = () => markTl.current?.play();

  // Pause the WebGL loop when the hero is off screen.
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // Tell the scene how much room sits between the nav and the copy (used on portrait screens).
    const measure = () => {
      if (!copy.current) return; // the page was left while a resize was waiting
      const h = el.clientHeight || 1;
      heroState.bandTop = 84 / h;
      heroState.bandBottom = (copy.current.offsetTop - 16) / h;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(copy.current!);
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        settleHero();
        return;
      }
      // The text rises in with CSS (.hero-rise) so it paints before any JS runs;
      // the mark assembles when the 3D scene is ready.
      heroState.assemble = heroState.stems = heroState.feather = 0;
      markTl.current = gsap
        .timeline({ paused: true, delay: 0.1 })
        .to(heroState, { assemble: 1, duration: 2, ease: "power2.out" })
        .to(heroState, { stems: 1, duration: 0.9, ease: "power3.out" }, 1.3)
        .to(heroState, { feather: 1, duration: 1.6, ease: "power3.inOut" }, 1.8);

      gsap.to(heroState, {
        scroll: 1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-copy], [data-hero-cue]", {
        y: -80,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "40% top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_40%,var(--night)_0%,var(--night-deep)_75%)]"
    >
      {/* Devices without real 3D (see canRun3D) get the finished mark, fading in. */}
      {mode === "still" && (
        <>
          <Image
            src="/brand/mark-night-transparent.svg"
            alt=""
            aria-hidden
            priority
            width={600}
            height={600}
            className="night-only pointer-events-none absolute left-1/2 top-[25%] w-[min(56vw,240px)] -translate-x-1/2 -translate-y-1/2 animate-[fade-in_1.2s_ease-out_both] md:left-[70%] md:top-1/2 md:w-[min(44vw,520px)]"
          />
          <Image
            src="/brand/mark-light-transparent.svg"
            alt=""
            aria-hidden
            width={600}
            height={600}
            className="light-only pointer-events-none absolute left-1/2 top-[25%] w-[min(56vw,240px)] -translate-x-1/2 -translate-y-1/2 animate-[fade-in_1.2s_ease-out_both] md:left-[70%] md:top-1/2 md:w-[min(44vw,520px)]"
          />
        </>
      )}

      {mode === "3d" && (
        <div className="absolute inset-0">
          <HeroScene active={inView} onReady={onSceneReady} />
        </div>
      )}

      <div
        data-hero-copy
        className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-[max(5vw,16px)] pb-[12svh] md:justify-center md:pb-0"
      >
        <div ref={copy} className="max-w-xl">
          <h1
            style={rise(1)}
            className="hero-rise font-serif text-[clamp(44px,7vw,92px)] font-semibold leading-[1.02] tracking-tight"
          >
            Hozaifa
            <br />
            Moustafa
          </h1>
          <p style={rise(2)} className="hero-rise mt-5 text-[clamp(18px,2vw,22px)] font-medium text-feather-soft">
            Data, from pipeline to production.
          </p>
          <p style={rise(3)} className="hero-rise mt-4 max-w-md text-base leading-relaxed text-muted md:text-lg">
            Full-Stack Data Scientist in Alexandria, raised in KSA. I build data pipelines and machine-learning models,
            ship them as real products, and teach students to do the same.
          </p>
          <div style={rise(4)} className="hero-rise mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="rounded-full bg-starlight px-6 py-3 text-sm font-semibold text-night transition-transform hover:-translate-y-0.5"
            >
              See the work
            </a>
            <a
              href="#contact"
              className="rounded-full border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-feather hover:text-feather-soft"
            >
              Get in touch
            </a>
            <Link
              href="/about#resume"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted underline sm:px-2 decoration-line underline-offset-4 transition-colors hover:text-starlight hover:decoration-feather"
            >
              Resume
            </Link>
          </div>
        </div>
      </div>

      {/* Melt the hero's sky into the next section instead of a hard edge. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-night" aria-hidden />

      <div data-hero-cue className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block">
        <div style={rise(5)} className="hero-rise flex flex-col items-center gap-2 text-xs text-dim">
          Scroll
          <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-dim to-transparent" />
        </div>
      </div>
    </section>
  );
}
