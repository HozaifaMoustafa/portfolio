import type { Metadata } from "next";
import Spectrum from "@/components/halcyon/Spectrum";
import { PHOTOS } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "Photos",
  description: "Twenty photographs by Hozaifa Moustafa, arranged by colour, from a blue night to a red dusk. Mostly Alexandria.",
  alternates: { canonical: "/halcyon/photos" },
  openGraph: { images: ["/halcyon/photos/lighthouse.webp"] },
};

export default function PhotosPage() {
  return <Spectrum photos={PHOTOS} />;
}
