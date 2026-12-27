import type { Metadata } from "next";
import ChessGame from "@/components/halcyon/ChessGame";
import World from "@/components/halcyon/World";

export const metadata: Metadata = {
  title: "Chess",
  description: "Play chess in your browser, with glass pieces taken from a photo by Hozaifa Moustafa.",
  alternates: { canonical: "/halcyon/chess" },
  openGraph: { images: ["/halcyon/photos/chess.webp"] },
};

export default function ChessPage() {
  return (
    <World id="chess" title="Waiting for the champ" intro="Clear glass against blue, like the set in my photo. You play clear, and you move first.">
      <ChessGame />
    </World>
  );
}
