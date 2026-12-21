import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Nav from "@/components/Nav";
import RoadmapGuide from "@/components/roadmap/RoadmapGuide";
import { COURSE_PATH, MODULES, TOOL_INFO, type Tool, DA_AUTHORS } from "@/content/roadmaps";
import { askEnabled } from "@/lib/ask/config";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Data analysis roadmap",
  description:
    "The data analysis roadmap from the course Hozaifa Moustafa teaches: Excel, Power BI, SQL and Python, each ending in a project. Answer a few questions and it reshapes around you.",
  alternates: { canonical: "/roadmaps/data-analysis" },
};

const SECTIONS: Tool[] = [...COURSE_PATH, "ml", "extra", "career"];

export default function DataAnalysisRoadmapPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-dim print:hidden">
            <Link href="/roadmaps" className="hover:text-starlight">
              Roadmaps
            </Link>{" "}
            / Data analysis
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Your data analysis roadmap.
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted print:hidden">
            This is the path I teach: four tools in order, each one ending in a project you can show. Answer a few questions
            and it reshapes around you, skipping what you know and cutting what you don&apos;t need.
          </p>
          <p className="mt-4 text-sm text-dune">Built by {DA_AUTHORS}, from the course materials we wrote together.</p>

          <section aria-label="Make it yours" className="mt-12 max-w-3xl">
            <Suspense fallback={<div className="h-64 rounded-3xl border border-line bg-night-raised/40" />}>
              <RoadmapGuide aiEnabled={askEnabled()} saveEnabled={hasDb()} />
            </Suspense>
          </section>

          <section aria-labelledby="full-title" className="mt-24 border-t border-line pt-12 print:hidden">
            <h2 id="full-title" className="font-serif text-[clamp(28px,3.2vw,40px)] font-semibold tracking-tight">
              The full roadmap
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">
              Everything the personal version picks from. In the course, each module is one guided session of about five
              hours, followed by practice on a project.
            </p>
            <ol className="mt-10 space-y-14">
              {SECTIONS.map((tool, i) => {
                const mods = MODULES.filter((m) => m.tool === tool);
                const info = TOOL_INFO[tool];
                return (
                  <li key={tool} className="grid gap-6 md:grid-cols-[220px_1fr]">
                    <div>
                      <p className="text-sm font-medium text-dim">{i < COURSE_PATH.length ? `Stage ${i + 1}` : "Extra"}</p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold tracking-tight">{info.name}</h3>
                    </div>
                    <div>
                      <ul className="grid gap-5 sm:grid-cols-2">
                        {mods.map((m) => (
                          <li key={m.id} className="rounded-2xl border border-line p-5">
                            <p className="font-serif text-lg font-semibold leading-snug tracking-tight">{m.title}</p>
                            <p className="mt-1 text-sm leading-relaxed text-muted">{m.outcome}</p>
                            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted marker:text-dust">
                              {m.topics.map((t) => (
                                <li key={t}>{t}</li>
                              ))}
                            </ul>
                            {m.link ? (
                              <a href={m.link.href} className="mt-3 inline-block text-sm text-feather-soft underline underline-offset-[3px]">
                                {m.link.label}
                              </a>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                      {info.project ? <p className="mt-5 max-w-[66ch] text-sm leading-relaxed text-dune">{info.project}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </main>
    </>
  );
}
