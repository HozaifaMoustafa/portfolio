import type { ShowcaseEntry } from "@/content/showcase";

/* The people behind a student project, right under the dashboard: name, part in it, CV and LinkedIn. Only what each chose to show. */
export default function Team({ people }: { people: NonNullable<ShowcaseEntry["people"]> }) {
  const link = "inline-flex min-h-11 items-center font-medium text-feather-soft underline-offset-4 hover:underline";
  return (
    <section aria-labelledby="team-title" className="mt-12">
      <h2 id="team-title" className="font-serif text-[clamp(24px,2.6vw,32px)] font-semibold tracking-tight">
        {people.length > 1 ? "The team" : "Made by"}
      </h2>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {people.map((p, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="break-words font-serif text-xl font-semibold tracking-tight">
                <bdi>{p.name}</bdi>
              </p>
              {p.role && (
                <p className="mt-0.5 break-words text-base leading-relaxed text-muted">
                  <bdi>{p.role}</bdi>
                </p>
              )}
            </div>
            {(p.cv || p.linkedin) && (
              <p className="flex gap-6">
                {p.cv && (
                  <a href={p.cv} target="_blank" rel="noopener" className={link}>
                    Open CV<span className="sr-only"> of {p.name} (PDF, new tab)</span>
                  </a>
                )}
                {p.linkedin && (
                  <a href={p.linkedin} target="_blank" rel="noopener noreferrer nofollow" className={link}>
                    LinkedIn&nbsp;<span aria-hidden>↗</span>
                    <span className="sr-only"> of {p.name} (new tab)</span>
                  </a>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
