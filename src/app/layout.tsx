import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { SITE } from "@/lib/site";
import SiteFooter from "@/components/SiteFooter";
import FooterGate from "@/components/FooterGate";
import Visits from "@/components/Visits";
import SitePalette from "@/components/SitePalette";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline.replace(/\.$/, "")}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  // Added to an iPhone's home screen: its name, no browser bars, and a dark status bar.
  appleWebApp: { capable: true, title: "Hozaifa", statusBarStyle: "black" },
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  // No title, description or url here: each page's own title and description fill the social tags,
  // and every page has its own share card (opengraph-image files). Hard-coding them made every shared
  // link look like the home page.
  openGraph: { type: "website", locale: "en_US", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership check (not a secret). Keep it, or Search Console loses access.
  verification: { google: "SELOO6viJ6Z1v3A2N14NREqj2zPkhuSxBrvnis0k8RM" },
};

export const viewport: Viewport = { themeColor: "#13162e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body>
        {/* A saved light theme, applied before the first paint (see src/lib/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("theme")==="light"){document.documentElement.dataset.theme="light";if(!location.pathname.startsWith("/halcyon"))document.querySelector("meta[name=theme-color]")?.setAttribute("content","#fdfcf9")}}catch{}` }} />
        {children}
        <SitePalette />
        <Visits />
        <Suspense fallback={null}>
          <FooterGate>
            <SiteFooter />
          </FooterGate>
        </Suspense>
      </body>
    </html>
  );
}
