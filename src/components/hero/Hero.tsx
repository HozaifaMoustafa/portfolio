"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroState, settleHero } from "@/lib/heroState";
import { EMAIL } from "@/components/Nav";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

// The 3D hero needs real graphics hardware. Software renderers (no GPU) and data-saver mode get the still mark.
// Add ?3d=1 to the URL to force the 3D scene (useful for testing in headless browsers).
function canRun3D() {
  if (new URLSearchParams(window.location.search).get("3d") === "1") return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  const canvas = document.createElement("canvas");
  const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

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
      const h = el.clientHeight || 1;
      heroState.bandTop = 84 / h;
      heroState.bandBottom = (copy.current!.offsetTop - 16) / h;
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
        gsap.set("[data-reveal]", { opacity: 1, y: 0 });
        return;
      }
      // The text comes in at once; the mark assembles when the 3D scene is ready.
      gsap.to("[data-reveal]", { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.25 });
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
      gsap.to("[data-hero-copy]", {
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
        <Image
          src="/brand/mark-night-transparent.svg"
          alt=""
          aria-hidden
          priority
          width={600}
          height={600}
          className="pointer-events-none absolute left-1/2 top-[25%] w-[min(56vw,240px)] -translate-x-1/2 -translate-y-1/2 animate-[fade-in_1.2s_ease-out_both] md:left-[70%] md:top-1/2 md:w-[min(44vw,520px)]"
        />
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
          <p data-reveal className="translate-y-6 text-sm text-muted opacity-0">
            Alexandria · raised in KSA
          </p>
          <h1
            data-reveal
            className="mt-4 translate-y-6 font-serif text-[clamp(44px,7vw,92px)] font-semibold leading-[1.02] tracking-tight opacity-0"
          >
            Hozaifa
            <br />
            Moustafa
          </h1>
          <p data-reveal className="mt-5 translate-y-6 text-[clamp(18px,2vw,22px)] font-medium text-feather-soft opacity-0">
            Data, from pipeline to production.
          </p>
          <p data-reveal className="mt-4 max-w-md translate-y-6 text-base leading-relaxed text-muted opacity-0 md:text-lg">
            I build data pipelines and machine-learning models, ship them as real products, and teach students to do the
            same.
          </p>
          <div data-reveal className="mt-8 flex translate-y-6 flex-wrap gap-3 opacity-0">
            <a
              href="#intro"
              className="rounded-full bg-starlight px-6 py-3 text-sm font-semibold text-night transition-transform hover:-translate-y-0.5"
            >
              See the work
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="rounded-full border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-feather hover:text-feather-soft"
            >
              Get in touch
            </a>
          </div>
        </div>
      </div>

      {/* Melt the hero's sky into the next section instead of a hard edge. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-night" aria-hidden />

      <div
        data-reveal
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 translate-y-6 flex-col items-center gap-2 text-xs text-dim opacity-0 md:flex"
      >
        Scroll
        <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-dim to-transparent" />
      </div>
    </section>
  );
}
