import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";
import { startHref } from "@/content/services";
import LiveEmbed from "@/components/LiveEmbed";
import { SelectedCard } from "@/components/Work";
import CertificateCard from "@/components/CertificateCard";
import { CERTIFICATES } from "@/content/certificates";
import CaseFigure from "@/components/figures/CaseFigure";
import TaxiFlow from "@/components/taxi/TaxiFlow";
import TaxiNow from "@/components/taxi/TaxiNow";
import TaxiSource from "@/components/taxi/TaxiSource";
import ToolIcon from "@/components/ToolIcon";
import { askEnabled } from "@/lib/ask/config";
import { SELECTED, WITH_PAGE, projectLink } from "@/content/projects";

// Slugs published after the build (or a page revalidated by a tag) render on request, blocking, instead of
// failing the static-shell check: params are only known at runtime for them.
export const instant = false;

/*
 * A case study. Every one uses the same structure as "How I work" on the home page:
 * the question, then the data (source and pipeline), the method (model), what shipped (product), and my part.
 */

// Unknown slugs fall through to notFound() below (dynamicParams can't be used with cacheComponents).
export function generateStaticParams() {
  return WITH_PAGE.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = WITH_PAGE.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.oneLiner,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.oneLiner }, // image: work/[slug]/opengraph-image.tsx
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = WITH_PAGE.find((x) => x.slug === slug);
  if (!p?.caseStudy) notFound();
  const cs = p.caseStudy;
  const link = projectLink(p);
  const taxi = p.slug === "nyc-taxi-weather";
  const certificate = CERTIFICATES.find((c) => c.id === cs.certificate);
  const others = SELECTED.filter((x) => x.slug !== p.slug).slice(0, 2);

  const steps = [
    { n: 1, key: "data", title: "The data", stage: "Source and pipeline", items: cs.data },
    { n: 2, key: "method", title: "The method", stage: "Model", items: cs.method },
    { n: 3, key: "shipped", title: "What shipped", stage: "Product", items: cs.shipped },
    { n: 4, key: "role", title: "My part", stage: "Role and team", items: cs.role },
  ];

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night outline-none">
        <article>
          <header className="px-[max(5vw,16px)] pt-36">
            <div className="mx-auto max-w-6xl">
              <Link href="/work" className="text-sm text-muted transition-colors hover:text-starlight">
                <span aria-hidden>←</span> All work
              </Link>
              {p.logos && (
                <div className="mt-8 flex w-fit items-center gap-6 rounded-xl border border-line bg-[#ffffff] px-4 py-3">
                  {p.logos.map((l) => (
                    <Image key={l.src} src={l.src} alt={l.alt} width={l.width} height={l.height} unoptimized className="h-8 w-auto" />
                  ))}
                </div>
              )}
              <p className={`${p.logos ? "mt-5" : "mt-8"} text-sm font-medium text-dim`}>{p.status}</p>
              <h1 className="mt-3 max-w-4xl text-balance font-serif text-[clamp(38px,5.4vw,68px)] font-semibold leading-[1.04] tracking-tight">
                {p.title}
              </h1>
              <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">{p.oneLiner}</p>

              <div className="mt-10 grid gap-8 border-y border-line py-6 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-12">
                {p.headline && (
                  <p className="flex items-baseline gap-3">
                    <span className="font-serif text-5xl font-semibold tracking-tight text-feather-soft">{p.headline.value}</span>
                    <span className="max-w-[16ch] text-sm leading-snug text-muted">{p.headline.label}</span>
                  </p>
                )}
                <ul className="flex flex-wrap gap-2" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s} className="flex items-center gap-2 rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                      <ToolIcon name={s} />
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-stretch md:text-center">
                  {p.live && (
                    <a href={p.live.embed ? "#live" : p.live.url} className="rounded-full bg-starlight px-5 py-2.5 text-sm font-medium text-night transition-opacity hover:opacity-90">
                      {p.live.label}
                    </a>
                  )}
                  {link ? (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="justify-self-start rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-feather hover:text-feather-soft md:justify-self-end"
                    >
                      View on {link.label} <span aria-hidden>↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="text-sm text-dim md:text-right">Private code · happy to walk through it</p>
                  )}
                </div>
              </div>
            </div>
          </header>

          {p.image && (
            <div className="px-[max(5vw,16px)] pt-12">
              {/* The whole cover is always in view: as wide as the text, never taller than the space under the nav. */}
              <div className="cover-stage mx-auto flex aspect-[16/10] max-h-[max(18rem,calc(100svh-9rem))] w-full max-w-6xl justify-center overflow-hidden rounded-2xl border border-line">
                <div className="cover-fade relative aspect-[16/10] h-full max-w-full">
                  <Image src={p.image} alt="" fill priority sizes="(min-width: 1200px) 1152px, 100vw" className="object-contain" />
                </div>
              </div>
            </div>
          )}

          <section aria-labelledby="question" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
            <div className="mx-auto max-w-6xl">
              <h2 id="question" className="text-sm font-medium text-dim">
                The question
              </h2>
              <p className="mt-4 max-w-4xl text-pretty font-serif text-[clamp(26px,3.2vw,40px)] font-medium leading-[1.2] tracking-tight">
                {cs.question}
              </p>
            </div>
          </section>

          {/* The taxi project's own look covers its live part, the pipeline and the dashboard. */}
          <div className={taxi ? "taxi mt-[clamp(72px,9vw,120px)] bg-night pb-[clamp(72px,9vw,120px)] text-starlight" : ""}>
            {taxi && (
              <>
                <TaxiNow />
                <TaxiFlow />
              </>
            )}
            {p.live?.embed && (
              <section id="live" aria-labelledby="live-title" className="scroll-mt-20 px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
                <div className="mx-auto max-w-6xl">
                  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                    <div>
                      <h2 id="live-title" className={`${taxi ? "font-sans font-bold" : "font-serif font-semibold"} text-[clamp(30px,3.6vw,44px)] tracking-tight`}>
                        {p.live.embed.title}
                      </h2>
                      <p className="mt-3 max-w-[58ch] leading-relaxed text-muted">{p.live.embed.intro}</p>
                    </div>
                    <a href={p.live.url} className="py-2 text-sm font-medium text-feather-soft hover:underline">
                      Open it on its own page
                    </a>
                  </div>
                  <div className="mt-8">
                    <LiveEmbed src={p.live.url} title={`${p.title}: ${p.live.embed.title.toLowerCase()}`} />
                  </div>
                </div>
              </section>
            )}
            {taxi && <TaxiSource />}
          </div>

          <div className="px-[max(5vw,16px)] pt-[clamp(56px,7vw,96px)] pb-[clamp(72px,9vw,120px)]">
            <ol className="mx-auto max-w-6xl">
              {steps.map((s) => (
                <li key={s.n} className="grid gap-4 border-t border-line py-10 md:grid-cols-[280px_1fr] md:gap-12">
                  <div>
                    <p className="text-sm font-medium text-feather-soft">
                      Step {s.n} · {s.stage}
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">{s.title}</h2>
                  </div>
                  <div className="min-w-0">
                    <ul className="space-y-4">
                      {s.items.map((t) => (
                        <li key={t} className="flex gap-3 text-[17px] leading-relaxed text-starlight/90">
                          <span className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-feather" aria-hidden />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                    {cs.figures
                      ?.filter((f) => f.step === s.key)
                      .map((f) => (
                        <CaseFigure key={f.title} figure={f} />
                      ))}
                    {s.key === "role" && certificate && (
                      <div className="mt-10">
                        <CertificateCard cert={certificate} />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </article>

        <section aria-labelledby="yours" className="border-t border-line bg-night px-[max(5vw,16px)] py-[clamp(56px,7vw,88px)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-6">
            <div>
              <h2 id="yours" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
                Need something like this?
              </h2>
              <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-muted">
                Tell me your field and what it should do. It takes two questions.
              </p>
            </div>
            <Link href={startHref(p.slug)} className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-on-accent transition-colors hover:bg-feather">
              Start a project
            </Link>
          </div>
        </section>

        <section aria-labelledby="more" className="border-t border-line bg-night-deep px-[max(5vw,16px)] py-[clamp(72px,9vw,120px)]">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
                More case studies
              </h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {askEnabled() && (
                  <Link
                    href={`/ask?q=${encodeURIComponent(`Tell me more about ${p.title}. What was the hardest part?`)}`}
                    className="text-sm font-medium text-feather-soft hover:underline"
                  >
                    Ask the AI about it
                  </Link>
                )}
                <a href={`mailto:${SITE.email}`} className="text-sm font-medium text-feather-soft hover:underline">
                  Ask me about this project
                </a>
              </div>
            </div>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <SelectedCard project={o} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
