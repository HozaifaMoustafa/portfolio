import type { Figure, FigureBar } from "@/content/projects";

/*
 * A figure in a case study, drawn from numbers recorded in the project's own outputs.
 * Server-rendered HTML, no JavaScript: bars are plain elements sized with CSS, notes show on hover or
 * keyboard/tap focus, and every figure has a table view for screen readers and for reading exact values.
 *
 * Chart rules (dataviz skill): one hue (feather) on the night surface, thin bars with a 4px rounded end
 * anchored to the baseline, labels on the axis instead of a legend, values in text colours, never the series colour.
 */

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The hover/focus note above a row. Kept in the DOM so screen readers read it with the row. */
function Note({ text }: { text: string }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 w-max max-w-[min(18rem,100%)] rounded-md border border-line bg-night-deep px-3 py-2 text-xs leading-snug text-starlight opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus:opacity-100 sm:left-[var(--label,4.5rem)] sm:max-w-[min(18rem,calc(100%-var(--label,4.5rem)))]">
      <span className="sr-only">. </span>
      {text}
    </span>
  );
}

function BarRow({ bar, max }: { bar: FigureBar; max: number }) {
  const f = Math.max(0, Math.min(1, bar.value / max));
  return (
    <li
      tabIndex={bar.note ? 0 : undefined}
      className="group relative grid grid-cols-[var(--label,4.5rem)_minmax(0,1fr)] items-center gap-x-2 rounded-sm py-1.5 outline-offset-2"
    >
      <span className="text-sm text-muted">{bar.label}</span>
      <span className="flex items-center gap-2">
        {/* Width leaves 4rem for the value label at 100%. */}
        <span
          className="h-3 shrink-0 rounded-r-[4px] bg-feather transition-colors group-hover:bg-feather-soft group-focus:bg-feather-soft"
          style={{ width: `max(2px, calc((100% - 4rem) * ${f.toFixed(4)}))` }}
          aria-hidden
        />
        <span className="font-mono text-sm tabular-nums text-starlight">{bar.display}</span>
      </span>
      {bar.note && <Note text={bar.note} />}
    </li>
  );
}

function Bars({ figure }: { figure: Extract<Figure, { kind: "bars" }> }) {
  return (
    <div className={`grid gap-x-10 gap-y-6 ${figure.panels.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {figure.panels.map((panel) => {
        const max = panel.max ?? Math.max(...panel.bars.map((b) => b.value));
        return (
          <div key={panel.title}>
            <h3 className="text-xs font-medium uppercase tracking-wider text-dim">{panel.title}</h3>
            {/* Longer labels get a wider column. */}
            <ul className="mt-2" style={panel.bars.some((b) => b.label.length > 9) ? ({ "--label": "7.5rem" } as React.CSSProperties) : undefined}>
              {panel.bars.map((b) => (
                <BarRow key={b.label} bar={b} max={max} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function Meters({ figure }: { figure: Extract<Figure, { kind: "meters" }> }) {
  return (
    <ul className="space-y-5">
      {figure.rows.map((r) => {
        const f = r.part / r.whole;
        return (
          <li key={r.label} tabIndex={r.note ? 0 : undefined} className="group relative rounded-sm outline-offset-4">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-sm text-muted">{r.label}</span>
              <span className="font-mono text-sm tabular-nums text-starlight">
                {r.display} <span className="text-muted">({pct(f)})</span>
              </span>
            </p>
            {/* The part in feather, the rest in dust, with a 2px gap between them. */}
            <span className="mt-2 flex h-3 gap-[2px]" aria-hidden>
              <span
                className="rounded-l-[4px] bg-feather transition-colors group-hover:bg-feather-soft group-focus:bg-feather-soft"
                style={{ width: `${(f * 100).toFixed(2)}%` }}
              />
              <span className="flex-1 rounded-r-[4px] bg-dust/45" />
            </span>
            {r.note && <Note text={r.note} />}
          </li>
        );
      })}
    </ul>
  );
}

function Table({ figure }: { figure: Figure }) {
  const th = "py-2 pr-4 text-left font-medium text-muted";
  const td = "py-2 pr-4 font-mono tabular-nums text-starlight";
  if (figure.kind === "meters") {
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className={th}>Measure</th>
            <th scope="col" className={th}>Kept</th>
            <th scope="col" className={th}>Total</th>
            <th scope="col" className={th}>Share</th>
          </tr>
        </thead>
        <tbody>
          {figure.rows.map((r) => (
            <tr key={r.label} className="border-b border-line/60">
              <th scope="row" className="py-2 pr-4 text-left font-normal text-starlight">{r.label}</th>
              <td className={td}>{r.part.toLocaleString("en-US")}</td>
              <td className={td}>{r.whole.toLocaleString("en-US")}</td>
              <td className={td}>{pct(r.part / r.whole)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  // One row per measure, one column per group: stays narrow enough for phones.
  const labels = figure.panels[0]?.bars.map((b) => b.label) ?? [];
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className={th}>Measure</th>
          {labels.map((label) => (
            <th key={label} scope="col" className={th}>{label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {figure.panels.map((p) => (
          <tr key={p.title} className="border-b border-line/60">
            <th scope="row" className="py-2 pr-4 text-left font-normal text-starlight">{p.title}</th>
            {labels.map((label) => (
              <td key={label} className={td}>{p.bars.find((b) => b.label === label)?.display ?? "–"}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function CaseFigure({ figure }: { figure: Figure }) {
  return (
    <figure className="mt-8 rounded-2xl border border-line bg-night-raised/40 p-5 sm:p-6">
      <figcaption className="font-serif text-xl font-semibold tracking-tight">{figure.title}</figcaption>
      <div className="mt-5">{figure.kind === "bars" ? <Bars figure={figure} /> : <Meters figure={figure} />}</div>
      <details className="group/t mt-6 border-t border-line pt-4">
        <summary className="cursor-pointer list-none text-sm font-medium text-feather-soft hover:underline [&::-webkit-details-marker]:hidden">
          <span className="group-open/t:hidden">Show as a table</span>
          <span className="hidden group-open/t:inline">Hide the table</span>
        </summary>
        <div className="mt-3 overflow-x-auto">
          <Table figure={figure} />
        </div>
      </details>
      <p className="mt-4 text-xs leading-relaxed text-dim">Source: {figure.source}</p>
    </figure>
  );
}
