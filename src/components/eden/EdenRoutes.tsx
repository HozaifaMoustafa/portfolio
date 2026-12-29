"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Place = { id: string; name: string; where: string; swing: number; near: string };
type Flights = Record<string, Record<string, string>>;
type Spots = Record<string, number[]>;

const TURN_MS = 3200;
/** Where each name sits beside its dot on the Europe map. */
const LABEL: Record<string, { dx: number; anchor: "start" | "end" }> = {
  bleiswijk: { dx: -18, anchor: "end" },
  alava: { dx: -18, anchor: "end" },
  navarra: { dx: 24, anchor: "start" },
  cartagena: { dx: 18, anchor: "start" },
};

/** Every flight into the chosen greenhouse: a dotted line, and the detector travelling along it once. */
function Routes({ flights, run }: { flights: Record<string, string>; run: string }) {
  return Object.entries(flights).map(([from, d]) => (
    <g key={from + run} fill="none" stroke="var(--feather)" strokeLinecap="round">
      <path d={d} strokeWidth="2.5" strokeDasharray="1 9" className="eden-route" />
      <path d={d} strokeWidth="11" pathLength={1} strokeDasharray="0.001 2" className="eden-flight" />
    </g>
  ));
}

function Spot({ at, unseen, r }: { at: number[]; unseen: boolean; r: number }) {
  return (
    <g>
      {unseen && <circle cx={at[0]} cy={at[1]} r={r * 2.1} fill="none" stroke="var(--feather)" strokeWidth="3" />}
      <circle cx={at[0]} cy={at[1]} r={r} fill={unseen ? "var(--feather)" : "var(--starlight)"} stroke="var(--night-deep)" strokeWidth="2.5" />
    </g>
  );
}

export default function EdenRoutes({ places, globe, europe, globeLand, europeLand }: { places: Place[]; globe: { at: Spots; flights: Flights }; europe: { size: [number, number]; at: Spots; flights: Flights }; globeLand: ReactNode; europeLand: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [turns, setTurns] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const place = places[at];
  const most = Math.max(...places.map((p) => p.swing));

  // Every greenhouse takes its turn once, the first time the map is on screen. Not with reduced motion.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let first = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting && first) {
          first = false;
          setTurns(1);
          setPlaying(true);
        }
      },
      { threshold: 0.45 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => {
      setTurns((t) => t + 1);
      // The round ends where it began, on Antarctica.
      if (at === places.length - 1) setPlaying(false);
      setAt((at + 1) % places.length);
    }, TURN_MS);
    return () => clearTimeout(timer);
  }, [playing, visible, at, places.length]);

  const choose = (k: number) => {
    setPlaying(false);
    setAt(k);
    setTurns(turns + 1);
  };
  const run = `${place.id}-${turns}`;
  const europeans = places.filter((p) => europe.at[p.id]);

  return (
    <section aria-labelledby="map-title" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-6xl">
        <h2 id="map-title" className="max-w-3xl text-balance font-serif text-[clamp(30px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
          Four greenhouses in Europe, one in Antarctica
        </h2>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
          In Antarctica the temperature inside barely moves. In Navarra it moves almost five times as much. A detector that learned what normal looks like in one place can take it for a fault in another.
        </p>

        <div role="group" aria-label="The greenhouse the detector has never seen" className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {places.map((p, k) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={k === at}
              onClick={() => choose(k)}
              className={`cursor-pointer rounded-2xl border p-3.5 text-left sm:p-4 transition-colors ${k === at ? "border-feather bg-night-raised" : "border-line hover:border-feather"}`}
            >
              <span className="block font-semibold">{p.name}</span>
              <span className="block text-sm text-muted">{p.where}</span>
              <span aria-hidden className="mt-3 block h-2 rounded-full bg-line">
                <span className={`block h-2 rounded-full ${k === at ? "bg-feather" : "bg-dust"}`} style={{ width: `${((p.swing / most) * 100).toFixed(0)}%` }} />
              </span>
              <span className="mt-2 block text-sm tabular-nums text-muted">
                <span className="sr-only">Temperature moves </span>± {(Math.round(p.swing * 10) / 10).toFixed(1)} °C
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
          <p aria-live={playing ? "off" : "polite"} className="max-w-[56ch] text-lg leading-snug">
            <strong className="font-semibold text-feather-soft">{place.name}</strong> is the one it has never seen. The nearest greenhouse it learned in is about {place.near} away.
          </p>
          <button
            type="button"
            onClick={() => {
              if (!playing) setTurns(turns + 1);
              setPlaying(!playing);
            }}
            className="min-h-11 shrink-0 cursor-pointer rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-feather"
          >
            {playing ? "Pause" : "Show every turn"}
          </button>
        </div>

        <div ref={box} className="eden-map mt-6 grid items-stretch gap-4 lg:grid-cols-[1.36fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-line bg-night-raised">
            <svg viewBox="0 0 600 600" className="block h-auto w-full" role="img" aria-label={`A globe. Flights lead from the other greenhouses to ${place.name}, ${place.where}.`}>
              {globeLand}
              <Routes flights={globe.flights[place.id]} run={run} />
              {europeans.map((p) => (
                <Spot key={p.id} at={globe.at[p.id]} unseen={p.id === place.id} r={6} />
              ))}
              <Spot at={globe.at.eden} unseen={place.id === "eden"} r={10} />
              <g className="fill-starlight font-sans text-[21px] font-semibold">
                <text x={globe.at.bleiswijk[0] - 24} y={globe.at.bleiswijk[1] - 16} textAnchor="end">
                  Europe
                </text>
                <text x={globe.at.eden[0] - 26} y={globe.at.eden[1] + 42} textAnchor="end">
                  Antarctica
                </text>
              </g>
            </svg>
          </div>
          <div className="overflow-hidden rounded-3xl border border-line bg-night-deep">
            <svg viewBox={`0 0 ${europe.size[0]} ${europe.size[1]}`} preserveAspectRatio="xMidYMid slice" className="block h-full max-h-[34rem] w-full lg:max-h-none" role="img" aria-label="A closer map of Spain, France and the Netherlands, with the four European greenhouses.">
              {europeLand}
              <Routes flights={europe.flights[place.id]} run={run} />
              {europeans.map((p) => (
                <g key={p.id}>
                  <Spot at={europe.at[p.id]} unseen={p.id === place.id} r={8} />
                  <text x={europe.at[p.id][0] + LABEL[p.id].dx} y={europe.at[p.id][1] + 6} textAnchor={LABEL[p.id].anchor} className="eden-label fill-starlight font-sans text-[18px] font-semibold">
                    {p.name}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
        <p className="mt-4 max-w-[78ch] text-sm leading-relaxed text-dim">
          The bars show how far the temperature inside usually is from its own average over two days. The source doesn&apos;t name the Spanish growers, so those three dots mark the area, not the address. Coastlines: Natural Earth.
        </p>
      </div>
    </section>
  );
}
