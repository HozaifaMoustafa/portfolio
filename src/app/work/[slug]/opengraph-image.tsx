import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";
import { getProjectFacts } from "@/lib/portfolio-files";
import { WITH_PAGE, withFacts } from "@/content/projects";

export const alt = "A case study by Hozaifa Moustafa.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return WITH_PAGE.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = WITH_PAGE.find((x) => x.slug === slug);
  const p = found && withFacts(found, await getProjectFacts());
  return ogCard({ eyebrow: p ? `Case study · ${p.disciplines[0]}` : "Case study", title: p?.title ?? "Case study", subtitle: p?.oneLiner });
}
