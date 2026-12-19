import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { WITH_PAGE } from "@/content/projects";
import { getShowcase } from "@/lib/showcase-db";

// Add each new page here (e.g. /about) as it ships. Case studies are added automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const showcase = await getShowcase();
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE.url}/work`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/showcase`, changeFrequency: "weekly", priority: 0.6 },
    ...showcase.map((e) => ({ url: `${SITE.url}/showcase/${e.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...WITH_PAGE.map((p) => ({ url: `${SITE.url}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
