import type { Metadata } from "next";
import Shelves from "@/components/halcyon/Shelves";
import World from "@/components/halcyon/World";
import { SHELVES } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "The library",
  description: "The novels, manga and tech books Hozaifa Moustafa goes back to.",
  alternates: { canonical: "/halcyon/library" },
};

export default function LibraryPage() {
  return (
    <World id="library" title="The library" intro="The stories and the books I go back to. Pull one off the shelf.">
      <Shelves shelves={SHELVES} />
    </World>
  );
}
