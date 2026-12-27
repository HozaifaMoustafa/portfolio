import type { Metadata } from "next";
import Onward from "@/components/halcyon/Onward";
import OldLibrary from "@/components/halcyon/OldLibrary";
import { SHELVES } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "The library",
  description: "The novels, manga and tech books Hozaifa Moustafa goes back to, on an old candlelit shelf.",
  alternates: { canonical: "/halcyon/library" },
};

export default function LibraryPage() {
  return (
    <main id="main" tabIndex={-1} className="hc-library">
      <OldLibrary shelves={SHELVES} />
      <Onward from="library" />
    </main>
  );
}
