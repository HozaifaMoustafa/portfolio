import type { ContribDay, Contributions } from "@/lib/github";
import { SITE } from "@/lib/site";

/*
 * GitHub contributions as a star field: one star per day, bigger means busier.
 * Same sizes and colours as the profile README's contributions panel (night and light, tokens in globals.css).
 * Plain SVG, no JavaScript; each day has a hover title. The busiest days twinkle, except with reduced motion.
 */

const STARS: [r: number, fill: string, opacity: number][] = [
  [1.3, "var(--star-1)", 0.55],
  [2.2, "var(--star-2)", 0.7],
  [3.0, "var(--star-3)", 1],
  [3.8, "var(--star-4)", 1],
  [4.8, "var(--starlight)", 1],
];
const STEP = 15;
const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

function Grid({ weeks, className }: { weeks: ContribDay[][]; className: string }) {
  const w = weeks.length * STEP + 8;
  const h = 7 * STEP + 26;
  // A month label above the first week of each month (not on the last two weeks, where it would clip).
  const labels = weeks.map((wk, wi) => {
    const m = wk[0]?.date.slice(5, 7);
    const prev = wi > 0 ? weeks[wi - 1][0]?.date.slice(5, 7) : undefined;
    return m && m !== prev && wi < weeks.length - 2 ? month.format(new Date(`${wk[0].date}T00:00:00Z`)) : null;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
      {weeks.map((wk, wi) => {
        const label = labels[wi];
        return (
          <g key={wk[0]?.date ?? wi}>
            {label && (
              <text x={wi * STEP + 4} y={10} fontSize={10} fill="var(--dim)">
                {label}
              </text>
            )}
            {wk.map((d) => {
              const [r, fill, op] = STARS[d.level];
              const cx = wi * STEP + 8;
              const cy = 26 + d.weekday * STEP;
              return (
                <g key={d.date}>
                  <title>{`${d.count} ${d.count === 1 ? "contribution" : "contributions"} on ${fmt.format(new Date(`${d.date}T00:00:00Z`))}`}</title>
                  <rect x={cx - STEP / 2} y={cy - STEP / 2} width={STEP} height={STEP} fill="transparent" />
                  <circle cx={cx} cy={cy} r={r} fill={fill} opacity={op} className={d.level === 4 ? `star-tw star-tw-${(wi + d.weekday) % 3}` : undefined} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function ContribStars({ data }: { data: Contributions }) {
  const stats = [
    { v: data.current, label: "day current streak" },
    { v: data.longest, label: "day longest streak" },
    { v: data.active, label: "active days" },
  ];
  return (
    <div className="mt-[clamp(72px,9vw,112px)] border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <p className="flex items-baseline gap-3">
          <span className="font-serif text-5xl font-semibold tracking-tight text-starlight">{data.total.toLocaleString("en-US")}</span>
          <span className="max-w-[18ch] text-sm leading-snug text-muted">contributions on GitHub in the last year</span>
        </p>
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="flex items-baseline gap-2">
                <span className="font-serif text-2xl font-semibold text-starlight">{s.v}</span>
                <span className="text-sm text-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <figure className="mt-8">
        <Grid weeks={data.weeks} className="hidden w-full max-w-[920px] sm:block" />
        <Grid weeks={data.weeks.slice(-22)} className="w-full sm:hidden" />
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-dim">
          <span className="flex items-center gap-2">
            One star per day. Bigger means busier.
            <svg viewBox="0 0 76 12" className="h-3 w-[76px]" aria-hidden>
              {STARS.map(([r, fill, op], i) => (
                <circle key={i} cx={6 + i * 15} cy={6} r={r} fill={fill} opacity={op} />
              ))}
            </svg>
          </span>
          <a href={SITE.github} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
            See it on GitHub <span aria-hidden>↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
