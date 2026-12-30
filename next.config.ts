import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Student showcase screenshots are shrunk in the browser (max 1.5 MB) and sent through a Server Action.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // Share cards (src/lib/og/card.tsx) read these at runtime for notes and projects added after the build.
  outputFileTracingIncludes: {
    "/notes/[slug]/opengraph-image": ["./src/lib/og/fonts/*.ttf", "./public/brand/mark-night-transparent.svg"],
    "/showcase/[slug]/opengraph-image": ["./src/lib/og/fonts/*.ttf", "./public/brand/mark-night-transparent.svg"],
  },
  // Staging and previews must never show up in search results.
  headers: async () => (process.env.VERCEL_ENV === "preview" ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }] : []),
  // The short address for students, on slides and in the QR code (scripts/make-student-qr.py).
  // A phone set to Arabic gets the Arabic form.
  redirects: async () => [
    // The address before 2026-12-31. The API stays reachable there (a redirect drops the novel key), and so does Google's check file.
    { source: "/:path((?!api/|google30f023b5f7c07a3a).*)", has: [{ type: "host", value: "hozaifamoustafa.vercel.app" }], destination: "https://hozaifamoustafa.com/:path", permanent: true },
    // The CSV report became a tool that hands back a clean file.
    { source: "/lab/data-quality", destination: "/lab/clean-file", permanent: true },
    { source: "/students", has: [{ type: "header", key: "accept-language", value: "ar.*" }], destination: "/ar/showcase/submit", permanent: false },
    { source: "/students", destination: "/showcase/submit", permanent: false },
    // The link Hozaifa sends to people whose words he wants.
    { source: "/recommend", has: [{ type: "header", key: "accept-language", value: "ar.*" }], destination: "/ar/testimonial", permanent: false },
    { source: "/recommend", destination: "/testimonial", permanent: false },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
