import Link from "next/link";
import { DOMAINS } from "@/content/services";

/* Home: the way in for someone who needs a project built. A plain GET form to /start, so it works before JavaScript loads. */
export default function StartTeaser() {
  return (
    <section id="start" aria-labelledby="start-title" className="border-t border-line bg-night-deep px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div>
          <h2 id="start-title" className="font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
            Need one of these for your work?
          </h2>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted">
            I build data projects end to end, from raw files to something people use. Tell me your field and I&apos;ll show
            you what I&apos;ve built that is closest.
          </p>
        </div>
        <div>
          <form action="/start" method="get" className="flex flex-wrap gap-3">
            <label className="min-w-0 flex-1 basis-64">
              <span className="sr-only">What field are you in?</span>
              <input
                name="domain"
                required
                maxLength={120}
                dir="auto"
                placeholder="What field are you in?"
                className="w-full rounded-full border border-line bg-night px-5 py-3 text-base text-starlight outline-none placeholder:text-dim focus:border-feather"
              />
            </label>
            <button className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-on-accent transition-colors hover:bg-feather">
              Start a project
            </button>
          </form>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Or pick a field">
            {DOMAINS.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/start?domain=${d.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-muted transition-colors hover:border-feather hover:text-starlight"
                >
                  {d.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
