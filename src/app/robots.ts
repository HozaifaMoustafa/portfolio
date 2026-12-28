import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Staging and previews stay out of search results (see also the noindex header in next.config.ts).
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin"] },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
