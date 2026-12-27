import type { Metadata } from "next";
import Link from "next/link";
import Constellation from "@/components/halcyon/Constellation";
import { WORLDS } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "The Halcyon Continent",
  description: "The other side of Hozaifa Moustafa: photos, books, music, chess and a novel in progress, on one map of stars.",
  alternates: { canonical: "/halcyon" },
};

const COAST_TALL = "3,2 18,0.6 36,2.4 58,0.5 78,2.2 96,1 99,12 95.5,22 99,34 96,47 99.5,58 95.5,70 99,82 96,97 80,99.4 60,97.7 40,99.5 22,97.8 4,99 1,86 4.5,74 0.5,62 4,50 1,38 4.5,26 1,14";
const COAST = "4,30 13,16 28,23 40,12 54,18 66,7 78,15 90,11 97,28 92,46 99,62 92,82 80,96 66,91 54,101 43,94 29,100 15,89 5,88 1,70 7,56 1,42";

export default function HalcyonMap() {
  return (
    <main id="main" tabIndex={-1} className="hc-mapPage">
      <div className="hc-title">
        <h1>The Halcyon Continent</h1>
        <p>Not on the map of my work. Pick a star.</p>
      </div>
      <div className="hc-map">
        <svg className="hc-coast" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polygon className="hc-wide" points={COAST} />
          <polygon className="hc-tall" points={COAST_TALL} />
        </svg>
        <svg className="hc-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d="M31 36Q38 36 42 42M69 34Q62 34 58 42M28 66Q36 64 42 56M72 66Q64 64 58 56M43 70L46 66M57 70L54 66" />
        </svg>
        <nav aria-label="Worlds">
          <ul>
            {WORLDS.map((w) => {
              const inner = (
                <>
                  <Constellation id={w.id} />
                  <span className="hc-name">{w.name}</span>
                  <span className="hc-line">{w.soon ?? w.line}</span>
                </>
              );
              return (
                <li key={w.id} className={`hc-w hc-w-${w.id}`}>
                  {w.href ? <Link href={w.href}>{inner}</Link> : <div className="hc-soon">{inner}</div>}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <div className="hc-games">
        <p className="sr-only">Floating around the map, a nod to games I love: Minecraft, Red Dead Redemption and Assassin&apos;s Creed Black Flag.</p>
        <Constellation id="ship" className="hc-g hc-g-ship" />
        <Constellation id="hat" className="hc-g hc-g-hat" />
        <Constellation id="block" className="hc-g hc-g-block" />
      </div>
    </main>
  );
}
