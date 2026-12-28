import Link from "next/link";
import { DOMAINS, TOOLS, type ShowcaseEntry } from "@/content/showcase";
import { COURSE_DESIGN } from "@/content/about";

/*
 * Teaching: closes the intro's promise ("...and I teach others to do the same").
 * Numbers and places are from Hozaifa's resume and LinkedIn, approved for the site on 2026-12-19.
 * Student work and reviews come later, only with consent (see "Content honesty" in DESIGN.md).
 * The course design (the same across Hozaifa's classes, not one school) is from Hozaifa's private teaching-materials repo (HozaifaMoustafa/roadmaps,
 * co-written with a co-instructor). Don't link it: it holds answer keys. Every company in it is fictional.
 */

const PLACES = [
  { where: "EraaSoft", role: "Data analysis instructor", when: "Sep 2026 – now", note: "Arabic & English" },
  { where: "Arabian Academy", role: "Data analysis instructor", when: "Sep 2025 – Oct 2026", note: "400+ graduates" },
  { where: "Pharos University", role: "Volunteer programming instructor", when: "Summers 2023 – 2025", note: "Three cohorts" },
];


export default function Teaching({ showcase = [], submitHref = "/showcase" }: { showcase?: ShowcaseEntry[]; submitHref?: string }) {
  const latest = showcase.slice(-2).reverse();
  return (
    <section
      id="teaching"
      aria-labelledby="teaching-title"
      className="border-t border-line bg-night-deep px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]"
    >
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.15fr] md:gap-16">
        <div className="md:sticky md:top-28 md:row-span-2 md:self-start">
          <h2
            id="teaching-title"
            className="font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight"
          >
            <span className="text-feather-soft">400+</span> graduates taught to work with real data.
          </h2>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted">
            I teach the process I use at work, up to building automated daily, weekly and monthly data pipelines.
          </p>
        </div>
        <ul className="border-t border-line self-start">
          {PLACES.map((p) => (
            <li key={p.where} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line py-5">
              <p className="font-serif text-xl font-semibold tracking-tight">{p.where}</p>
              <p className="text-right text-sm text-muted">{p.when}</p>
              <p className="text-sm text-muted">{p.role}</p>
              <p className="text-right font-mono text-xs text-feather-soft">{p.note}</p>
            </li>
          ))}
        </ul>
        <div className="md:col-start-2">
          <h3 className="font-serif text-xl font-semibold tracking-tight">How my data analysis course is built</h3>
          <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-muted">
            {COURSE_DESIGN}
          </p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
            <dt className="text-dim">Tools</dt>
            <dd className="flex flex-wrap gap-2">
              {TOOLS.map((t) => (
                <span key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{t}</span>
              ))}
            </dd>
            <dt className="text-dim">Domains</dt>
            <dd className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => (
                <span key={d} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{d}</span>
              ))}
            </dd>
          </dl>
          <div className="mt-10">
            <p className="text-sm font-medium text-dim">Free from my classes</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              <li>
                <Link
                  href="/roadmaps/data-analysis"
                  className="group block h-full rounded-2xl border border-line p-4 transition-colors hover:border-feather"
                >
                  <span className="text-xs text-dim">Roadmap · personal</span>
                  <span className="mt-1 block font-serif text-lg font-semibold leading-snug tracking-tight">
                    Your data analysis roadmap
                  </span>
                  <span className="mt-1 block text-sm text-muted">The course path, reshaped around your answers. Built with Asma Magdy.</span>
                </Link>
              </li>
              <li>
                <a
                  href="/teaching/personal-branding-for-data-analysts.pdf"
                  className="group block h-full rounded-2xl border border-line p-4 transition-colors hover:border-feather"
                >
                  <span className="text-xs text-dim">Slides · PDF, 12 pages</span>
                  <span className="mt-1 block font-serif text-lg font-semibold leading-snug tracking-tight">
                    Personal branding for data analysts
                  </span>
                  <span className="mt-1 block text-sm text-muted">LinkedIn, a portfolio that gets read, and showing Power BI work.</span>
                </a>
              </li>
            </ul>
          </div>
          {latest.length > 0 ? (
            <div className="mt-10">
              <p className="text-sm font-medium text-dim">From the student showcase</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {latest.map((e) => (
                  <li key={e.slug}>
                    <Link href={`/showcase/${e.slug}`} className="block h-full rounded-2xl border border-line p-4 transition-colors hover:border-feather">
                      <span className="text-xs text-dim">
                        {e.tool} · {e.domain}
                      </span>
                      <span className="mt-1 block font-serif text-lg font-semibold leading-snug tracking-tight">{e.title}</span>
                      <span className="mt-1 block text-sm text-muted">By {e.team.join(", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/showcase" className="mt-5 inline-block text-sm font-medium text-feather-soft hover:underline">
                See all {showcase.length} project{showcase.length > 1 ? "s" : ""} <span aria-hidden>→</span>
              </Link>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
              <Link href="/showcase" className="text-feather-soft hover:underline">
                See the student showcase <span aria-hidden>→</span>
              </Link>
              <a href={submitHref} className="text-muted hover:text-starlight">
                Students: build a project with me
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
