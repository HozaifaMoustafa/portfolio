"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OpeningLink from "@/components/OpeningLink";
import ThemeLogo from "@/components/ThemeLogo";
import { DISCIPLINES, PROJECTS, projectHome, projectKind, projectLink, withFacts, type Discipline, type Project, type ProjectFacts } from "@/content/projects";
import { canRun3D } from "@/lib/canRun3D";
import { FIGURES } from "./figures";
import { skyPointer } from "./skyPointer";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SkyBackdrop = dynamic(() => import("./SkyBackdrop"), { ssr: false });

/*
 * The star wheel: a planisphere of the work. The rim holds the four disciplines (where a real one has the months),
 * the mark sits at the pole, and every project is a constellation in the quarter it mainly belongs to.
 * Choosing a discipline turns the wheel until its quarter is on top; the wheel also turns by dragging.
 *
 * Turning is one CSS angle, --rot (registered in globals.css): the disc turns by it and each constellation turns
 * back by it, so figures and names stay upright. It is set on the element and never in React state, so a drag
 * renders nothing. Phones see the top of a wheel larger than the screen, rising over a horizon.
 *
 * Every constellation is a link, so the wheel works with a keyboard, a screen reader, reduced motion and no WebGL.
 * To add a project: a figure in figures.ts, then its place in PLACE and a SHORT name.
 */

/** Degrees clockwise from the top, distance from the pole (0 to 1), and size, both as part of the wheel's radius. */
const PLACE: Record<string, { a: number; r: number; size: number }> = {
  "upheal-rag": { a: 25, r: 0.6, size: 0.28 },
  "samsung-reviews": { a: 54, r: 0.35, size: 0.19 },
  "eden-iss": { a: 67, r: 0.68, size: 0.23 },
  "resume-latex": { a: 109, r: 0.68, size: 0.19 },
  paytrack: { a: 127, r: 0.36, size: 0.17 },
  "personal-os": { a: 150, r: 0.66, size: 0.19 },
  "live-wiki-edits": { a: 203, r: 0.68, size: 0.19 },
  "media-monitoring": { a: 224, r: 0.34, size: 0.18 },
  "nyc-taxi-weather": { a: 248, r: 0.65, size: 0.27 },
  "stc-tv": { a: 315, r: 0.55, size: 0.28 },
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

/** The middle of each discipline's quarter. */
const QUARTER: Record<Discipline, number> = { "Data science & AI": 45, Product: 135, "Data engineering": 225, Analysis: 315 };

/** The short name, unless the project has renamed itself in its own file. */
function starName(p: Project, facts?: Record<string, ProjectFacts>) {
  const title = facts?.[p.slug]?.title;
  return title && title !== p.title && title.length <= 22 ? title : SHORT[p.slug];
}

const SKY = PROJECTS.filter((p) => PLACE[p.slug] && FIGURES[p.slug]);

// The disc is drawn on a 1000 x 1000 grid. Rounded, so the server and the browser print the same numbers.
const C = 500;
const RIM = 496;
const INNER = 450;
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [Number((C + r * Math.sin(a)).toFixed(2)), Number((C - r * Math.cos(a)).toFixed(2))] as const;
};
const arc = (from: number, to: number, r: number) => `M${at(from, r).join(",")} A${r},${r} 0 0 1 ${at(to, r).join(",")}`;

// Fixed background dust, so the disc looks finished before (or without) the 3D layer.
const DUST = (() => {
  const out: { x: number; y: number; r: number; o: number }[] = [];
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (out.length < 170) {
    const [x, y, c] = [next() * 1000, next() * 1000, next()];
    if (Math.hypot(x - C, y - C) < INNER - 8) out.push({ x: Math.round(x), y: Math.round(y), r: c > 0.9 ? 1.9 : 1.1, o: Number((0.25 + c * 0.5).toFixed(2)) });
  }
  return out;
})();

/** The disc: rim, hour lines and dust. The quarters of the chosen project light up on the rim in its colour. */
function Disc({ filter, project, onPick }: { filter: Discipline | "All"; project: Project; onPick: (d: Discipline) => void }) {
  return (
    <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden>
      <circle cx={C} cy={C} r={(RIM + INNER) / 2} fill="none" stroke="var(--night-raised)" strokeWidth={RIM - INNER} />
      {DUST.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="var(--dust)" opacity={s.o} />
      ))}
      <circle cx={C} cy={C} r={226} fill="none" stroke="var(--dust)" strokeOpacity=".45" strokeDasharray="6 8" />
      {Array.from({ length: 24 }, (_, i) => {
        const [x1, y1] = at(i * 15, 56);
        const [x2, y2] = at(i * 15, INNER);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--dust)" strokeOpacity={i % 6 === 0 ? 0.5 : 0.15} />;
      })}
      <g stroke="var(--dune)" fill="none">
        <circle cx={C} cy={C} r={RIM} strokeOpacity=".6" />
        <circle data-sky-line cx={C} cy={C} r={INNER} strokeOpacity=".6" pathLength={1} />
        {Array.from({ length: 120 }, (_, i) => {
          const [x1, y1] = at(i * 3, INNER);
          const [x2, y2] = at(i * 3, i % 30 === 0 ? RIM : INNER + (i % 5 === 0 ? 8 : 4));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity=".55" />;
        })}
      </g>
      {DISCIPLINES.map((d) => {
        const mid = QUARTER[d];
        const part = project.disciplines.indexOf(d);
        const lit = filter === "All" || filter === d;
        const id = `rim-${mid}`;
        return (
          <g key={d} onClick={() => onPick(d)} className="cursor-pointer">
            <path d={arc(mid - 45, mid + 45, (RIM + INNER) / 2)} fill="none" stroke="transparent" strokeWidth={RIM - INNER} />
            <path
              d={arc(mid - 44, mid + 44, INNER)}
              fill="none"
              stroke={project.color}
              strokeWidth="4"
              style={{ opacity: part < 0 ? 0 : part === 0 ? 1 : 0.5, transition: "opacity .3s" }}
            />
            <path id={id} d={arc(mid - 45, mid + 45, 465)} fill="none" />
            <text
              textAnchor="middle"
              className="font-serif text-[23px] font-semibold tracking-wide transition-[fill] duration-300"
              fill={lit ? "var(--starlight)" : "var(--dim)"}
            >
              <textPath href={`#${id}`} startOffset="50%">
                {d}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** One project's figure. A faint drawing is always there; when it is chosen, a bright one is drawn over it line by line. */
function Constellation({ slug, color, hot }: { slug: string; color: string; hot: boolean }) {
  const { points, lines, bright } = FIGURES[slug];
  return (
    <svg viewBox="-4 -4 108 108" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id={`glow-${slug}`}>
          <stop offset="0" stopColor={color} stopOpacity=".34" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="92" fill={`url(#glow-${slug})`} style={{ opacity: hot ? 1 : 0.4, transition: "opacity .4s" }} />
      <g stroke={color} strokeLinecap="round">
        {lines.map(([a, b], i) => {
          const line = { x1: points[a][0], y1: points[a][1], x2: points[b][0], y2: points[b][1] };
          return (
            <g key={i}>
              <line {...line} strokeOpacity=".5" strokeWidth="1.2" />
              <line {...line} pathLength={1} className="sky-line" data-on={hot || undefined} strokeWidth="2.2" style={{ "--i": i } as React.CSSProperties} />
            </g>
          );
        })}
      </g>
      {points.map(([x, y], i) => {
        const big = bright.includes(i);
        return (
          <g key={i}>
            {big && <circle cx={x} cy={y} r="9" fill={color} opacity=".22" />}
            <circle cx={x} cy={y} r={big ? 4.6 : 2.6} fill={big ? "var(--starlight)" : color} />
          </g>
        );
      })}
    </svg>
  );
}

export default function WorkSky({
  filter,
  onFilter,
  facts,
  children,
}: {
  filter: Discipline | "All";
  onFilter: (d: Discipline) => void;
  facts?: Record<string, ProjectFacts>;
  /** The filter buttons. They sit above the wheel on a phone and beside it on a desktop. */
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const rot = useRef<number | null>(null);
  const [focus, setFocus] = useState("upheal-rag");
  const [mode, setMode] = useState<"wait" | "3d" | "still">("wait");
  const [inView, setInView] = useState(false);
  const firstTap = useRef(false);
  const dragged = useRef(false);
  const project = withFacts(SKY.find((p) => p.slug === focus)!, facts);
  const link = projectLink(project);

  const turn = useCallback((to: number) => {
    rot.current = to;
    wheel.current?.style.setProperty("--rot", `${to}deg`);
  }, []);
  /** The angle now. Before the first turn it is the one in the CSS class, which differs between phone and desktop. */
  const angle = useCallback(() => rot.current ?? (parseFloat(getComputedStyle(wheel.current!).getPropertyValue("--rot")) || 0), []);
  /** Turns the short way round until `deg` on the disc is at the top. */
  const bringUp = useCallback(
    (deg: number) => {
      const now = angle();
      const by = ((((-deg - now) % 360) + 540) % 360) - 180;
      turn(now + by);
    },
    [angle, turn],
  );

  // A discipline turns its quarter to the top and shows its first project.
  const lastFilter = useRef(filter);
  useEffect(() => {
    if (lastFilter.current === filter) return;
    lastFilter.current = filter;
    if (filter === "All") return;
    bringUp(QUARTER[filter]);
  }, [filter, bringUp]);
  const [shown, setShown] = useState(filter);
  if (shown !== filter) {
    setShown(filter);
    const main = SKY.filter((p) => p.disciplines[0] === filter);
    if (main.length > 0 && !main.some((p) => p.slug === focus)) setFocus(main[0].slug);
  }

  // Dragging: the disc follows the pointer around the pole, then coasts a little.
  useEffect(() => {
    const el = wheel.current!;
    let id = -1;
    let base = 0;
    let last = 0;
    let lastAt = 0;
    let speed = 0;
    let from = { x: 0, y: 0 };
    const pointerAngle = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return (Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      id = e.pointerId;
      from = { x: e.clientX, y: e.clientY };
      last = pointerAngle(e);
      lastAt = e.timeStamp;
      speed = 0;
      dragged.current = false;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const a = pointerAngle(e);
      if (!dragged.current) {
        const [dx, dy] = [Math.abs(e.clientX - from.x), Math.abs(e.clientY - from.y)];
        if (Math.hypot(dx, dy) < 7) return;
        // A finger going up or down is scrolling the page, not turning the wheel.
        if (e.pointerType === "touch" && dy > dx) {
          id = -1;
          return;
        }
        dragged.current = true;
        el.setPointerCapture(id);
        el.dataset.drag = "";
        base = angle();
        last = a;
      }
      const step = ((a - last + 540) % 360) - 180;
      base += step;
      const dt = e.timeStamp - lastAt;
      if (dt > 0) speed = speed * 0.6 + (step / dt) * 0.4;
      last = a;
      lastAt = e.timeStamp;
      turn(base);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (!dragged.current) return;
      delete el.dataset.drag;
      const still = e.type === "pointercancel" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || e.timeStamp - lastAt > 80;
      if (!still) turn(base + Math.max(-90, Math.min(90, speed * 260)));
    };
    // A drag that ends on a constellation is not a click on it.
    const click = (e: MouseEvent) => {
      if (!dragged.current) return;
      dragged.current = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const noGhost = (e: Event) => e.preventDefault();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", noGhost);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", noGhost);
    };
  }, [angle, turn]);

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
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%" } });
        tl.from("[data-sky-line]", { strokeDasharray: 1, strokeDashoffset: 1, duration: 1.2, ease: "power3.out" }).from(
          "[data-sky-star]",
          { opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" },
          0.2,
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-10 grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-8">
      <div className="lg:col-start-2 lg:row-start-1 lg:pt-16">
        {children}
        <p className="mt-4 text-sm text-dim">Pick a discipline, or turn the wheel.</p>
      </div>

      {/* Phones: the top of a wheel larger than the screen, cut by a horizon. Desktop: the whole wheel. */}
      <div className="sky-window relative -mx-[max(5vw,16px)] h-[430px] overflow-clip border-b border-dune/60 sm:h-[520px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:h-auto lg:overflow-visible lg:border-0">
        <div
          ref={wheel}
          className="sky-wheel night-panel absolute left-1/2 top-3 -ml-[340px] size-[680px] touch-pan-y select-none rounded-full bg-night-deep [--rot:-38deg] sm:-ml-[400px] sm:size-[800px] lg:relative lg:left-0 lg:top-0 lg:ml-0 lg:aspect-square lg:size-auto lg:w-full lg:[--rot:0deg]"
        >
          {mode === "3d" && (
            <div className="absolute inset-[5%] overflow-hidden rounded-full">
              <SkyBackdrop active={inView} />
            </div>
          )}
          <div className="sky-disc absolute inset-0">
            <Disc filter={filter} project={project} onPick={onFilter} />

            {/* One link per constellation. */}
            {SKY.map((p) => {
              const { a, r, size } = PLACE[p.slug];
              const [x, y] = at(a, r * C);
              const on = filter === "All" || p.disciplines.includes(filter);
              const hot = focus === p.slug;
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
                onPointerEnter: (e: React.PointerEvent) => {
                  if (e.pointerType === "mouse" && e.buttons === 0) setFocus(p.slug);
                },
                onFocus: (e: React.FocusEvent) => {
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  setFocus(p.slug);
                  // On a phone most of the wheel is under the horizon: bring the focused one up.
                  if (window.matchMedia("(max-width: 1023px)").matches) bringUp(a);
                },
                "aria-label": `${withFacts(p, facts).title}${p.tier === "selected" ? ", case study" : ""}`,
                className: "sky-star absolute rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-feather focus-visible:ring-offset-8 focus-visible:ring-offset-night-deep",
                style: { left: `${x / 10}%`, top: `${y / 10}%`, width: `${size * 50}%`, height: `${size * 50}%` } as React.CSSProperties,
              };
              const inside = (
                <span data-sky-star className="absolute inset-0">
                  <span className={`absolute inset-0 transition-opacity duration-300 ${on ? "" : "opacity-25"}`}>
                    <Constellation slug={p.slug} color={p.color} hot={hot} />
                  </span>
                  <span
                    className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap text-xs transition-colors xl:text-[13px] ${
                      hot ? "text-starlight" : on ? "text-muted" : "text-dim"
                    }`}
                  >
                    {starName(p, facts)}
                  </span>
                </span>
              );
              if (!to) return <button key={p.slug} type="button" {...star}>{inside}</button>;
              if (p.caseStudy) return <OpeningLink key={p.slug} slug={p.slug} href={to.url} {...star}>{inside}</OpeningLink>;
              return <a key={p.slug} href={to.url} target="_blank" rel="noreferrer" {...star}>{inside}</a>;
            })}

            {/* The pole star. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mark-small-night.svg" alt="" width={52} height={52} className="sky-pole absolute left-1/2 top-1/2 size-[6.5%] rounded-lg" />
          </div>
        </div>
      </div>

      {/* Details for the chosen constellation. Fixed height so the page doesn't jump. */}
      <div id="sky-detail" aria-live="polite" className="min-h-[190px] lg:col-start-2 lg:row-start-2 lg:min-h-[360px]">
        <span className="hidden h-14 items-end lg:flex">
          {project.mark && <ThemeLogo logo={project.mark} className="h-auto max-h-14 w-auto max-w-24" />}
        </span>
        <p className="text-sm text-dim lg:mt-5">
          <span className="font-semibold text-starlight">{projectKind(project)}</span> · {project.status}
        </p>
        <p className="mt-1 font-serif text-xl font-semibold tracking-tight lg:text-[26px] lg:leading-tight">{project.title}</p>
        <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-muted lg:mt-3 lg:text-base lg:leading-relaxed">{project.oneLiner}</p>
        {project.caseStudy ? (
          <OpeningLink slug={project.slug} href={projectHome(project)} className="mt-2 inline-flex min-h-11 items-center text-[15px] font-medium text-feather-soft hover:underline">
            {project.live?.label ?? "Read the case study"}&nbsp;<span aria-hidden>→</span>
          </OpeningLink>
        ) : link ? (
          <a href={link.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center text-[15px] font-medium text-feather-soft hover:underline">
            {link.label}&nbsp;<span aria-hidden>↗</span>
          </a>
        ) : (
          <span className="mt-2 inline-flex min-h-11 items-center text-[15px] text-dim">No public link</span>
        )}
      </div>
    </div>
  );
}
