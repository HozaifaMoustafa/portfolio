import type { Metadata } from "next";
import Link from "next/link";
import Onward from "@/components/halcyon/Onward";
import { StillPainting } from "@/components/halcyon/Painting";
import { WORKS } from "@/content/words";

export const metadata: Metadata = {
  title: "Words",
  description: "Poems and prose by Hozaifa Moustafa, in Arabic, each with a picture that paints itself as you read.",
  alternates: { canonical: "/halcyon/words" },
};

export default function WordsPage() {
  return (
    <main id="main" tabIndex={-1} className="hc-words">
      <header>
        <h1>Words</h1>
        <p>Things I wrote, in Arabic. Each one has its own picture, and it paints itself while you read.</p>
      </header>
      <ul>
        {WORKS.map((w) => (
          <li key={w.id}>
            <Link href={`/halcyon/words/${w.id}`} style={{ color: w.ink, "--g": w.bg } as React.CSSProperties}>
              <StillPainting id={w.id} step={w.still} />
              <span lang={w.original} dir="rtl">
                {w.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Onward from="words" />
    </main>
  );
}
