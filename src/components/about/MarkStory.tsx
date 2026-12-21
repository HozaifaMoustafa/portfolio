"use client";

import { useEffect, useRef, useState } from "react";
import { NODES, QUILL, SHAFT, STEMS, VANE, type Vec2 } from "@/lib/markGeometry";

/*
 * The story of the mark, drawn as you read: sky, then six stars, then the H, then the feather that carries it.
 * Built from the real brand geometry (src/lib/markGeometry.ts) on the brand's 600 grid, so it matches
 * brand/mark-night.svg exactly once finished. Each paragraph that scrolls into view moves the drawing on a stage.
 * With reduced motion, or before the script runs, the finished mark is shown.
 * Copy is from brand/README.md (the "Story" section) in the profile repo.
 */

const X = (v: Vec2) => 305 + 100 * v[0];
const Y = (v: Vec2) => 313 - 100 * v[1];
const poly = (pts: Vec2[]) => pts.map((p, i) => `${i ? "L" : "M"}${X(p).toFixed(1)},${Y(p).toFixed(1)}`).join(" ") + " Z";

// Background stars: the four from the brand mark, plus a few more so the sky reads before the H appears.
const SKY: [number, number, number][] = [
  [90, 180, 4], [545, 330, 4], [320, 550, 4], [520, 530, 3],
  [60, 70, 2.5], [160, 40, 2], [300, 80, 3], [470, 60, 2.5], [570, 150, 2], [40, 300, 2.5], [120, 540, 2], [560, 440, 2.5], [250, 590, 2],
];

const STEPS = [
  {
    title: "A calm desert sky",
    text: "A calm desert sky with warm lights below. I was raised in KSA and live in Alexandria; the navy and starlight on this site come from that sky.",
  },
  {
    title: "Six stars make an H",
    text: "The H is a constellation: two stems and six round stars. Data work is the same move, joining points until a shape appears.",
  },
  {
    title: "A feather carries it",
    text: "Risho means feathers. A wind-blown flight feather sits behind the H, and its shaft is the crossbar: one line that holds both stems together.",
  },
];

export default function MarkStory() {
  // -1 = not started (show the finished mark until the script runs); 0..3 = stages
  const [stage, setStage] = useState(-1);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start from an empty sky once we know motion is fine
    setStage(0);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.step);
          setStage((s) => Math.max(s, i + 1));
        }
      },
      { rootMargin: "0px 0px -30% 0px", threshold: 0.25 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const all = stage === -1;
  const on = (n: number) => all || stage >= n;
  const fade = "transition-[opacity,transform] duration-700 ease-out [transform-box:fill-box] [transform-origin:center]";

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
      <div className="sticky top-[76px] z-10 -mx-[max(5vw,16px)] bg-night px-[max(5vw,16px)] py-3 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-gradient-to-b after:from-night after:to-transparent md:static md:mx-0 md:bg-transparent md:p-0 md:after:hidden">
        <div className="md:sticky md:top-28">
          <svg viewBox="0 0 600 600" role="img" aria-label="The mark: a constellation H, two stems and six stars, carried by a blue feather whose shaft is the crossbar" className="mx-auto h-auto w-full max-w-[220px] md:max-w-[440px]">
            {SKY.map(([cx, cy, r], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="var(--dust)"
                className={fade}
                style={{ opacity: on(1) ? 1 : 0, transitionDelay: `${i * 60}ms` }}
              />
            ))}
            <g className="transition-opacity duration-1000" style={{ opacity: on(3) ? 1 : 0 }}>
              <path d={poly(VANE)} fill="var(--feather)" fillOpacity={0.62} />
            </g>
            <clipPath id="shaft-reveal">
              <rect
                x={80}
                y={150}
                width={420}
                height={330}
                className="transition-transform duration-[1400ms] ease-out [transform-box:fill-box] [transform-origin:left]"
                style={{ transform: on(3) ? "scaleX(1)" : "scaleX(0)", transitionDelay: on(3) && !all ? "300ms" : "0ms" }}
              />
            </clipPath>
            <g clipPath="url(#shaft-reveal)">
              <path d={poly(SHAFT)} fill="var(--starlight)" />
              <circle cx={X(QUILL.center)} cy={Y(QUILL.center)} r={QUILL.radius * 100} fill="var(--starlight)" />
            </g>
            {STEMS.map(([a, b], i) => (
              <line
                key={i}
                x1={X(a)}
                y1={Y(a)}
                x2={X(b)}
                y2={Y(b)}
                pathLength={1}
                stroke="var(--starlight)"
                strokeWidth={16}
                strokeLinecap="round"
                strokeDasharray={1}
                className="transition-[stroke-dashoffset] duration-1000 ease-out"
                style={{ strokeDashoffset: on(2) ? 0 : 1, transitionDelay: on(2) && !all ? `${700 + i * 250}ms` : "0ms" }}
              />
            ))}
            {NODES.map((n, i) => (
              <circle
                key={i}
                cx={X(n)}
                cy={Y(n)}
                r={26}
                fill="var(--starlight)"
                className={fade}
                style={{
                  opacity: on(2) ? 1 : 0,
                  transform: on(2) ? "scale(1)" : "scale(0.2)",
                  transitionDelay: on(2) && !all ? `${i * 110}ms` : "0ms",
                }}
              />
            ))}
          </svg>
        </div>
      </div>
      <ol className="space-y-[22vh] pb-[10vh] md:space-y-[40vh] md:py-[12vh]">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            data-step={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="transition-opacity duration-500"
            style={{ opacity: all || stage >= i + 1 ? 1 : 0.35 }}
          >
            <h3 className="font-serif text-2xl font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
