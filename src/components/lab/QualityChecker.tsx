"use client";

import { useRef, useState } from "react";
import type { ColumnProfile, Issue, Report, Severity } from "@/lib/lab/profile";
import { fixFor } from "@/lib/lab/fixes";

/*
 * The CSV data-quality checker on /lab/data-quality. The file is read and profiled in a Web Worker
 * (src/lib/lab/profile.worker.ts) inside the visitor's browser; nothing is uploaded or logged.
 */

const MAX_BYTES = 50 * 1024 * 1024;

const SEVERITY: Record<Severity, { label: string; cls: string; dot: string }> = {
  high: { label: "Fix first", cls: "text-alert border-alert/40", dot: "bg-alert" },
  medium: { label: "Should fix", cls: "text-dune border-dune/40", dot: "bg-dune" },
  low: { label: "Worth a look", cls: "text-muted border-line", dot: "bg-dust" },
};

const TYPE_LABEL: Record<ColumnProfile["type"], string> = {
  integer: "Whole number",
  decimal: "Number",
  date: "Date",
  boolean: "Yes / no",
  text: "Text",
  empty: "Empty",
};

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => `${Math.round(n * 100)}%`;
const num = (n: number) => (Math.abs(n) >= 1000 ? fmt(Math.round(n)) : String(Math.round(n * 100) / 100));

function runInWorker(file: File): Promise<Report> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("../../lib/lab/profile.worker.ts", import.meta.url), { type: "module" });
    } catch {
      // No worker support: profile on the main thread instead.
      import("@/lib/lab/analyze").then(async ({ analyzeText }) => resolve(analyzeText(await file.text(), file.name)), reject);
      return;
    }
    worker.onmessage = (e: MessageEvent<{ ok: boolean; report?: Report; error?: string }>) => {
      worker.terminate();
      if (e.data.ok && e.data.report) resolve(e.data.report);
      else reject(new Error(e.data.error ?? "Couldn't read the file."));
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new Error("Couldn't read the file."));
    };
    worker.postMessage({ file });
  });
}

function toMarkdown(r: Report): string {
  const lines = [
    `# Data-quality report: ${r.fileName}`,
    "",
    `Score: **${r.score}/100** (${r.grade}) · ${fmt(r.rows)} rows · ${r.columns} columns${r.truncated ? ` · first ${fmt(r.profiledRows)} rows checked` : ""}`,
    "",
    "## Problems, most important first",
    "",
    ...(r.issues.length
      ? r.issues.flatMap((i) => {
          const f = fixFor(i);
          return [`- **${SEVERITY[i.severity].label}**${i.column ? ` · \`${i.column}\`` : ""}: ${i.message}`, `  - Power Query / Excel: ${f.powerQuery}`, `  - pandas: \`${f.pandas}\``];
        })
      : ["No problems found."]),
    "",
    "## Columns",
    "",
    "| Column | Type | Filled | Unique |",
    "|---|---|---|---|",
    ...r.cols.map((c) => `| ${c.name} | ${TYPE_LABEL[c.type]} | ${pct(c.count ? (c.count - c.missing) / c.count : 0)} | ${fmt(c.unique)} |`),
    "",
    "Made with the data-quality checker at hozaifamoustafa.vercel.app/lab/data-quality (runs in your browser; the file was not uploaded).",
  ];
  return lines.join("\n");
}

export default function QualityChecker() {
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const check = async (file: File, sample = false) => {
    if (file.size > MAX_BYTES) {
      setState("error");
      setError("That file is over 50 MB. Try a sample of it (for example the first 300,000 rows).");
      return;
    }
    if (!/\.(csv|tsv|txt)$/i.test(file.name) && !file.type.includes("csv") && !file.type.startsWith("text/")) {
      setState("error");
      setError("Pick a .csv file. From Excel: File → Save As → CSV UTF-8.");
      return;
    }
    setIsSample(sample);
    setState("working");
    try {
      const r = await runInWorker(file);
      setReport(r);
      setState("done");
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Couldn't read the file.");
    }
  };

  const trySample = async () => {
    setState("working");
    try {
      const res = await fetch("/lab/sample-orders.csv");
      const blob = await res.blob();
      await check(new File([blob], "sample-orders.csv", { type: "text/csv" }), true);
    } catch {
      setState("error");
      setError("Couldn't load the sample. Check your connection and try again.");
    }
  };

  const download = () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([toMarkdown(report)], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = report.fileName.replace(/\.\w+$/, "") + "-quality-report.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setReport(null);
    setState("idle");
    setError("");
  };

  return (
    <div ref={top} className="scroll-mt-28">
      {state !== "done" && (
        <div className="mt-12">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files[0];
              if (f) check(f);
            }}
            className={`flex min-h-64 cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border border-dashed px-6 py-12 text-center transition-colors ${
              drag ? "border-feather bg-feather-deep/15" : "border-line bg-night-raised/30 hover:border-feather/70"
            }`}
          >
            <input
              ref={input}
              type="file"
              accept=".csv,.tsv,.txt,text/csv"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) check(f);
                e.target.value = "";
              }}
            />
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-feather-soft" aria-hidden>
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h6" />
            </svg>
            <span className="font-serif text-2xl font-semibold tracking-tight">
              {state === "working" ? "Checking your file…" : "Drop a CSV here, or choose one"}
            </span>
            <span className="max-w-[46ch] text-sm leading-relaxed text-muted">
              Up to 50 MB. Export from Excel with File → Save As → CSV UTF-8.
            </span>
            <span className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight">Choose a CSV</span>
          </label>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm">
            <p className="flex items-center gap-2 text-muted">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              Runs in your browser. Your file is never uploaded.
            </p>
            <button type="button" onClick={trySample} disabled={state === "working"} className="font-medium text-feather-soft hover:underline disabled:opacity-60">
              No file handy? Try a sample
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {state === "working" ? "Checking your file" : ""}
          </p>
          {state === "error" && (
            <p role="alert" className="mt-5 rounded-xl border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert-soft">
              {error}
            </p>
          )}
        </div>
      )}

      {state === "done" && report && <ReportView r={report} isSample={isSample} onReset={reset} onDownload={download} />}
    </div>
  );
}

function ReportView({ r, isSample, onReset, onDownload }: { r: Report; isSample: boolean; onReset: () => void; onDownload: () => void }) {
  const counts = { high: 0, medium: 0, low: 0 };
  r.issues.forEach((i) => counts[i.severity]++);
  const byColumn = new Map<string, Issue[]>();
  r.issues.forEach((i) => i.column && byColumn.set(i.column, [...(byColumn.get(i.column) ?? []), i]));

  return (
    <section aria-labelledby="report-title" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-dim">Report{isSample ? " · fictional sample file made for this tool" : ""}</p>
          <h2 id="report-title" className="mt-1 truncate font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
            {r.fileName}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onDownload} className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-feather hover:text-starlight">
            Download report (.md)
          </button>
          <button type="button" onClick={onReset} className="rounded-full bg-feather-deep px-4 py-2 text-sm font-medium text-starlight transition-colors hover:bg-feather">
            Check another file
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-night-raised/40 p-5 sm:col-span-2 lg:col-span-1">
          <p className="text-sm text-muted">Quality score</p>
          <p className="mt-1 font-serif text-5xl font-semibold tracking-tight">
            {r.score}
            <span className="text-xl text-dim">/100</span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full rounded-full bg-feather" style={{ width: `${r.score}%` }} />
          </div>
          <p className="mt-2 text-sm text-starlight">{r.grade}</p>
          <details className="mt-3 text-sm text-muted">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-dim hover:text-starlight sm:min-h-0">How the score works</summary>
            <p className="mt-2 leading-relaxed">
              It starts at 100 and loses 9 points for each &ldquo;fix first&rdquo; problem, 4 for each &ldquo;should fix&rdquo;
              one and 1.5 for each &ldquo;worth a look&rdquo;. 90 and up reads as clean; under 70 needs work before a dashboard trusts it.
            </p>
          </details>
        </div>
        <Stat label="Rows" value={fmt(r.rows)} note={r.truncated ? `first ${fmt(r.profiledRows)} checked` : r.emptyRows ? `${fmt(r.emptyRows)} empty` : undefined} />
        <Stat label="Columns" value={String(r.columns)} note={`separator: ${r.delimiter === "\t" ? "tab" : `"${r.delimiter}"`}`} />
        <div className="rounded-2xl border border-line bg-night-raised/40 p-5">
          <p className="text-sm text-muted">Problems found</p>
          <p className="mt-1 font-serif text-5xl font-semibold tracking-tight">{r.issues.length}</p>
          <ul className="mt-3 grid gap-1 text-sm">
            {(["high", "medium", "low"] as const).map((s) => (
              <li key={s} className="flex items-center gap-2 text-muted">
                <span className={`h-2 w-2 rounded-full ${SEVERITY[s].dot}`} aria-hidden />
                {counts[s]} {SEVERITY[s].label.toLowerCase()}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-14 font-serif text-2xl font-semibold tracking-tight">{r.issues.length ? "What to fix, in order" : "No problems found"}</h3>
      {r.issues.length === 0 ? (
        <p className="mt-3 max-w-[60ch] text-muted">Types are consistent, nothing is blank in disguise, no duplicates. Nice file.</p>
      ) : (
        <ol className="mt-5 grid gap-3">
          {r.issues.map((i, n) => {
            const f = fixFor(i);
            return (
              <li key={n} className="rounded-2xl border border-line bg-night-raised/30">
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-start gap-x-3 gap-y-2 p-5 [&::-webkit-details-marker]:hidden">
                    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${SEVERITY[i.severity].cls}`}>{SEVERITY[i.severity].label}</span>
                    {i.column && <code className="shrink-0 rounded-md bg-night-deep px-2 py-0.5 font-mono text-xs text-starlight">{i.column}</code>}
                    <span className="min-w-0 flex-1 basis-64 text-base leading-relaxed text-muted">{i.message}</span>
                    <span className="shrink-0 text-sm text-feather-soft group-open:hidden">How to fix</span>
                    <span className="hidden shrink-0 text-sm text-dim group-open:inline">Hide</span>
                  </summary>
                  <div className="grid gap-4 border-t border-line px-5 py-4 text-sm md:grid-cols-2">
                    <div>
                      <p className="font-medium text-starlight">Excel / Power Query</p>
                      <p className="mt-1 leading-relaxed text-muted">{f.powerQuery}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-starlight">Python (pandas)</p>
                      <pre className="mt-1 overflow-x-auto rounded-lg bg-night-deep px-3 py-2 font-mono text-xs leading-relaxed text-dune">{f.pandas}</pre>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      )}

      <h3 className="mt-14 font-serif text-2xl font-semibold tracking-tight">Column by column</h3>
      <p className="mt-2 text-sm text-muted">Open a column to see its most common values and its range.</p>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {r.cols.map((c) => {
          const filled = c.count ? (c.count - c.missing) / c.count : 0;
          const colIssues = byColumn.get(c.name) ?? [];
          return (
            <li key={c.index}>
              <details>
                <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[minmax(0,1.3fr)_120px_minmax(0,1.2fr)_90px] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-sm text-starlight">{c.name}</span>
                    {colIssues.length > 0 && (
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-dim">
                        <span className={`h-1.5 w-1.5 rounded-full ${SEVERITY[colIssues[0].severity].dot}`} aria-hidden />
                        {colIssues.length} problem{colIssues.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </span>
                  <span className="text-right text-sm text-muted sm:text-left">{TYPE_LABEL[c.type]}</span>
                  <span className="col-span-2 flex items-center gap-3 sm:col-span-1">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
                      <span className="block h-full rounded-full bg-feather" style={{ width: `${filled * 100}%` }} />
                    </span>
                    <span className="w-24 text-right text-xs text-muted">{pct(filled)} filled</span>
                  </span>
                  <span className="hidden text-right text-xs text-dim sm:block">{fmt(c.unique)} unique</span>
                </summary>
                <div className="grid gap-6 pb-5 text-sm md:grid-cols-2">
                  <div>
                    <p className="text-dim">Most common values</p>
                    {c.top.length ? (
                      <ul className="mt-2 grid gap-1.5">
                        {c.top.map((t) => (
                          <li key={t.value} className="flex items-center gap-3">
                            <span className="min-w-0 flex-1 truncate text-muted" dir="auto">
                              {t.value}
                            </span>
                            <span className="font-mono text-xs text-dim">{fmt(t.count)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-muted">All empty.</p>
                    )}
                  </div>
                  <dl className="grid content-start grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
                    <dt className="text-dim">Filled</dt>
                    <dd className="text-muted">
                      {fmt(c.count - c.missing)} of {fmt(c.count)}
                      {c.missingTokens ? ` (${fmt(c.missingTokens)} "NA"-style values counted as empty)` : ""}
                    </dd>
                    <dt className="text-dim">Unique</dt>
                    <dd className="text-muted">{fmt(c.unique)}{c.unique === c.count - c.missing && c.unique > 1 ? " (every value different: an ID?)" : ""}</dd>
                    {c.numeric && (
                      <>
                        <dt className="text-dim">Range</dt>
                        <dd className="text-muted">
                          {num(c.numeric.min)} to {num(c.numeric.max)}
                        </dd>
                        <dt className="text-dim">Median · mean</dt>
                        <dd className="text-muted">
                          {num(c.numeric.median)} · {num(c.numeric.mean)}
                        </dd>
                      </>
                    )}
                    {c.dates && (
                      <>
                        <dt className="text-dim">From · to</dt>
                        <dd className="text-muted">
                          {c.dates.min} · {c.dates.max}
                        </dd>
                        <dt className="text-dim">Formats</dt>
                        <dd className="text-muted">{c.dates.formats.join(", ")}</dd>
                      </>
                    )}
                  </dl>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-night-raised/40 p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-serif text-5xl font-semibold tracking-tight">{value}</p>
      {note && <p className="mt-3 text-sm text-dim">{note}</p>}
    </div>
  );
}
