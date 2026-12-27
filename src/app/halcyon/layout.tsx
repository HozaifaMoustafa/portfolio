import type { Viewport } from "next";
import Link from "next/link";
import BirdSong from "@/components/halcyon/BirdSong";
import { FONTS } from "@/components/halcyon/fonts";
import "./halcyon.css";

export const viewport: Viewport = { themeColor: "#120706" };

export default function HalcyonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hc ${FONTS}`}>
      <a href="#main" className="hc-skip">
        Skip to content
      </a>
      <header className="hc-top">
        <Link href="/halcyon" className="hc-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark-red.svg" alt="" width={55} height={48} />
          <span>The Halcyon Continent</span>
        </Link>
        <Link href="/">Back to the blue side</Link>
      </header>
      {children}
      <BirdSong />
    </div>
  );
}
