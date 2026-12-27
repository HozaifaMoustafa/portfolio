import type { Viewport } from "next";
import Link from "next/link";
import { Alegreya, Amiri, Rakkas } from "next/font/google";
import Sky from "@/components/halcyon/Sky";
import "./halcyon.css";

const rakkas = Rakkas({ weight: "400", subsets: ["latin", "arabic"], variable: "--font-rakkas" });
const alegreya = Alegreya({ subsets: ["latin"], variable: "--font-alegreya" });
const amiri = Amiri({ weight: "400", subsets: ["arabic"], variable: "--font-amiri", preload: false });

export const viewport: Viewport = { themeColor: "#1f0518" };

export default function HalcyonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hc ${rakkas.variable} ${alegreya.variable} ${amiri.variable}`}>
      <Sky />
      <a href="#main" className="hc-skip">
        Skip to content
      </a>
      <header className="hc-top">
        <Link href="/halcyon" className="hc-brand">
          The Halcyon Continent
        </Link>
        <Link href="/">Back to the blue side</Link>
      </header>
      {children}
    </div>
  );
}
