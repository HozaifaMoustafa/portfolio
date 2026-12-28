import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";
import { getShowcase, getShowcaseEntry } from "@/lib/showcase-db";

export const alt = "A student project from the showcase.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export async function generateStaticParams() {
  const entries = await getShowcase();
  return entries.length ? entries.map((e) => ({ slug: e.slug })) : [{ slug: "_" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getShowcaseEntry(slug);
  return ogCard({
    eyebrow: e ? `Student showcase · ${e.tool}` : "Student showcase",
    title: e?.title ?? "Student showcase",
    subtitle: e ? `By ${e.team.join(", ")}${e.company ? ` · for ${e.company}` : ""}` : undefined,
  });
}
