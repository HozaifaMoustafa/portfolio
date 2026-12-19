import Link from "next/link";
import { analyzeText } from "@/lib/lab/analyze";
import { SAMPLE_CSV } from "@/content/lab-sample";

/*
 * Home teaser for the Lab. The preview card is the checker's real output on its fictional sample file,
 * computed at build time, so it always matches what the tool does.
 */

const SEV = { high: "Fix first", medium: "Should fix", low: "Worth a look" } as const;
const SEV_CLS = { high: "text-[#f3b4b4] border-[#f3b4b4]/40", medium: "text-dune border-dune/40", low: "text-muted border-line" } as const;

export default function LabTeaser() {
  const r = analyzeText(SAMPLE_CSV, "sample-orders.csv");
  const top = r.issues.slice(0, 3);
  return (
    <section id="lab" aria-labelledby="lab-title" className="border-t border-line bg-night-deep px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div>
          <p className="text-sm font-medium text-dim">Lab</p>
          <h2 id="lab-title" className="mt-3 font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
            Check a CSV before it fools your dashboard.
          </h2>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted">
            A free checker for the problems I find in almost every file: blanks hiding as &quot;NA&quot;, dates in two
            formats, numbers stored as text. It tells you what to fix first, in Excel, Power Query or pandas. Your file
            never leaves your browser.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/lab/data-quality" className="rounded-full bg-feather-deep px-6 py-3 text-sm font-medium text-starlight transition-colors hover:bg-feather">
              Try the checker
            </Link>
            <Link href="/lab" className="text-sm font-medium text-feather-soft hover:underline">
              All Lab tools <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
        <Link
          href="/lab/data-quality"
          aria-label={`Sample report: score ${r.score} out of 100, ${r.issues.length} problems. Open the checker.`}
          className="group block rounded-3xl border border-line bg-night p-6 transition-colors hover:border-feather md:p-7"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-sm text-starlight">{r.fileName}</span>
            <span className="text-xs text-dim">sample report</span>
          </div>
          <div className="mt-5 flex items-end gap-5">
            <p className="font-serif text-6xl font-semibold leading-none tracking-tight">
              {r.score}
              <span className="text-2xl text-dim">/100</span>
            </p>
            <p className="pb-1 text-sm text-muted">
              {r.grade} · {r.issues.length} problems in {r.rows} rows
            </p>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full rounded-full bg-feather" style={{ width: `${r.score}%` }} />
          </div>
          <ul className="mt-6 grid gap-3" aria-hidden>
            {top.map((i, n) => (
              <li key={n} className="flex flex-wrap items-start gap-2 rounded-xl border border-line bg-night-deep/60 p-3.5">
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${SEV_CLS[i.severity]}`}>{SEV[i.severity]}</span>
                {i.column && <code className="rounded bg-night-raised px-1.5 py-0.5 font-mono text-[11px] text-starlight">{i.column}</code>}
                <span className="basis-full text-sm leading-snug text-muted">{i.message}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-dim">The sample file is fictional, made for the tool.</p>
        </Link>
      </div>
    </section>
  );
}
