/*
 * Home: a one-line way into "Ask my work". A plain GET form to /ask?q=…, so it works before JavaScript loads.
 * Rendered only when the feature is on (see src/lib/ask/config.ts).
 */
export default function AskTeaser() {
  return (
    <section aria-labelledby="ask-title" className="border-t border-line bg-night px-[max(5vw,16px)] py-[clamp(64px,8vw,104px)]">
      <div className="mx-auto grid max-w-6xl items-end gap-8 md:grid-cols-[1fr_1.2fr] md:gap-16">
        <div>
          <p className="text-sm font-medium text-dim">Ask my work</p>
          <h2 id="ask-title" className="mt-3 font-serif text-[clamp(28px,3.4vw,42px)] font-semibold leading-[1.08] tracking-tight">
            Got a question about any of this?
          </h2>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-muted">
            An AI model answers from this site&apos;s pages and links to where it found the answer.
          </p>
        </div>
        <form action="/ask" method="get" className="flex flex-wrap gap-3">
          <label className="min-w-0 flex-1 basis-64">
            <span className="sr-only">Your question</span>
            <input
              name="q"
              required
              minLength={3}
              maxLength={500}
              dir="auto"
              placeholder="e.g. How did Hozaifa evaluate the STC recommender?"
              className="w-full rounded-full border border-line bg-night-deep px-5 py-3 text-base text-starlight outline-none placeholder:text-dim focus:border-feather"
            />
          </label>
          <button className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-starlight transition-colors hover:bg-feather">
            Ask
          </button>
        </form>
      </div>
    </section>
  );
}
