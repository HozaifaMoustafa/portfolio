import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Add each new page here (e.g. /work, /about) as it ships.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url, changeFrequency: "monthly", priority: 1 }];
}
