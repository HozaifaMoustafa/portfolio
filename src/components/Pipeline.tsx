"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * How I work: the same four steps every project goes through, each with proof
 * from real case studies (links to /work/[slug]).
 *
 * One small dataset (nine points) travels the path
 * source → pipeline → model → product. At each star the points take a new
 * shape: scattered, then a tidy grid, then a fitted curve, then they merge
 * into the product star, which lights up.
 *
 * Desktop: pinned, scrubbed by scroll. Phone: vertical list, not pinned.
 * Reduced motion: the finished state, shown statically.
 */

// Proof lines are facts from the case studies in src/content/projects.ts; keep them in sync.
const STAGES = [
  {
    name: "Source",
    text: "Raw data where it lives: databases, exported files, APIs. Messy and incomplete, but real.",
    proof: [
      { text: "Arabic news and social feeds for 800+ public figures", slug: "media-monitoring" },
      { text: "1M+ TV viewing sessions, audited for gaps", slug: "stc-tv" },
    ],
  },
  {
    name: "Pipeline",
    text: "Cleaned, checked and reshaped on a schedule, so the same input always gives the same table.",
    proof: [
      { text: "24 clinical texts chunked into 26,538 passages", slug: "upheal-rag" },
      { text: "A year of taxi rides, checked before every monthly build", slug: "nyc-taxi-weather" },
    ],
  },
  {
    name: "Model",
    text: "Questions turned into measures, forecasts or a trained model, tested on data it hasn't seen.",
    proof: [
      { text: "Five recommenders tested on three periods", slug: "stc-tv" },
      { text: "A Bayesian profiler and retrieval in ChromaDB", slug: "upheal-rag" },
    ],
  },
  {
    name: "Product",
    text: "A dashboard, report or service people use to decide something, kept running after launch.",
    proof: [
      { text: "A dashboard and WhatsApp PDF reports", slug: "media-monitoring" },
      { text: "A FastAPI backend with 539 tests and CI", slug: "upheal-rag" },
    ],
  },
] as const;

function Proof({ items }: { items: (typeof STAGES)[number]["proof"] }) {
  return (
    <ul className="mt-4 space-y-2" aria-label="Proof from case studies">
      {items.map((p, i) => (
        // On short desktop screens the pinned section only has room for one proof line per step.
        <li key={p.text} className={i > 0 ? "md:[@media(max-height:800px)]:hidden" : undefined}>
          <Link
            href={`/work/${p.slug}`}
            className="group/proof inline-flex items-baseline gap-2 py-1.5 text-sm leading-snug text-starlight/90 transition-colors hover:text-feather-soft"
          >
            <span className="size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-feather" aria-hidden />
            <span className="underline decoration-line underline-offset-4 group-hover/proof:decoration-feather">{p.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Star positions in a 1000-wide viewBox (cropped to y 35–205), one per column of a 4-column grid.
const STARS = [
  { x: 125, y: 150 },
  { x: 375, y: 85 },
  { x: 625, y: 160 },
  { x: 875, y: 75 },
];

// Gentle curves between neighbouring stars.
const SEGMENTS = STARS.slice(1).map((b, i) => {
  const a = STARS[i];
  const dx = (b.x - a.x) * 0.45;
  return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
});

// The dataset's shape at each star, as offsets from the packet's centre.
const N = 9;
// Big enough to read the shape change at a glance (the dots are r=5 in a 1000-wide viewBox).
const SCATTER = [
  [-40, -21], [27, -36], [-12, 9], [40, 15], [-33, 33], [9, -9], [21, 39], [-45, -3], [3, 27],
];
const GRID = Array.from({ length: N }, (_, i) => [((i % 3) - 1) * 20, (Math.floor(i / 3) - 1) * 20]);
const CURVE = Array.from({ length: N }, (_, i) => {
  const x = (i - 4) * 11;
  return [x, 21 - 0.0082 * (x + 44) ** 2]; // a rising fit, sorted left to right
});
const MERGED = Array.from({ length: N }, () => [0, 0]);
const SHAPES = [SCATTER, GRID, CURVE, MERGED];

const smooth = (t: number) => t * t * (3 - 2 * t);

export default function Pipeline() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const segs = gsap.utils.toArray<SVGPathElement>("[data-seg]", el);
      const lengths = segs.map((p) => p.getTotalLength());
      const packet = el.querySelector<SVGGElement>("[data-packet]")!;
      const dots = gsap.utils.toArray<SVGCircleElement>("[data-dot]", el);
      const stars = gsap.utils.toArray<SVGGElement>("[data-star]", el);
      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]", el);

      segs.forEach((p, i) => {
        p.style.strokeDasharray = `${lengths[i]}`;
        p.style.strokeDashoffset = `${lengths[i]}`;
      });

      // t runs 0 → 3: the integer part is the segment, the fraction is progress along it.
      const place = (t: number) => {
        const i = Math.min(Math.floor(t), 2);
        const f = Math.min(t - i, 1);
        segs.forEach((p, j) => {
          const drawn = j < i ? 1 : j === i ? f : 0;
          p.style.strokeDashoffset = `${lengths[j] * (1 - drawn)}`;
        });
        const pt = segs[i].getPointAtLength(lengths[i] * f);
        packet.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        const from = SHAPES[i];
        const to = SHAPES[i + 1];
        const k = smooth(f);
        dots.forEach((d, n) => {
          d.setAttribute("cx", `${from[n][0] + (to[n][0] - from[n][0]) * k}`);
          d.setAttribute("cy", `${from[n][1] + (to[n][1] - from[n][1]) * k}`);
        });
      };

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const proxy = { t: 0 };
        place(0);
        gsap.set(stars.slice(1), { opacity: 0.35 });
        // Upcoming steps stay readable (≥ 4.5:1 contrast at 0.8); the active step and the path carry the focus.
        gsap.set(stages.slice(1), { opacity: 0.8 });
        const labels = stages.map((s) => s.querySelector("[data-step-label]"));
        // The active label is a class, not a tweened colour: a tween would keep the old theme's colour after a switch.
        const mark = (time: number) =>
          labels.forEach((l, i) => l?.classList.toggle("text-muted!", i !== Math.min(3, Math.max(0, Math.floor(time + 0.95)))));
        mark(0);
        gsap.set("[data-glow]", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => mark(tl.time()),
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=170%",
            pin: true,
            scrub: true,
          },
        });
        tl.from("[data-packet-wrap]", { opacity: 0, duration: 0.2 }, 0);
        tl.to(proxy, { t: 3, duration: 3, onUpdate: () => place(proxy.t) }, 0.2);
        for (let i = 1; i < 4; i++) {
          const at = 0.2 + i - 0.15;
          tl.to(stars[i], { opacity: 1, duration: 0.15 }, at);
          tl.to(stages[i], { opacity: 1, duration: 0.15 }, at);
          tl.to(stages[i - 1], { opacity: 0.85, duration: 0.15 }, at);
        }
        tl.to("[data-glow]", { opacity: 1, scale: 1, duration: 0.25 }, 3.1);
        tl.to("[data-packet-wrap]", { opacity: 0, duration: 0.15 }, 3.15);
        tl.to(stages[3], { opacity: 1, duration: 0.01 }, 3.4); // hold the end state

        return () => {
          place(3);
          labels.forEach((l) => l?.classList.remove("text-muted!"));
        };
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-rail]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "50% 0%",
            scrollTrigger: { trigger: "[data-list]", start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-item]", el).forEach((item) => {
          gsap.from(item, {
            opacity: 0,
            y: 16,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 75%", toggleActions: "play none none reverse" },
          });
        });
      });

      // Reduced motion: the finished state, no animation.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        place(3);
        gsap.set("[data-packet-wrap]", { opacity: 0 });
      });
    },
    { scope: root },
  );

  return (
    <section
      id="pipeline"
      ref={root}
      aria-labelledby="pipeline-title"
      className="relative bg-night px-[max(5vw,16px)] py-[clamp(72px,10vw,120px)] md:flex md:min-h-svh md:flex-col md:justify-center md:pt-24 md:pb-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <h2
          id="pipeline-title"
          className="max-w-4xl text-balance font-serif text-[clamp(32px,min(4.2vw,6.5vh),54px)] font-semibold leading-[1.05] tracking-tight"
        >
          Every project walks the same four stars.
        </h2>

        {/* Desktop: the constellation path */}
        <div className="mt-[clamp(24px,4vh,56px)] hidden md:block">
          <svg viewBox="0 35 1000 170" className="block w-full overflow-visible" aria-hidden>
            {SEGMENTS.map((d, i) => (
              <path key={`ghost-${i}`} d={d} fill="none" stroke="var(--line)" strokeWidth={1.5} strokeDasharray="2 7" />
            ))}
            {SEGMENTS.map((d, i) => (
              <path key={`seg-${i}`} data-seg d={d} fill="none" stroke="var(--feather)" strokeWidth={2} strokeLinecap="round" />
            ))}
            {STARS.map((s, i) => (
              <g key={i} data-star transform={`translate(${s.x} ${s.y})`}>
                {i === 3 && (
                  <circle data-glow r={30} fill="var(--feather)" fillOpacity={0.18} stroke="var(--feather-soft)" strokeOpacity={0.5} />
                )}
                <circle r={11} fill="var(--night)" stroke="var(--starlight)" strokeOpacity={0.35} />
                <circle r={4.5} fill="var(--starlight)" />
              </g>
            ))}
            <g data-packet-wrap>
              <g data-packet transform={`translate(${STARS[0].x} ${STARS[0].y})`}>
                {SCATTER.map(([x, y], n) => (
                  <circle key={n} data-dot cx={x} cy={y} r={5} fill="var(--feather-soft)" stroke="var(--night)" strokeWidth={2} />
                ))}
              </g>
            </g>
          </svg>

          <ol className="mt-4 grid grid-cols-4 gap-8">
            {STAGES.map((s, i) => (
              <li key={s.name} data-stage>
                <p data-step-label className="text-sm font-medium text-feather-soft transition-colors">Step {i + 1}</p>
                <h3 className="mt-1 font-serif text-2xl font-semibold tracking-tight">{s.name}</h3>
                <p className="mt-2 max-w-[30ch] text-[15px] leading-relaxed text-muted">{s.text}</p>
                <Proof items={s.proof} />
              </li>
            ))}
          </ol>
        </div>

        {/* Phone: a vertical path */}
        <ol data-list className="relative mt-12 md:hidden">
          <span className="absolute top-2 bottom-2 left-[7px] w-px bg-line" aria-hidden />
          <span data-rail className="absolute top-2 bottom-2 left-[7px] w-px bg-feather" aria-hidden />
          {STAGES.map((s, i) => (
            <li key={s.name} data-item className="relative pb-10 pl-10 last:pb-0">
              <span
                className={`absolute top-1.5 left-0 size-[15px] rounded-full border ${
                  i === 3 ? "border-feather-soft bg-feather" : "border-starlight/40 bg-night"
                }`}
                aria-hidden
              />
              <p className="text-sm text-dim">Step {i + 1}</p>
              <h3 className="mt-1 font-serif text-2xl font-semibold tracking-tight">{s.name}</h3>
              <p className="mt-2 text-base leading-relaxed text-muted">{s.text}</p>
              <Proof items={s.proof} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
