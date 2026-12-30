import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Embed from "@/components/showcase/Embed";
import Team from "@/components/showcase/Team";
import { embedSrc } from "@/content/showcase";
import { getShowcase, getShowcaseEntry } from "@/lib/showcase-db";

// Slugs published after the build (or a page revalidated by a tag) render on request, blocking, instead of
// failing the static-shell check: params are only known at runtime for them.
export const instant = false;

/* One page per approved student project, so each team has a link to share. */

export async function generateStaticParams() {
  // Next needs at least one param when cacheComponents is on; the placeholder renders the 404 page.
  // Projects approved after the build render on their first visit (getShowcase is cached by tag).
  const entries = await getShowcase();
  return entries.length ? entries.map((e) => ({ slug: e.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/showcase/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getShowcaseEntry(slug);
  if (!e) return { title: "Not found", robots: { index: false } };
  return {
    title: `${e.title} · Student showcase`,
    description: e.summary,
    alternates: { canonical: `/showcase/${e.slug}` },
  };
}

export default async function ShowcaseEntryPage({ params }: PageProps<"/showcase/[slug]">) {
  const { slug } = await params;
  const e = await getShowcaseEntry(slug);
  if (!e) notFound();
  const src = e.embed ? embedSrc(e.embed.kind, e.embed.url) : null;

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <article className="mx-auto max-w-6xl">
          <Link href="/showcase" className="text-sm text-muted transition-colors hover:text-starlight">
            <span aria-hidden>←</span> Student showcase
          </Link>
          <p className="mt-8 text-sm text-dim">
            {e.domain} · {e.tool} · {e.cohort}
          </p>
          <h1 className="mt-2 max-w-4xl text-balance font-serif text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-tight">
            {e.title}
          </h1>
          <p className="mt-3 text-base text-muted">
            By {e.team.join(", ")}
            {e.company && ` · for ${e.company}`}
            <span className="block text-dim">Mentored by Hozaifa Moustafa</span>
          </p>

          <div className="mt-10">
            {src && e.embed ? (
              <Embed kind={e.embed.kind} src={src} title={e.title} cover={e.cover} />
            ) : e.cover ? (
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
                <Image src={e.cover} alt={`Screenshot of ${e.title}`} fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover" unoptimized={e.cover.startsWith("/showcase/media/")} />
              </div>
            ) : null}
          </div>

          {e.people && <Team people={e.people} />}

          <div className="mt-12 grid gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="max-w-[65ch] text-lg leading-relaxed text-muted">{e.summary}</p>
              {e.findings && e.findings.length > 0 && (
                <ul className="mt-6 grid gap-3">
                  {e.findings.map((f) => (
                    <li key={f} className="flex gap-3 text-base leading-relaxed text-muted">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-feather" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <aside className="grid content-start gap-4 text-sm">
              {e.links?.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium text-feather-soft hover:underline">
                  {l.label} <span aria-hidden>↗</span>
                </a>
              ))}
              <p className="rounded-2xl border border-line p-5 leading-relaxed text-dim">
                {e.data.kind === "course" ? (
                  <>Built on a course brief with a fictional company. The course files are private, so this page shows a screenshot. </>
                ) : (
                  <>
                    Data:{" "}
                    {e.data.url ? (
                      <a href={e.data.url} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
                        {e.data.source}
                      </a>
                    ) : (
                      e.data.source
                    )}
                    {e.data.kind === "own" && " (made or collected by the team)"}.{" "}
                  </>
                )}
                The analysis is the team&apos;s own.
              </p>
            </aside>
          </div>
        </article>
      </main>
    </>
  );
}
