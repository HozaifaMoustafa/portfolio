import type { Metadata } from "next";
import OldMap from "@/components/halcyon/OldMap";
import StarFlight from "@/components/halcyon/StarFlight";

export const metadata: Metadata = {
  title: "The Halcyon Continent",
  description: "The other side of Hozaifa Moustafa: photos, books, chess and a novel in progress, on one old map.",
  alternates: { canonical: "/halcyon" },
  openGraph: { images: ["/halcyon/map-wide.webp"] },
};

export default function HalcyonMap() {
  return (
    <main id="main" tabIndex={-1} className="hc-mapPage">
      <StarFlight />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark-red.svg" alt="" width={420} height={366} className="hc-first" />
      <OldMap />
      <p className="hc-credit">
        Drawn on the map: a nod to Minecraft, Red Dead Redemption and Assassin&apos;s Creed Black Flag. Music: Beethoven, Für Elise. Piano: Salamander Grand by Alexander Holm,{" "}
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>, shortened.
      </p>
    </main>
  );
}
