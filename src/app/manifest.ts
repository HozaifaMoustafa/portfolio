import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/*
 * What a phone needs to install the site as an app. Without it Android stretched the small tab icon over a white screen.
 * No "maskable" icon on purpose: with one, Android cuts the icon to its own shape, and Hozaifa wants the circle.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE.name,
    short_name: "Hozaifa",
    description: SITE.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#13162e",
    theme_color: "#13162e",
    icons: [
      { src: "/app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
