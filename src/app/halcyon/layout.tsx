import type { Viewport } from "next";
import Link from "next/link";
import BirdSong from "@/components/halcyon/BirdSong";
import { FONTS } from "@/components/halcyon/fonts";
import "./halcyon.css";

export const viewport: Viewport = { themeColor: "#140b10" };

export default function HalcyonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hc ${FONTS}`}>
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
