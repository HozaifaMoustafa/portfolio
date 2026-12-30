import Mark from "@/components/Mark";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { getNow } from "@/lib/now-db";
import { askEnabled } from "@/lib/ask/config";

/*
 * The end of every page is the horizon from the identity's story: "a calm desert sky with warm lights below".
 * Dust stars above, a dune ridge, and a few warm lights (Alexandria) under it, with the mark resting on the line.
 * Rendered once in the root layout (hidden on /admin by FooterGate), so every page ends the same, designed way.
 */

// Fixed positions (viewBox 1440 x 150), so the server and the browser draw the same sky.
const DUST = [
  [60, 22, 0.9],
  [170, 58, 0.5],
  [262, 14, 0.7],
  [380, 44, 0.4],
  [498, 26, 0.8],
  [610, 62, 0.45],
  [702, 18, 0.6],
  [822, 48, 0.75],
  [930, 30, 0.4],
  [1046, 12, 0.85],
  [1150, 54, 0.5],
  [1248, 24, 0.7],
  [1342, 46, 0.45],
  [1410, 16, 0.6],
] as const;
// Warm lights below the ridge, clustered toward the right like a coastline city.
const LIGHTS = [
  [1010, 128, 0.5],
  [1052, 122, 0.8],
  [1080, 131, 0.6],
  [1118, 125, 0.9],
  [1146, 133, 0.55],
  [1170, 121, 0.75],
  [1204, 129, 0.85],
  [1236, 124, 0.6],
  [1268, 132, 0.7],
  [1300, 126, 0.5],
  [1338, 130, 0.65],
  [280, 132, 0.45],
  [318, 127, 0.6],
] as const;

const RIDGE =
  "M0,104 C180,92 300,84 460,96 C620,108 720,112 880,100 C1040,88 1180,82 1300,92 C1370,98 1410,102 1440,100";
const RIDGE_FAR =
  "M0,96 C140,80 320,70 520,82 C700,93 840,74 1020,72 C1180,70 1320,84 1440,80";

export default async function SiteFooter() {
  const now = await getNow();
  const ask = askEnabled();

  const groups: {
    title: string;
    links: { href: string; label: string; external?: boolean; lang?: string }[];
  }[] = [
    {
      title: "The work",
      links: [
        { href: "/start", label: "Start a project" },
        { href: "/work", label: "Work" },
        { href: "/notes", label: "Notes" },
        { href: "/lab", label: "Lab" },
        { href: "/roadmaps", label: "Roadmaps" },
        ...(ask ? [{ href: "/ask", label: "Ask my work" }] : []),
      ],
    },
    {
      title: "About me",
      links: [
        { href: "/about", label: "About" },
        { href: "/about#resume", label: "Resume" },
        ...(now ? [{ href: "/now", label: "Now" }] : []),
        { href: "/showcase", label: "Student showcase" },
        { href: "/halcyon", label: "The Halcyon Continent" },
      ],
    },
    {
      title: "Elsewhere",
      links: [
        { href: SITE.linkedin, label: "LinkedIn", external: true },
        { href: SITE.github, label: "GitHub", external: true },
        { href: "/notes/rss.xml", label: "RSS feed" },
        { href: "/de", label: "Deutsch", lang: "de" },
      ],
    },
  ];

  return (
    <footer className="bg-night print:hidden">
      {/* Full-width horizon: sky above the ridge is the page's night, the ground below is night-deep. */}
      <div className="relative">
        <svg
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          className="block h-28 w-full md:h-40"
          aria-hidden
        >
          {DUST.map(([x, y, o], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 4 === 0 ? 1.6 : 1.1}
              fill="var(--starlight)"
              opacity={o * 0.7}
            />
          ))}
          <path
            d={RIDGE_FAR}
            fill="none"
            stroke="var(--dune)"
            strokeOpacity={0.14}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          <path d={`${RIDGE} L1440,150 L0,150 Z`} fill="var(--night-deep)" />
          <path
            d={RIDGE}
            fill="none"
            stroke="var(--dune)"
            strokeOpacity={0.45}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
          {LIGHTS.map(([x, y, o], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={1.4}
              fill="var(--dune)"
              opacity={o}
            />
          ))}
        </svg>
        {/* The mark rests on the ridge (the ridge sits at about 65% of the strip's height near the left edge). */}
        <div className="pointer-events-none absolute inset-0 px-[max(5vw,16px)]">
          <div className="relative mx-auto h-full max-w-6xl">
            <Mark size={44} className="absolute left-0 top-[65%] size-10 -translate-y-[88%] rounded-lg md:size-11" />
          </div>
        </div>
      </div>

      <div className="bg-night-deep px-[max(5vw,16px)] pb-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 pt-4 md:grid-cols-[1.2fr_2fr]">
            <div>
              <p className="font-serif text-2xl font-semibold tracking-tight">
                {SITE.name}
              </p>
              <p className="mt-2 text-sm text-muted">
                Alexandria, Egypt · raised in KSA
              </p>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-4 inline-flex min-h-11 items-center text-base font-medium text-feather-soft underline decoration-line underline-offset-4 transition-colors hover:text-starlight hover:decoration-feather"
              >
                {SITE.email}
              </a>
            </div>
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-8 sm:grid-cols-3"
            >
              {groups.map((g) => (
                <div key={g.title}>
                  <p className="text-sm font-medium text-starlight">
                    {g.title}
                  </p>
                  <ul className="mt-2">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        {l.external ? (
                          <a
                            href={l.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-feather-soft sm:min-h-9"
                          >
                            {l.label}{" "}
                            <span aria-hidden className="ml-1">
                              ↗
                            </span>
                          </a>
                        ) : (
                          <Link
                            href={l.href}
                            lang={l.lang}
                            hrefLang={l.lang}
                            className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-feather-soft sm:min-h-9"
                          >
                            {l.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <p className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-dim">
            Desert Night: the H is a constellation, and the feather carries it.{" "}
            <i>Risho</i> means feathers.
          </p>
        </div>
      </div>
    </footer>
  );
}
