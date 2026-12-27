import type { Metadata } from "next";
import LivingBook from "@/components/halcyon/LivingBook";
import Onward from "@/components/halcyon/Onward";

export const metadata: Metadata = {
  title: "The novel",
  description: "A novel by Hozaifa Moustafa, told in chapters in Arabic and English. The first one is being written.",
  alternates: { canonical: "/halcyon/novel" },
};

export default function NovelPage() {
  return (
    <main id="main" tabIndex={-1} className="hc-novel">
      <LivingBook />
      <Onward from="novel" />
    </main>
  );
}
