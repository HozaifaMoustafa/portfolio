"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OpeningLink from "@/components/OpeningLink";
import ThemeLogo from "@/components/ThemeLogo";
import { DISCIPLINES, PROJECTS, projectHome, projectKind, projectLink, withFacts, type Discipline, type Project, type ProjectFacts } from "@/content/projects";
import { canRun3D } from "@/lib/canRun3D";
import { skyPointer } from "./skyPointer";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SkyBackdrop = dynamic(() => import("./SkyBackdrop"), { ssr: false });

/*
 * The night sky of work: every project as a star, placed above the pipeline stage it mainly shows
 * (the same four stages as the home page, in the same order). Lines run down to every stage a project
 * touches, so a project that spans the whole pipeline is easy to see. Bright stars are case studies.
 *
 * The map is SVG + DOM: links sit on the stars, so it works with a keyboard, a screen reader,
 * reduced motion and no WebGL. The 3D layer behind it (SkyBackdrop) only adds depth.
 * To add a project: give it a position in POS (desktop 1000 x 460, phone 360 x 640) and a SHORT name.
 */

type XY = [number, number];
const D = { w: 1000, h: 460 };
const M = { w: 360, h: 640 };

const ANCHOR_D: XY[] = [125, 375, 625, 875].map((x) => [x, 400] as XY);
const ANCHOR_M: XY[] = [95, 245, 395, 545].map((y) => [34, y] as XY);

const POS: Record<string, { d: XY; m: XY }> = {
  "media-monitoring": { d: [95, 150], m: [182, 66] },
  "nyc-taxi-weather": { d: [190, 270], m: [286, 124] },
  "live-wiki-edits": { d: [225, 72], m: [108, 158] },
  "stc-tv": { d: [375, 185], m: [210, 240] },
  "upheal-rag": { d: [585, 105], m: [176, 372] },
  "samsung-reviews": { d: [695, 255], m: [282, 420] },
  "eden-iss": { d: [490, 285], m: [108, 446] },
  "personal-os": { d: [805, 190], m: [132, 515] },
  "resume-latex": { d: [930, 115], m: [232, 566] },
  paytrack: { d: [905, 292], m: [318, 510] },
};

const SHORT: Record<string, string> = {
  "media-monitoring": "Media monitoring",
  "nyc-taxi-weather": "NYC taxi × weather",
  "live-wiki-edits": "Live wiki edits",
  "stc-tv": "STC TV",
  "upheal-rag": "UpHeal",
  "samsung-reviews": "Samsung reviews",
  "eden-iss": "Eden ISS",
  "personal-os": "personal-os",
  "resume-latex": "Resume LaTeX",
  paytrack: "PayTrack",
};

/** The short name, unless the project has renamed itself in its own file. */
function starName(p: Project, facts?: Record<string, ProjectFacts>) {
  const title = facts?.[p.slug]?.title;
  return title && title !== p.title && title.length <= 22 ? title : SHORT[p.slug];
}

const SKY = PROJECTS.filter((p) => POS[p.slug]);
const anchorIndex = (d: Discipline) => DISCIPLINES.indexOf(d);

// Fixed background dust, so the map looks finished before (or without) the 3D layer.
function dust(n: number, w: number, h: number, seed: number) {
  const out: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    const a = seed / 2147483647;
    seed = (seed * 16807) % 2147483647;
    const b = seed / 2147483647;
    seed = (seed * 16807) % 2147483647;
    const c = seed / 2147483647;
    out.push({ x: a * w, y: b * h * 0.92, r: c > 0.9 ? 1.4 : 0.8, o: 0.25 + c * 0.5 });
  }
  return out;
}
const DUST_D = dust(70, D.w, D.h, 7);
const DUST_M = dust(45, M.w, M.h, 11);

function SkyMap({
  layout,
  focus,
  filter,
  showDust,
}: {
  layout: "d" | "m";
  focus: string;
  filter: Discipline | "All";
  showDust: boolean;
}) {
  const box = layout === "d" ? D : M;
  const anchors = layout === "d" ? ANCHOR_D : ANCHOR_M;
  const dots = layout === "d" ? DUST_D : DUST_M;
  const on = (p: Project) => filter === "All" || p.disciplines.includes(filter);
  return (
    <svg viewBox={`0 0 ${box.w} ${box.h}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`glow-${layout}`}>
          <stop offset="0" stopColor="var(--star-glow)" stopOpacity=".55" />
          <stop offset="1" stopColor="var(--star-glow)" stopOpacity="0" />
        </radialGradient>
        {/* Each star shines in its project's colour. */}
        {SKY.map((p) => (
          <radialGradient key={p.slug} id={`glow-${layout}-${p.slug}`}>
            <stop offset="0" stopColor={p.color} stopOpacity=".7" />
            <stop offset=".45" stopColor={p.color} stopOpacity=".22" />
            <stop offset="1" stopColor={p.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {showDust &&
        dots.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="var(--dust)" opacity={s.o} />)}

      {/* The pipeline itself: the four stages joined in order. */}
      <path
        data-sky-line
        d={`M${anchors.map(([x, y]) => `${x},${y}`).join(" L")}`}
        fill="none"
        stroke="var(--dune)"
        strokeOpacity=".35"
        strokeWidth="1.2"
        pathLength={1}
      />

      {/* Each project to every stage it touches: solid to its main stage, dashed to the others. */}
      {SKY.map((p) => {
        const [x, y] = POS[p.slug][layout];
        const hot = p.slug === focus;
        return p.disciplines.map((d, i) => {
          const [ax, ay] = anchors[anchorIndex(d)];
          const lit = on(p) && (filter === "All" || d === filter);
          return (
            <line
              key={p.slug + d}
              data-sky-fade
              x1={x}
              y1={y}
              x2={ax}
              y2={ay}
              stroke={p.color}
              strokeWidth={hot ? 1.4 : 1}
              strokeDasharray={i === 0 ? undefined : "3 5"}
              strokeOpacity={hot ? 0.95 : lit ? (i === 0 ? 0.38 : 0.24) : 0.07}
              style={{ transition: "stroke-opacity .3s, stroke .3s" }}
            />
          );
        });
      })}

      {anchors.map(([x, y], i) => {
        const lit = filter === "All" || filter === DISCIPLINES[i];
        return (
          <g key={i} data-sky-star>
            <g opacity={lit ? 1 : 0.35} style={{ transition: "opacity .3s" }}>
              <circle cx={x} cy={y} r={12} fill={`url(#glow-${layout})`} opacity=".5" />
              <circle cx={x} cy={y} r={4.5} fill="var(--dune)" />
            </g>
          </g>
        );
      })}

      {SKY.map((p) => {
        const [x, y] = POS[p.slug][layout];
        const big = p.tier === "selected";
        const hot = p.slug === focus;
        return (
          <g key={p.slug} data-sky-star>
            <g opacity={on(p) ? 1 : 0.25} style={{ transition: "opacity .3s" }}>
              <circle cx={x} cy={y} r={big ? 34 : 21} fill={`url(#glow-${layout}-${p.slug})`} />
              <circle cx={x} cy={y} r={big ? 7 : 4.6} fill={p.color} />
              {hot && <circle cx={x} cy={y} r={big ? 14 : 10} fill="none" stroke={p.color} strokeWidth="1.5" />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function WorkSky({ filter, facts }: { filter: Discipline | "All"; facts?: Record<string, ProjectFacts> }) {
  const root = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState("upheal-rag");
  const [mode, setMode] = useState<"wait" | "3d" | "still">("wait");
  const [inView, setInView] = useState(false);
  const firstTap = useRef(false);
  const project = withFacts(SKY.find((p) => p.slug === focus)!, facts);
  const link = projectLink(project);

  // Same rule as the hero: 3D only after idle, with a real GPU and motion allowed.
  useEffect(() => {
    const decide = () =>
      setMode(!window.matchMedia("(prefers-reduced-motion: reduce)").matches && canRun3D() ? "3d" : "still");
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(decide, { timeout: 2000 });
    else setTimeout(decide, 800);
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      skyPointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      skyPointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    el.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%" } });
        tl.from("[data-sky-line]", { strokeDasharray: 1, strokeDashoffset: 1, duration: 1.2, ease: "power3.out" })
          .from("[data-sky-star]", { opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" }, 0.2)
          .from("[data-sky-fade]", { opacity: 0, duration: 0.8, stagger: 0.02, ease: "power3.out" }, 0.5)
          .from("[data-sky-label]", { opacity: 0, y: 6, duration: 0.6, stagger: 0.04, ease: "power3.out" }, 0.6);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-12">
      <div className="night-panel relative mx-auto aspect-[360/640] w-full max-w-md overflow-hidden rounded-3xl border border-line bg-night-deep md:aspect-[1000/460] md:max-w-none">
        {mode === "3d" && <SkyBackdrop active={inView} />}
        <div className="md:hidden">
          <SkyMap layout="m" focus={focus} filter={filter} showDust={mode !== "3d"} />
        </div>
        <div className="hidden md:block">
          <SkyMap layout="d" focus={focus} filter={filter} showDust={mode !== "3d"} />
        </div>

        {/* Stage names. */}
        {DISCIPLINES.map((d, i) => (
          <p
            key={d}
            data-sky-label
            className="pointer-events-none absolute left-[var(--mx)] top-[var(--my)] md:left-[var(--dx)] md:top-[var(--dy)] -translate-y-full text-xs font-medium text-dune md:translate-y-0 md:-translate-x-1/2 md:text-center md:text-sm"
            style={
              {
                "--mx": `${(24 / M.w) * 100}%`,
                "--my": `${((ANCHOR_M[i][1] - 16) / M.h) * 100}%`,
                "--dx": `${(ANCHOR_D[i][0] / D.w) * 100}%`,
                "--dy": `${((ANCHOR_D[i][1] + 18) / D.h) * 100}%`,
              } as React.CSSProperties
            }
          >
            {d}
          </p>
        ))}

        {/* One link per star. */}
        {SKY.map((p) => {
          const [dx, dy] = POS[p.slug].d;
          const [mx, my] = POS[p.slug].m;
          const on = filter === "All" || p.disciplines.includes(filter);
          const to = p.caseStudy ? { url: projectHome(p) } : projectLink(p);
          const star = {
            // A mouse, a pen or the keyboard shows the details first (hover, focus), so a click opens the project.
            // On touch the first tap shows the details and the second one opens it.
            onPointerDown: (e: React.PointerEvent) => {
              firstTap.current = e.pointerType === "touch" && focus !== p.slug;
            },
            onClick: (e: React.MouseEvent) => {
              if (firstTap.current) e.preventDefault();
              firstTap.current = false;
              setFocus(p.slug);
            },
            onMouseEnter: () => setFocus(p.slug),
            onFocus: () => setFocus(p.slug),
            "aria-label": `${withFacts(p, facts).title}${p.tier === "selected" ? ", case study" : ""}`,
            className:
              "sky-star group absolute left-[var(--mx)] top-[var(--my)] md:left-[var(--dx)] md:top-[var(--dy)] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-feather",
            style: {
              "--mx": `${(mx / M.w) * 100}%`,
              "--my": `${(my / M.h) * 100}%`,
              "--dx": `${(dx / D.w) * 100}%`,
              "--dy": `${(dy / D.h) * 100}%`,
            } as React.CSSProperties,
          };
          const name = (
            <span
              data-sky-label
              className={`pointer-events-none absolute top-full mt-0.5 whitespace-nowrap text-xs transition-colors md:text-[13px] ${
                focus === p.slug ? "text-starlight" : on ? "text-muted group-hover:text-starlight" : "text-dim/60"
              }`}
            >
              {starName(p, facts)}
            </span>
          );
          if (!to) return <button key={p.slug} type="button" {...star}>{name}</button>;
          if (p.caseStudy) return <OpeningLink key={p.slug} slug={p.slug} href={to.url} {...star}>{name}</OpeningLink>;
          return <a key={p.slug} href={to.url} target="_blank" rel="noreferrer" {...star}>{name}</a>;
        })}
      </div>

      {/* Details for the chosen star. Fixed height so the page doesn't jump. */}
      <div
        id="sky-detail"
        aria-live="polite"
        className="mx-auto mt-4 flex min-h-[176px] max-w-md flex-col justify-between gap-4 rounded-2xl border border-line bg-night-raised p-6 md:min-h-0 md:max-w-none md:flex-row md:items-end"
      >
        <div className="flex gap-5">
          <span className="hidden w-14 shrink-0 pt-1 md:block">{project.mark && <ThemeLogo logo={project.mark} className="h-auto max-h-14 w-auto max-w-full" />}</span>
          <div>
          <p className="text-sm text-dim">
            <span className="font-semibold text-starlight">{projectKind(project)}</span> · {project.status}
          </p>
          <p className="mt-1 font-serif text-xl font-semibold tracking-tight">{project.title}</p>
          <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-muted">{project.oneLiner}</p>
          </div>
        </div>
        {project.caseStudy ? (
          <OpeningLink
            slug={project.slug}
            href={projectHome(project)}
            className="shrink-0 text-sm font-medium text-feather-soft hover:underline"
          >
            {project.live?.label ?? "Read the case study"} <span aria-hidden>→</span>
          </OpeningLink>
        ) : link ? (
          <a href={link.url} target="_blank" rel="noreferrer" className="shrink-0 text-sm font-medium text-feather-soft hover:underline">
            {link.label} <span aria-hidden>↗</span>
          </a>
        ) : (
          <span className="shrink-0 text-sm text-dim">No public link</span>
        )}
      </div>
    </div>
  );
}
