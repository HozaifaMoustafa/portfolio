import type { Metadata } from "next";
import Strings from "@/components/halcyon/Strings";
import World from "@/components/halcyon/World";
import { SONGS } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "Music",
  description: "Play Beethoven's Für Elise on seven strings of birds, and find the songs Hozaifa Moustafa loves.",
  alternates: { canonical: "/halcyon/music" },
};

export default function MusicPage() {
  return (
    <World id="music" title="Music" intro="Seven strings with a bird on each. Let them play Beethoven's Für Elise, or run your finger across and play your own.">
      <Strings />
      <section className="hc-songs" aria-labelledby="songs">
        <h2 id="songs">Songs I love</h2>
        <ul>
          {SONGS.map((s) => (
            <li key={s.title}>
              <span>
                <strong>{s.title}</strong> {s.by}
              </span>
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                Find it on Spotify<span className="sr-only">: {s.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </World>
  );
}
