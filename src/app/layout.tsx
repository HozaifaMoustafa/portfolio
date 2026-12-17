import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: { default: "Hozaifa Moustafa", template: "%s · Hozaifa Moustafa" },
  description:
    "Data, from pipeline to production. Data pipelines, machine-learning models, and the students I teach to build them.",
  openGraph: { title: "Hozaifa Moustafa", description: "Data, from pipeline to production.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#13162e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
