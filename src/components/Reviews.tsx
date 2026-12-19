import { MIN_REVIEWS, REVIEWS } from "@/content/reviews";

/*
 * Reviews: what people who worked with or learned from Hozaifa say.
 * Hidden until there are MIN_REVIEWS real, approved quotes (src/content/reviews.ts).
 */
export default function Reviews() {
  if (REVIEWS.length < MIN_REVIEWS) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-t border-line px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-dim">Kind words</p>
        <h2
          id="reviews-title"
          className="mt-3 max-w-[22ch] font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight"
        >
          From people I&apos;ve worked with and taught.
        </h2>

        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((r) => (
            <li key={r.name} className="flex">
              <figure className="flex w-full flex-col rounded-2xl border border-line bg-night-deep/60 p-6 md:p-7">
                <span aria-hidden className="font-serif text-5xl leading-none text-feather-soft/70">
                  &ldquo;
                </span>
                <blockquote className="mt-2 flex-1 text-base leading-relaxed text-starlight/90">
                  <p>{r.quote}</p>
                </blockquote>
                <figcaption className="mt-6 border-t border-line pt-4">
                  <p className="font-serif text-lg font-semibold tracking-tight">
                    {r.link ? (
                      <a href={r.link} target="_blank" rel="noreferrer" className="transition-colors hover:text-feather-soft">
                        {r.name}
                        <span className="sr-only"> (LinkedIn, opens in a new tab)</span>
                      </a>
                    ) : (
                      r.name
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {r.role} · {r.org}
                  </p>
                  <p className="mt-3 inline-block rounded-full border border-line px-3 py-1 font-mono text-xs text-dim">
                    {r.relation}
                  </p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
