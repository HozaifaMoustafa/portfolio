import { GITRANKS_PROFILE, type Outline, type Rank } from "@/lib/gitranks";

/* GitHub ranks, drawn from the GitRanks badge's own outlines (see src/lib/gitranks.ts) in the site's colours. */

function Line({ o, scale, height, className }: { o: Outline; scale: number; height: number; className: string }) {
  // Every line gets the same height and baseline, so columns line up whatever letters they hold.
  const h = height / scale;
  return (
    <svg
      aria-hidden
      width={o.width * scale}
      height={height}
      viewBox={`${o.x} ${o.baseline - h * 0.76} ${o.width} ${h}`}
      className={`h-auto max-w-full overflow-visible ${className}`}
    >
      <path d={o.d} fill="currentColor" />
    </svg>
  );
}

export default function GitRanks({ ranks }: { ranks: Rank[] }) {
  return (
    <div className="mt-14 border-t border-line pt-10">
      <h3 className="font-serif text-2xl font-semibold tracking-tight">Where I rank on GitHub</h3>
      <ul aria-label="Ranks, shown as images. The numbers are on my GitRanks profile, linked below." className="mt-8 flex flex-col gap-8 sm:flex-row sm:gap-0">
        {ranks.map((r, i) => (
          <li key={i} className={i ? "sm:ml-10 sm:border-l sm:border-line sm:pl-10" : ""}>
            <Line o={r.rank} scale={26 / r.rank.capHeight} height={40} className="text-starlight" />
            <Line o={r.label} scale={1.3} height={22} className="mt-2 text-muted" />
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-dim">
        Refreshed daily from{" "}
        <a
          href={GITRANKS_PROFILE}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center text-feather-soft underline-offset-4 hover:underline"
        >
          my GitRanks profile <span aria-hidden>&nbsp;↗</span>
        </a>
      </p>
    </div>
  );
}
