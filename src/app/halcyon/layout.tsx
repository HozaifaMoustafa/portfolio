import type { Viewport } from "next";
import Link from "next/link";
import { Alegreya, Amiri, IM_Fell_English } from "next/font/google";
import BirdSong from "@/components/halcyon/BirdSong";
import "./halcyon.css";

// IM Fell is cut from type used in the 1600s, the same age as the map.
const fell = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell" });
const alegreya = Alegreya({ subsets: ["latin"], variable: "--font-alegreya" });
const amiri = Amiri({ weight: "400", subsets: ["arabic"], variable: "--font-amiri", preload: false });

export const viewport: Viewport = { themeColor: "#140b10" };

export default function HalcyonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hc ${fell.variable} ${alegreya.variable} ${amiri.variable}`}>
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
      <BirdSong />
    </div>
  );
}
