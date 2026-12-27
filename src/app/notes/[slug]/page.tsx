import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import SubscribeBox from "@/components/notes/SubscribeBox";
import { hasDb } from "@/lib/db";
import Markdown from "@/components/notes/Markdown";
import { SITE } from "@/lib/site";
import { formatDate, getNoteBySlug, getPublishedNotes } from "@/lib/notes-db";

// Slugs published after the build (or a page revalidated by a tag) render on request, blocking, instead of
// failing the static-shell check: params are only known at runtime for them.
export const instant = false;

/* One published note. Notes published after the build render on their first visit (the list is cached by tag). */

export async function generateStaticParams() {
  // Next needs at least one param when cacheComponents is on; the placeholder renders the 404 page.
  const notes = await getPublishedNotes();
  return notes.length ? notes.map((n) => ({ slug: n.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = await getNoteBySlug(slug);
  if (!n) return { title: "Not found", robots: { index: false } };
  return {
    title: n.title,
    description: n.summary,
    alternates: { canonical: `/notes/${n.slug}` },
    openGraph: { type: "article", publishedTime: n.publishedAt, modifiedTime: n.updatedAt, tags: n.tags },
  };
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const n = await getNoteBySlug(slug);
  if (!n) notFound();
  const all = await getPublishedNotes();
  const i = all.findIndex((x) => x.slug === n.slug);
  const newer = i > 0 ? all[i - 1] : undefined;
  const older = i >= 0 ? all[i + 1] : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: n.title,
    description: n.summary,
    datePublished: n.publishedAt,
    dateModified: n.updatedAt,
    url: `${SITE.url}/notes/${n.slug}`,
    author: { "@type": "Person", name: SITE.name, url: SITE.url },
    keywords: n.tags.join(", "),
    ...(n.source && { sameAs: n.source.url }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <article className="mx-auto max-w-3xl">
          <Link href="/notes" className="text-sm text-muted transition-colors hover:text-starlight">
            <span aria-hidden>←</span> Notes
          </Link>
          <p className="mt-8 text-sm text-dim">
            <time dateTime={n.publishedAt}>{formatDate(n.publishedAt)}</time> · {n.minutes} min read
            {n.source && (
              <>
                {" "}· First published on{" "}
                <a href={n.source.url} className="text-feather-soft hover:underline">
                  {n.source.name}
                </a>
              </>
            )}
          </p>
          <h1 className="mt-2 text-balance font-serif text-[clamp(34px,4.5vw,54px)] font-semibold leading-[1.08] tracking-tight" dir="auto">
            {n.title}
          </h1>
          {n.summary && (
            <p className="mt-5 text-xl leading-relaxed text-starlight/85" dir="auto">
              {n.summary}
            </p>
          )}
          {n.tags.length > 0 && (
            <p className="mt-5 flex flex-wrap gap-2">
              {n.tags.map((t) => (
                <span key={t} className="rounded-full bg-night-raised px-2.5 py-0.5 text-xs text-dim">
                  {t}
                </span>
              ))}
            </p>
          )}
          <div className="mt-12 border-t border-line pt-10">
            <Markdown>{n.body}</Markdown>
          </div>
          <footer className="mt-16 grid gap-6 border-t border-line pt-8 text-sm">
            <p className="text-muted">
              Questions or a different view?{" "}
              <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`About: ${n.title}`)}`} className="text-feather-soft hover:underline">
                Email me
              </a>
              .
            </p>
            {hasDb() && <SubscribeBox />}
            {(newer || older) && (
              <nav aria-label="More notes" className="grid gap-4 sm:grid-cols-2">
                {older ? (
                  <Link href={`/notes/${older.slug}`} className="rounded-xl border border-line p-4 transition-colors hover:border-feather">
                    <span className="text-xs text-dim">← Older</span>
                    <span className="mt-1 block font-serif text-base font-semibold" dir="auto">{older.title}</span>
                  </Link>
                ) : <span />}
                {newer && (
                  <Link href={`/notes/${newer.slug}`} className="rounded-xl border border-line p-4 text-right transition-colors hover:border-feather">
                    <span className="text-xs text-dim">Newer →</span>
                    <span className="mt-1 block font-serif text-base font-semibold" dir="auto">{newer.title}</span>
                  </Link>
                )}
              </nav>
            )}
          </footer>
        </article>
      </main>
    </>
  );
}
