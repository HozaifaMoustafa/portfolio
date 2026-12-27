import type { Metadata } from "next";
import Lament from "@/components/halcyon/Lament";
import LivingBook from "@/components/halcyon/LivingBook";
import Onward from "@/components/halcyon/Onward";
import { getNovel } from "@/lib/novel-db";

export const metadata: Metadata = {
  title: "The novel",
  description: "A novel by Hozaifa Moustafa, told one chapter at a time, in Arabic and English.",
  alternates: { canonical: "/halcyon/novel" },
};

export default async function NovelPage() {
  const { title, cover, chapters } = await getNovel();
  return (
    <main id="main" tabIndex={-1} className="hc-novel">
      <LivingBook title={title} cover={cover} chapters={chapters} remember />
      <div className="grid justify-items-center px-4">
        <Lament />
      </div>
      <Onward from="novel" />
    </main>
  );
}
