import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import SubscribeBox from "@/components/notes/SubscribeBox";
import { SHARED_BASE, TRACKS } from "@/content/roadmaps";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Data roadmaps",
  description:
    "A map of the data world: data analysis, data engineering and data science, what they share, and a personal roadmap built from the course Hozaifa Moustafa teaches.",
  alternates: { canonical: "/roadmaps" },
};

export default function RoadmapsPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-dim">Roadmaps</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            The data world, and where you fit in it.
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">
            Three jobs share one base. Start with what they have in common, then pick the track that matches the work you
            want to do. Each roadmap comes from the courses I teach, and reshapes itself around your answers.
          </p>

          <section aria-labelledby="base-title" className="mt-16">
            <h2 id="base-title" className="font-serif text-2xl font-semibold tracking-tight">
              What every track shares
            </h2>
            <ul className="mt-6 grid gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {SHARED_BASE.map((b) => (
                <li key={b.title}>
                  <p className="font-medium text-starlight">{b.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{b.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="tracks-title" className="mt-16">
            <h2 id="tracks-title" className="font-serif text-2xl font-semibold tracking-tight">
              Then pick a track
            </h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-3">
              {TRACKS.map((t) => {
                const inner = (
                  <>
                    <span className={`text-xs font-medium ${t.ready ? "text-feather-soft" : "text-dim"}`}>
                      {t.ready ? "Ready · personal roadmap" : "Coming soon"}
                    </span>
                    <span className="mt-3 font-serif text-[clamp(24px,2.4vw,30px)] font-semibold leading-tight tracking-tight">{t.name}</span>
                    <span className="mt-2 text-base text-starlight">{t.oneLiner}</span>
                    <span className="mt-2 text-sm leading-relaxed text-muted">{t.does}</span>
                    {t.by ? <span className="mt-3 text-xs text-dune">By {t.by}</span> : null}
                    <span className="mt-4 flex flex-wrap gap-2">
                      {t.tools.map((x) => (
                        <span key={x} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                          {x}
                        </span>
                      ))}
                    </span>
                    {t.ready ? (
                      <span className="mt-6 text-sm font-medium text-feather-soft">
                        Build my roadmap <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                      </span>
                    ) : (
                      <span className="mt-6 text-sm text-dim">I&apos;m writing this one now.</span>
                    )}
                  </>
                );
                return (
                  <li key={t.slug}>
                    {t.ready ? (
                      <Link
                        href={`/roadmaps/${t.slug}`}
                        className="group flex h-full flex-col rounded-3xl border border-line bg-night-raised/40 p-7 transition-colors hover:border-feather"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex h-full flex-col rounded-3xl border border-dashed border-line p-7">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {hasDb() ? (
            <div className="mt-16 max-w-2xl">
              <p className="mb-3 text-sm text-muted">Want to know when the data engineering and data science roadmaps are ready?</p>
              <SubscribeBox />
            </div>
          ) : null}
        </div>
      </main>
    </>
  );
}
