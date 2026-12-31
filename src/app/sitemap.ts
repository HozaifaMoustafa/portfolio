import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { WORLDS } from "@/content/halcyon";
import { WORKS } from "@/content/words";
import { LAB_TOOLS } from "@/content/lab";
import { WITH_PAGE } from "@/content/projects";
import { getShowcase } from "@/lib/showcase-db";
import { getPublishedNotes } from "@/lib/notes-db";
import { getNow } from "@/lib/now-db";
import { askEnabled } from "@/lib/ask/config";

// Add each new page here (e.g. /about) as it ships. Case studies are added automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [showcase, notes, now] = await Promise.all([getShowcase(), getPublishedNotes(), getNow()]);
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE.url}/de`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/work`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/work/nyc-taxi-weather/dashboard`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/work/live-wiki-edits/dashboard`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/work/stc-tv/dashboard`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE.url}/work/samsung-reviews/dashboard`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE.url}/start`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/notes`, changeFrequency: "weekly", priority: 0.7 },
    ...notes.map((n) => ({ url: `${SITE.url}/notes/${n.slug}`, lastModified: n.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...(now ? [{ url: `${SITE.url}/now`, lastModified: now.updated, changeFrequency: "monthly" as const, priority: 0.6 }] : []),
    ...(askEnabled() ? [{ url: `${SITE.url}/ask`, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
    { url: `${SITE.url}/roadmaps`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/roadmaps/data-analysis`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/lab`, changeFrequency: "monthly", priority: 0.7 },
    ...LAB_TOOLS.map((t) => ({ url: `${SITE.url}/lab/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...["/ar/lab/resume-check", "/ar/lab/clean-file", "/ar/lab/dashboard-check", "/ar/showcase/submit"].map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE.url}/showcase`, changeFrequency: "weekly", priority: 0.6 },
    ...showcase.map((e) => ({ url: `${SITE.url}/showcase/${e.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    { url: `${SITE.url}/halcyon`, changeFrequency: "monthly", priority: 0.6 },
    ...WORLDS.flatMap((w) => (w.href ? [{ url: `${SITE.url}${w.href}`, changeFrequency: "monthly" as const, priority: 0.5 }] : [])),
    ...WORKS.map((w) => ({ url: `${SITE.url}/halcyon/words/${w.id}`, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...WITH_PAGE.map((p) => ({ url: `${SITE.url}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
