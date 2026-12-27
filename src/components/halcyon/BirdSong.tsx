"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { music } from "@/lib/halcyon/music";

const WIRES = [18, 31, 44];
const BIRDS = [
  [22, 2], [44, 1], [63, 2], [84, 0], [104, 1], [124, 0],
];
const BIRD = "M-9 -1L-3 -5C-2 -11 5 -11 6 -8L10 -7L6.5 -5.5C6 -1 0 1 -3 0Z";

/** The music switch in the corner of every Halcyon page: birds on a wire that hop to the notes. */
export default function BirdSong() {
  const on = useSyncExternalStore(music.watch, music.isOn, () => false);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const off = music.onNote((midi) => {
      if (still) return;
      const i = Math.min(BIRDS.length - 1, Math.max(0, Math.floor((midi - 40) / 8)));
      svg.current?.children[WIRES.length + i]?.firstElementChild?.animate(
        [{ transform: "none" }, { transform: "translateY(-9px) rotate(-10deg)" }, { transform: "none" }],
        { duration: 380, easing: "cubic-bezier(.3,.7,.4,1)" },
      );
    });
    // Music begins on arrival. If the browser wants a tap first, the first tap or key starts it.
    const wake = async (e?: Event) => {
      if (e && (e.target as Element | null)?.closest?.(".hc-song")) return;
      if (!music.wanted() || (await music.start())) clear();
    };
    const clear = () => ["pointerup", "keydown"].forEach((n) => removeEventListener(n, wake));
    ["pointerup", "keydown"].forEach((n) => addEventListener(n, wake));
    if (navigator.userActivation?.hasBeenActive) void wake();
    return () => {
      off();
      clear();
      music.stop();
    };
  }, []);

  return (
    <button type="button" className="hc-song" aria-pressed={on} aria-label="Music: Für Elise" onClick={() => (on ? music.stop(true) : void music.start(true))}>
      <svg ref={svg} viewBox="0 0 146 54" aria-hidden>
        {WIRES.map((y) => (
          <path key={y} d={`M2 ${y}Q73 ${y + 4} 144 ${y}`} className="hc-wire" />
        ))}
        {BIRDS.map(([x, w], i) => (
          <g key={i} transform={`translate(${x} ${WIRES[w] + 2.5})`}>
            <path d={BIRD} />
          </g>
        ))}
      </svg>
      <span>{on ? "Für Elise" : "Play music"}</span>
    </button>
  );
}
