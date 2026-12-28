import type { ReactNode } from "react";

/* Shared by the dashboards under /work/<project>/dashboard. */

export function Panel({ title, note, children, className = "" }: { title: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-night-raised/40 p-5 sm:p-7 ${className}`}>
      <h2 className="font-sans text-xl font-semibold tracking-tight">{title}</h2>
      {note && <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export type Row = { key: string; label: string; value: number; display: string; on?: boolean; /** Bar colour while nothing is selected, or while this row is. Defaults to the accent. */ fill?: string };

/** Horizontal bars with the value written beside each one. With `onPick`, every row is a button. */
export function Rows({ rows, onPick, max }: { rows: Row[]; onPick?: (key: string) => void; max?: number }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  const anyOn = rows.some((r) => r.on);
  return (
    <ul>
      {rows.map((r) => {
        const inner = (
          <>
            <span className="flex items-baseline justify-between gap-4 text-sm">
              <span className={`min-w-0 truncate ${r.on ? "font-medium text-starlight" : "text-muted group-hover:text-starlight"}`}>{r.label}</span>
              <span className="shrink-0 font-mono tabular-nums text-starlight">{r.display}</span>
            </span>
            <span
              aria-hidden
              className={`mt-1.5 block h-2 rounded-r-[4px] ${!anyOn ? (r.fill ?? "bg-feather") : r.on ? (r.fill ?? "bg-(--pick)") : "bg-dust"}`}
              style={{ width: `max(2px, ${((r.value / top) * 100).toFixed(2)}%)` }}
            />
          </>
        );
        return (
          <li key={r.key}>
            {onPick ? (
              <button type="button" aria-pressed={!!r.on} onClick={() => onPick(r.key)} className="group block min-h-11 w-full cursor-pointer py-1.5 text-left">
                {inner}
              </button>
            ) : (
              <div className="py-1.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
