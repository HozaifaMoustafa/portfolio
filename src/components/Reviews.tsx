import { MIN_REVIEWS, type Review } from "@/content/reviews";
import { getReviews } from "@/lib/reviews-db";

/*
 * Reviews: what people who worked with, taught or learned from Hozaifa say.
 * Real, approved quotes only (src/content/reviews.ts, and /admin/reviews). One review is a featured quote; more become a grid.
 */

function Attribution({ r, large = false }: { r: Review; large?: boolean }) {
  return (
    <figcaption className={large ? "mt-8" : "mt-6 border-t border-line pt-4"}>
      <p className={`font-serif font-semibold tracking-tight ${large ? "text-xl" : "text-lg"}`}>{r.name}</p>
      <p className="mt-1 text-sm text-muted">
        <bdi>{r.role}</bdi>
        {r.org && <> · <bdi>{r.org}</bdi></>}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-dim">
          {r.relation}
          {r.context && <> · <bdi>{r.context}</bdi></>}
        </span>
        {r.source && (
          <a
            href={r.source.href}
            target="_blank"
            rel="noreferrer"
            className="text-feather-soft underline-offset-4 transition-colors hover:underline"
          >
            {r.source.label} <span aria-hidden>↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </p>
    </figcaption>
  );
}

export default async function Reviews() {
  const reviews = await getReviews();
  if (reviews.length < MIN_REVIEWS) return null;
  const single = reviews.length === 1;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="border-t border-line px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]"
    >
      <div className={`mx-auto max-w-6xl ${single ? "grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16" : ""}`}>
        <div>
          <h2
            id="reviews-title"
            className="max-w-[16ch] font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight"
          >
            In their words.
          </h2>
        </div>

        {single ? (
          <figure className="relative mt-6 md:mt-0">
            <span aria-hidden className="absolute -top-6 left-0 font-serif text-7xl leading-none text-feather-soft/60">
              &ldquo;
            </span>
            <blockquote className="pt-8 font-serif text-[clamp(21px,2.2vw,28px)] font-medium leading-snug tracking-tight text-starlight">
              <p dir="auto">{reviews[0].quote}</p>
            </blockquote>
            <Attribution r={reviews[0]} large />
          </figure>
        ) : (
          <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={i} className="flex">
                <figure className="flex w-full flex-col rounded-2xl border border-line bg-night-deep/60 p-6 md:p-7">
                  <span aria-hidden className="font-serif text-5xl leading-none text-feather-soft/70">
                    &ldquo;
                  </span>
                  <blockquote className="mt-2 flex-1 text-base leading-relaxed text-starlight/90">
                    <p dir="auto" className="whitespace-pre-line break-words">{r.quote}</p>
                  </blockquote>
                  <Attribution r={r} />
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
