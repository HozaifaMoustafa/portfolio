import type { Metadata } from "next";
import Album from "@/components/halcyon/Album";
import World from "@/components/halcyon/World";
import { PHOTOS } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "Photos",
  description: "Photographs by Hozaifa Moustafa: the sea, the sky and the streets of Alexandria, 2019 to 2022.",
  alternates: { canonical: "/halcyon/photos" },
  openGraph: { images: ["/halcyon/photos/lighthouse.webp"] },
};

export default function PhotosPage() {
  return (
    <World id="photos" title="Photos" intro="The sea, the sky and the streets, mostly in Alexandria, mostly when the light is leaving. 2019 to 2022, in order.">
      <Album photos={PHOTOS} />
    </World>
  );
}
