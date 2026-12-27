import Seal from "./Seal";
import Link from "next/link";
import { WORLDS, type WorldId } from "@/content/halcyon";

/** Where each place is drawn, in percent. Must match MAPS in scripts/draw-halcyon-map.js. */
const PLACES: Record<WorldId, { wide: [number, number]; tall: [number, number] }> = {
  novel: { wide: [890 / 16, 37.5], tall: [50, 610 / 16.5] },
  library: { wide: [600 / 16, 33], tall: [245 / 9, 790 / 16.5] },
  photos: { wide: [1172 / 16, 26.2], tall: [672 / 9, 770 / 16.5] },
  words: { wide: [1225 / 16, 52], tall: [672 / 9, 1050 / 16.5] },
  chess: { wide: [950 / 16, 66.5], tall: [240 / 9, 1075 / 16.5] },
  lessons: { wide: [668 / 16, 58.8], tall: [50, 1300 / 16.5] },
};

export default function OldMap() {
  return (
    <div className="hc-map">
      <picture>
        <source media="(min-width: 900px)" srcSet="/halcyon/map-wide.webp" width={2400} height={1500} />
        <img src="/halcyon/map-tall.webp" width={1350} height={2475} alt="" fetchPriority="high" />
      </picture>
      <Seal />
      <div className="hc-title">
        <h1>The Halcyon Continent</h1>
        <p>Not on the map of my work</p>
      </div>
      <nav aria-label="Places on the map">
        <ul>
          {WORLDS.map((w) => {
            const { wide, tall } = PLACES[w.id];
            const inner = (
              <>
                <svg viewBox="0 0 100 100" aria-hidden>
                  <path pathLength={1} d="M62 5C24 0 3 26 5 54C7 84 32 97 58 95C86 92 98 68 95 44C92 18 72 4 44 8" />
                </svg>
                <span className="hc-name">{w.name}</span>
                {w.soon && <span className="hc-soon">{w.soon}</span>}
              </>
            );
            return (
              <li key={w.id} style={{ "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%`, "--tx": `${tall[0]}%`, "--ty": `${tall[1]}%` } as React.CSSProperties}>
                {w.href ? <Link href={w.href}>{inner}</Link> : <div>{inner}</div>}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
