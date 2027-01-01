"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Point } from "@/lib/globe";
import { Routes, Spot, type Flights, type Place, type Spots } from "./EdenRoutes";

type Tools = typeof import("@/lib/globe");
const DISC = [318, 300, 250] as const;
const EUROPE = ["bleiswijk", "alava", "navarra", "cartagena"] as const;
/** The globe leans towards the chosen greenhouse, and never so far that the others leave its sight. */
const towards = (id: string): Point => (id === "eden" ? [30, -23] : [30, 3]);

/**
 * The globe on the Eden ISS page. It arrives as a still drawing from the server; the coastlines that let it turn are
 * loaded when it is first seen. Then it turns once (`onArrive`), and leans or is dragged after that.
 */
export default function Globe({ place, run, seen, still, onArrive, onGrab, children }: { place: Place; run: string; seen: boolean; still: { at: Spots; flights: Flights }; onArrive: () => void; onGrab: () => void; children: ReactNode }) {
  const [tools, setTools] = useState<Tools>();
  const [facing, setFacing] = useState<Point>([34, -13]);
  const [phase, setPhase] = useState<"still" | "spinning" | "there">("still");
  const now = useRef<Point>([34, -13]);
  const frame = useRef(0);
  const held = useRef<{ x: number; y: number } | null>(null);
  const arrive = useRef(onArrive);
  useEffect(() => {
    arrive.current = onArrive;
  });

  const face = useCallback((to: Point) => {
    now.current = [((to[0] + 540) % 360) - 180, Math.max(-60, Math.min(60, to[1]))];
    setFacing(now.current);
  }, []);
  const turn = useCallback((from: Point, to: Point, ms: number, then?: () => void) => {
    cancelAnimationFrame(frame.current);
    let start = 0;
    const tick = (time: number) => {
      start ||= time;
      const p = Math.min(1, (time - start) / ms);
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      face([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]);
      if (p < 1) frame.current = requestAnimationFrame(tick);
      else then?.();
    };
    frame.current = requestAnimationFrame(tick);
  }, [face]);

  useEffect(() => {
    if (!seen) return;
    let here = true;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/lib/globe").then(
      (t) => {
        if (!here) return;
        setTools(t);
        if (calm) return;
        setPhase("spinning");
        const to = towards("eden");
        turn([to[0] + 360, to[1]], to, 2200, () => {
          setPhase("there");
          arrive.current();
        });
      },
      // Without the coastlines the still globe does the same job.
      () => here && !calm && arrive.current(),
    );
    return () => {
      here = false;
      cancelAnimationFrame(frame.current);
    };
  }, [seen, turn]);

  // Choosing a greenhouse, or its turn coming, leans the globe towards it.
  const first = useRef(run);
  useEffect(() => {
    if (first.current === run || !tools || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    first.current = run;
    const to = towards(place.id);
    const from = now.current;
    const across = ((((to[0] - from[0]) % 360) + 540) % 360) - 180;
    setTimeout(() => setPhase("there"));
    if (Math.hypot(across, to[1] - from[1]) > 0.5) turn(from, [from[0] + across, to[1]], 900);
  }, [run, tools, place.id, turn]);

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (!tools || e.button) return;
    held.current = { x: e.clientX, y: e.clientY };
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const from = held.current;
    if (!from) return;
    const box = e.currentTarget;
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
    if (!box.hasPointerCapture(e.pointerId)) {
      if (Math.hypot(dx, dy) < 4) return;
      box.setPointerCapture(e.pointerId);
      take();
    }
    held.current = { x: e.clientX, y: e.clientY };
    const degrees = (600 / box.clientWidth / DISC[2]) * (180 / Math.PI);
    // A finger that moves up or down is scrolling the page.
    face([now.current[0] - dx * degrees, now.current[1] + (e.pointerType === "touch" ? 0 : dy * degrees)]);
  };
  const take = () => {
    cancelAnimationFrame(frame.current);
    setPhase("there");
    onGrab();
  };
  const drop = () => (held.current = null);
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -15, ArrowRight: 15 }[e.key];
    if (!by || !tools) return;
    e.preventDefault();
    take();
    face([now.current[0] + by, now.current[1]]);
  };

  const turned = tools && phase !== "still";
  const [cx, cy, r] = DISC;
  const at = (id: string) => {
    if (!turned) return { at: still.at[id], far: false };
    const s = tools.spot(tools.PLACES[id as keyof Tools["PLACES"]], facing);
    return { at: [cx + r * s.x, cy - r * s.y], far: s.z < 0 };
  };
  const flights = turned
    ? Object.fromEntries(
        Object.keys(still.flights[place.id]).map((from) => {
          let on = false;
          const way = tools.flight(tools.PLACES[from as keyof Tools["PLACES"]], tools.PLACES[place.id as keyof Tools["PLACES"]], facing);
          const d = way.map((p) => {
            if (p.hidden) return (on = false) || "";
            const step = `${on ? "L" : "M"}${(cx + r * p.x).toFixed(1)} ${(cy - r * p.y).toFixed(1)}`;
            on = true;
            return step;
          });
          return [from, d.join("")];
        }),
      )
    : still.flights[place.id];
  const name = (id: string, text: string, dy: number) => {
    const { at: p, far } = at(id);
    const left = p[0] > 170;
    return (
      !far && (
        <text x={p[0] + (left ? -25 : 25)} y={p[1] + dy} textAnchor={left ? "end" : "start"}>
          {text}
        </text>
      )
    );
  };

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Globe. The left and right arrow keys turn it."
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={key}
      className="cursor-grab touch-pan-y select-none overflow-hidden rounded-3xl border border-line bg-night-raised active:cursor-grabbing"
    >
      <svg viewBox="0 0 600 600" className="block h-auto w-full" role="img" aria-label={`Flights lead from the other greenhouses to ${place.name}, ${place.where}.`}>
        {turned ? (
          <>
            <circle cx={cx} cy={cy} r={r} fill="var(--night-deep)" stroke="var(--line)" strokeWidth="2" />
            <path d={tools.asPath((pen) => tools.drawGrid(facing, cx, cy, r, pen))} fill="none" stroke="var(--line)" strokeOpacity=".55" />
            <path d={tools.asPath((pen) => tools.drawLand(facing, cx, cy, r, pen))} fill="var(--land)" fillRule="evenodd" />
          </>
        ) : (
          children
        )}
        {phase !== "spinning" && (
          <>
            <Routes flights={flights} run={run} />
            {[...EUROPE, "eden"].map((id) => {
              const s = at(id);
              return !s.far && <Spot key={id} at={s.at} unseen={id === place.id} r={id === "eden" ? 10 : 6} />;
            })}
            <g className="fill-starlight font-sans text-[21px] font-semibold">
              {name("bleiswijk", "Europe", -16)}
              {name("eden", "Antarctica", 42)}
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
