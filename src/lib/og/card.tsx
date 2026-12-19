import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { SITE } from "@/lib/site";

/*
 * Shared Desert Night share card (1200×630) for opengraph-image files: the mark, an eyebrow, the title in
 * Fraunces and a one-line subtitle. Fonts are Latin subsets in src/lib/og/fonts (SIL OFL); text in other
 * scripts falls back to the renderer's default font.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const C = { night: "#13162e", deep: "#0c0e20", star: "#f4efe2", muted: "#a3a5c6", dim: "#8285b3", dust: "#5c5f8f", feather: "#4f86e0", soft: "#6f9bea", line: "#2a2f57" };

// Fixed background stars (x, y, r), so every card shares the same sky.
const STARS: [number, number, number][] = [
  [940, 70, 2], [1080, 150, 1.5], [1150, 60, 1], [860, 210, 1], [1010, 260, 2.5], [1120, 330, 1], [780, 120, 1.5],
  [1180, 470, 1.5], [990, 520, 1], [1070, 590, 2], [700, 560, 1], [620, 40, 1], [1160, 230, 1],
];

// Cached so cards rendered at runtime (notes and projects added after the build) don't count as uncached IO.
async function load(): Promise<{ fraunces: Uint8Array; inter: Uint8Array; mark: string }> {
  "use cache";
  cacheLife("max");
  const [fraunces, inter, mark] = await Promise.all([
    readFile(join(process.cwd(), "src/lib/og/fonts/Fraunces-SemiBold-latin.ttf")),
    readFile(join(process.cwd(), "src/lib/og/fonts/Inter-Regular-latin.ttf")),
    readFile(join(process.cwd(), "public/brand/mark-night-transparent.svg"), "base64"),
  ]);
  return { fraunces: new Uint8Array(fraunces), inter: new Uint8Array(inter), mark: `data:image/svg+xml;base64,${mark}` };
}

/** The exact bytes of a (possibly offset) view, as the ArrayBuffer the image renderer wants. */
const exact = (u: Uint8Array) => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer;

/** Shortens at a word boundary and adds an ellipsis. */
const clip = (s: string, n: number) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  const at = cut.lastIndexOf(" ");
  return (at > n * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:.·-]+$/, "") + "…";
};

export async function ogCard({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const { fraunces, inter, mark } = await load();
  const t = clip(title, 90);
  const size = t.length > 60 ? 60 : t.length > 36 ? 72 : 88;
  const host = new URL(SITE.url).host;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `linear-gradient(135deg, ${C.night} 0%, ${C.deep} 100%)`, fontFamily: "Inter" }}>
        {STARS.map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: i % 4 === 0 ? C.star : C.dust }} />
        ))}
        <div style={{ position: "absolute", left: 0, top: 0, width: 8, height: "100%", background: C.feather }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 80px 56px 88px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} width={76} height={76} alt="" />
            <div style={{ display: "flex", fontSize: 26, color: C.soft, letterSpacing: 0.5 }}>{eyebrow}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 960 }}>
            <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: size, lineHeight: 1.08, color: C.star, letterSpacing: -0.3 }}>{t}</div>
            {subtitle && <div style={{ display: "flex", fontSize: 30, lineHeight: 1.35, color: C.muted }}>{clip(subtitle, 105)}</div>}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: C.dim, borderTop: `1px solid ${C.line}`, paddingTop: 24 }}>
            <div style={{ display: "flex", color: C.star, fontFamily: "Fraunces", fontSize: 28 }}>{SITE.name}</div>
            <div style={{ display: "flex" }}>{host}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Fraunces", data: exact(fraunces), weight: 600, style: "normal" },
        { name: "Inter", data: exact(inter), weight: 400, style: "normal" },
      ],
    },
  );
}
