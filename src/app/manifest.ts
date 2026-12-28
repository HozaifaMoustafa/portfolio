import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/*
 * What a phone needs to install the site as an app. Without it Android stretched the small tab icon over a white screen.
 * The "maskable" icons fill their square, so Android cuts them to the same shape as the phone's other icons.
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
    icons: [192, 512].flatMap((size) => [
      { src: `/app/bold-maskable-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "maskable" as const },
      { src: `/app/bold-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" as const },
    ]),
  };
}
