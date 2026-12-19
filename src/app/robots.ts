import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Preview deployments stay out of search results; only the live site is indexed.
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
