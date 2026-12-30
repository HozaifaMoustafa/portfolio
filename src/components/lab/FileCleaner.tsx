"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/lang";
import type { Change, Choices, Note, Order, Question, Step } from "@/lib/lab/clean";
import { readDate } from "@/lib/lab/clean";
import type { Ask, View } from "@/lib/lab/clean.worker";
import type { Msg, T } from "@/lib/i18n";

/* "Clean my file" on /lab/clean-file. The file stays in a worker (src/lib/lab/clean.worker.ts) in the visitor's browser. Rules: src/lib/lab/clean.ts. */

const h2 = "font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight";
const linkBtn = "min-h-11 text-base font-medium text-feather-soft underline-offset-4 hover:underline";
const secondary = "min-h-12 rounded-full border border-line px-7 text-base font-medium transition-colors hover:border-feather disabled:opacity-60";
const primary = "min-h-12 rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60";
const select = "min-h-11 max-w-full rounded-xl border border-line bg-night-deep px-3 text-base text-starlight outline-none focus:border-feather";
const MAX_BYTES = 50 * 1024 * 1024;
const fmt = (n: number) => n.toLocaleString("en-US");

const STEPS: Record<Step, [title: Msg, why: Msg]> = {
  above: ["Lines above the table taken out", "The column names must be the first row, or Power BI and pandas read the title as a name."],
  total: ["The total row taken out", "Left in, it is counted as one more sale and doubles your sum."],
  emptyRows: ["Empty rows taken out", "They count as rows with nothing in them."],
  emptyColumns: ["Empty columns taken out", "They have no name and no values."],
  duplicates: ["Repeated rows taken out", "Each is an exact copy of another row, and one copy stays."],
  names: ["Column names fixed", "Every column needs its own name, without extra spaces."],
  merged: ["Merged cells filled in", "Only the first row had the value. Now every row it covered has it."],
  spaces: ["Extra spaces taken out", "You can’t see them, but “Cairo” and “Cairo ” count as two cities."],
  blanks: ["Words that mean “empty” cleared", "A chart would show NA as one more category."],
  numbers: ["Text turned into numbers", "With a comma, a currency or Arabic digits in the cell, a sum skips it."],
  dates: ["Dates made real dates, in one format", "Now they sort, filter and group by month."],
  spelling: ["One spelling for the same value", "Capital and small letters split one value into two bars. The most common spelling stays."],
  arabic: ["One Arabic spelling for the same word", "These differ only in a hamza, a taa marbuta or a yaa. Turn it on if they are the same thing."],
};
const ORDER = Object.keys(STEPS) as Step[];
/** Steps that take rows out, not cells to fix. */
const ROWS: Step[] = ["above", "total", "emptyRows", "duplicates"];

/** Spaces at the ends are drawn, since they are the point. */
const seen = (s: string) => s.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, (x) => "␣".repeat(x.length)).replace(/\n/g, " ⏎ ");
const short = (s: string) => (s.length > 60 ? `${s.slice(0, 58)}…` : s);

function noteText(n: Note, t: T): [string, string] {
  const list = n.examples.map(short).join(t.ar ? "، " : ", ");
  const say = (title: Msg, body: Msg, ...v: (string | number)[]): [string, string] => [t(title, fmt(n.count), ...v), t(body, list)];
  switch (n.kind) {
    case "missing":
      return [t("{0}% is empty. Cells: {1}", Math.round((n.share ?? 0) * 100), fmt(n.count)), t("Only you know whether to fill them, leave them, or leave those rows out.")];
    case "notNumbers":
      return say("Cells that are not numbers: {0}", "Found: {0}. Type the right number or empty the cell.");
    case "notDates":
      return say("Cells that are not dates: {0}", "Found: {0}. Correct them by hand.");
    case "currencies":
      return say("More than one currency or unit. Cells: {0}", "Found: {0}. Adding them up would be wrong, so they stay as text. Convert them first.");
    case "swapped":
      return say("Day and month may be swapped. Dates: {0}", "Excel left {0} as text and read the others as dates, which happens when it reads the month first. Compare a few with the source.");
    case "extreme":
      return say("Values far from the rest: {0}", "Found: {0}. Check that they are real and not a typing mistake.");
    case "repeatedId":
      return say("The same ID on different rows: {0}", "Found: {0}. Find out which row is right.");
    case "kept":
      return [t("Kept as text"), t("Values like {0} are phone numbers or codes. As numbers they would lose digits.", list)];
    case "broken":
      return say("Broken letters. Cells: {0}", "Found: {0}. The letters were lost before this file was saved. Export it again as CSV UTF-8.");
    case "uneven":
      return say("Rows with too many or too few cells: {0}", "Usually a comma inside a value. Compare these rows with the source.");
  }
}

export default function FileCleaner() {
  const t = useT();
  const [file, setFile] = useState<{ name: string; sample: boolean } | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [choices, setChoices] = useState<Choices>({ done: {}, order: {} });
  const [state, setState] = useState<{ busy?: "open" | "change" | "save"; error?: string; over?: boolean }>({});
  const input = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const worker = useRef<Worker | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => () => worker.current?.terminate(), []);

  // One question at a time, so quick ticks each get their own answer.
  const ask = <R,>(q: Ask) => {
    const answer = queue.current.then(() => send<R>(q));
    queue.current = answer.catch(() => {});
    return answer;
  };
  const send = <R,>(q: Ask) =>
    new Promise<R>((resolve, reject) => {
      worker.current ??= new Worker(new URL("../../lib/lab/clean.worker.ts", import.meta.url), { type: "module" });
      const w = worker.current;
      w.onmessage = ({ data }: MessageEvent<{ ok?: R; error?: string }>) => (data.error === undefined ? resolve(data.ok as R) : reject(new Error(data.error)));
      w.onerror = () => {
        // Out of memory, or a browser too old to run it. The next file starts clean.
        w.terminate();
        worker.current = null;
        reject(new Error("This file couldn't be read."));
      };
      w.postMessage(q);
    });
  const run = async (busy: NonNullable<typeof state.busy>, work: () => Promise<void>) => {
    setState({ busy });
    try {
      await work();
      setState({});
    } catch (e) {
      setState({ error: t.any(e instanceof Error ? e.message : "This file couldn't be read.") });
    }
  };

  const open = (f?: File, sample = false) => {
    if (!f || state.busy) return;
    if (f.size > MAX_BYTES) return setState({ error: t("This file is over 50 MB. Try a smaller part of it.") });
    void run("open", async () => {
      setView(null);
      const v = await ask<View>({ do: "open", file: f });
      setChoices({ done: {}, order: {} });
      setFile({ name: f.name, sample });
      setView(v);
      requestAnimationFrame(() => result.current?.focus());
    });
  };
  const example = () =>
    void run("open", async () => {
      const res = await fetch("/lab/sample-orders.csv").catch(() => null);
      if (!res?.ok) throw new Error("The example couldn't be loaded. Check your connection and try again.");
      const f = new File([await res.blob()], "sample-orders.csv");
      const v = await ask<View>({ do: "open", file: f });
      setChoices({ done: {}, order: {} });
      setFile({ name: f.name, sample: true });
      setView(v);
      requestAnimationFrame(() => result.current?.focus());
    });
  const choose = (next: Choices) => {
    setChoices(next);
    void run("change", async () => setView(await ask<View>({ do: "choose", choices: next })));
  };
  const table = (sheet: number, header?: number) =>
    void run("change", async () => {
      setView(await ask<View>({ do: "sheet", sheet, header }));
      setChoices({ done: {}, order: {} });
    });
  const save = (kind: "excel" | "csv") =>
    void run("save", async () => {
      const blob = await ask<Blob>(kind === "csv" ? { do: "csv" } : { do: "excel", log: { sheet: t("Clean data"), logSheet: t("What changed"), rows: log(view!, t), rtl: t.ar } });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${file!.name.replace(/\.\w+$/, "")}-clean.${kind === "csv" ? "csv" : "xlsx"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    });

  const on = view?.changes.filter((c) => c.on) ?? [];
  const cells = on.filter((c) => !ROWS.includes(c.step) && c.step !== "emptyColumns" && c.step !== "names").reduce((n, c) => n + c.count, 0);
  const groups = ORDER.map((step) => [step, view?.changes.filter((c) => c.step === step) ?? []] as const).filter(([, l]) => l.length);

  return (
    <div className="mt-12">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!state.over) setState({ ...state, over: true });
        }}
        onDragLeave={() => setState({ ...state, over: false })}
        onDrop={(e) => {
          e.preventDefault();
          open(e.dataTransfer.files[0]);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors ${view ? "min-h-0" : "min-h-60"} ${state.over ? "border-feather bg-feather/10" : "border-line bg-night-deep"}`}
      >
        <button type="button" disabled={!!state.busy} onClick={() => input.current?.click()} className={view ? secondary : primary}>
          {state.busy === "open" ? t("Cleaning it…") : view ? t("Clean another file") : t("Choose your file")}
        </button>
        {!view && <p className="mt-3 text-base text-muted">{t("Excel (.xlsx) or CSV, up to 50 MB. You can also drop it here.")}</p>}
        <input
          ref={input}
          type="file"
          accept=".xlsx,.csv,.tsv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          aria-label={t("Your file")}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            open(f);
          }}
        />
      </div>
      {state.error && (
        <p role="alert" className="mt-3 text-base text-alert">
          {state.error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6">
        <p className="text-base text-muted">{t("Your file is cleaned on your own device. It is never sent or saved.")}</p>
        {!view && (
          <button type="button" disabled={!!state.busy} onClick={example} className={linkBtn}>
            {t("No file at hand? Try an example")}
          </button>
        )}
      </div>

      {view && file && (
        <div aria-busy={!!state.busy}>
          <section className="mt-16">
            <h2 ref={result} tabIndex={-1} className={`${h2} scroll-mt-28 outline-none!`}>
              {on.length ? t("Your clean file is ready") : t("This table was already clean")}
            </h2>
            <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted" aria-live="polite">
              <bdi className="break-words font-medium text-starlight">{file.name}</bdi>
              {file.sample && <> ({t("a made-up example")})</>}
              {t.ar ? "، " : ", "}
              {t("{0} rows and {1} columns.", fmt(view.rowsOut), view.names.length)} {on.length > 0 && t("Cells fixed: {0}. Rows taken out: {1}.", fmt(cells), fmt(on.filter((c) => ROWS.includes(c.step)).reduce((n, c) => n + c.count, 0)))}{" "}
              {view.oldEncoding && t("It was saved with an old Windows encoding, so its letters are fixed too.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" disabled={!!state.busy} onClick={() => save("excel")} className={primary}>
                {state.busy === "save" ? t("Preparing it…") : t("Download as Excel")}
              </button>
              <button type="button" disabled={!!state.busy} onClick={() => save("csv")} className={secondary}>
                {t("Download as CSV")}
              </button>
            </div>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">{t("Your original file is not touched. The Excel file has a second sheet that lists every change. Formulas become their values, and colours are not copied.")}</p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
              {view.sheets.length > 1 && (
                <label className="grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] gap-1.5 text-base">
                  {t("Sheet")}
                  <select className={select} value={view.sheet} disabled={!!state.busy} onChange={(e) => table(Number(e.target.value))}>
                    {view.sheets.map((s, i) => (
                      <option key={i} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] gap-1.5 text-base">
                {t("The row with the column names")}
                <select className={select} value={view.header} disabled={!!state.busy} onChange={(e) => table(view.sheet, Number(e.target.value))}>
                  {view.top.map((s, i) =>
                    s || i === view.header ? (
                      <option key={i} value={i}>
                        {`${i + 1}: ${s}`}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
            </div>
          </section>

          {view.questions.map((q) => (
            <DateQuestion key={q.column} q={q} answer={choices.order[q.column] ?? "leave"} pick={(a) => choose({ ...choices, order: { ...choices.order, [q.column]: a } })} />
          ))}

          {groups.length > 0 && (
            <section aria-labelledby="changes-title" className="mt-16">
              <h2 id="changes-title" className={h2}>
                {t("What changed")}
              </h2>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">{t("Untick anything you want left as it was.")}</p>
              <ul className="mt-6 border-t border-line">
                {groups.map(([step, list]) => (
                  <li key={step} className="grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-[1fr_1.3fr]">
                    <div>
                      <h3 className="text-lg font-semibold">{t(STEPS[step][0])}</h3>
                      <p className="mt-1 text-base leading-relaxed text-muted">{t(STEPS[step][1])}</p>
                      {step === "duplicates" && !list[0].usual && <p className="mt-1 text-base leading-relaxed text-dune">{t("This table has no ID column, so two equal rows may be two real sales. Tick it only if they are mistakes.")}</p>}
                    </div>
                    <ul className="grid min-w-0 content-start gap-2">
                      {list.map((c) => (
                        <ChangeRow key={c.id} c={c} on={choices.done[c.id] ?? c.on} set={(v) => choose({ ...choices, done: { ...choices.done, [c.id]: v } })} />
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {view.notes.length > 0 && (
            <section aria-labelledby="left-title" className="mt-16">
              <h2 id="left-title" className={h2}>
                {t("Left for you")}
              </h2>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">{t("I did not guess here. Look at these before you build on the file.")}</p>
              <ul className="mt-6 grid gap-x-10 border-t border-line md:grid-cols-2">
                {[...view.notes].sort((a, b) => Number(a.kind === "kept") - Number(b.kind === "kept")).map((n, i) => {
                  const [title, body] = noteText(n, t);
                  return (
                    <li key={i} className="flex gap-3 border-b border-line py-4 text-base">
                      <span aria-hidden className={`font-semibold ${n.kind === "kept" ? "text-feather-soft" : "text-dune"}`}>
                        {n.kind === "kept" ? "✓" : "!"}
                      </span>
                      <p className="min-w-0 break-words leading-relaxed">
                        <span className="font-medium">
                          {n.column && <><bdi>{n.column}</bdi>: </>}
                          {title}
                        </span>
                        <span className="block text-muted">{body}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <Preview view={view} />
        </div>
      )}
    </div>
  );
}

function howMany(c: Change, t: T): string {
  const [one, many]: [Msg, Msg] = ROWS.includes(c.step) ? ["1 row", "{0} rows"] : c.step === "names" || c.step === "emptyColumns" ? ["1 column", "{0} columns"] : ["1 cell", "{0} cells"];
  return c.count === 1 ? t(one) : t(many, fmt(c.count));
}

function ChangeRow({ c, on, set }: { c: Change; on: boolean; set: (on: boolean) => void }) {
  const t = useT();
  return (
    <li>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl py-2 text-base">
        <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-feather-deep" />
        <span className="min-w-0 leading-relaxed">
          <span className="font-medium">
            {c.column ? <><bdi>{c.column}</bdi>{": "}</> : null}
            {howMany(c, t)}
          </span>
          {c.examples.map(([from, to], i) => (
            <span key={i} className="block break-words text-muted">
              {to === "" || from === "" ? (
                <bdi className={to === "" ? "line-through decoration-dim" : undefined}>{short(seen(from || to))}</bdi>
              ) : (
                <>
                  <bdi>{short(seen(from))}</bdi> <span aria-hidden>{t.ar ? "←" : "→"}</span>
                  <span className="sr-only">{t("becomes")}</span> <bdi className="text-starlight">{short(seen(to))}</bdi>
                </>
              )}
            </span>
          ))}
          {c.order && <span className="block text-muted">{c.order === "day" ? t("Read with the day first, because other dates in this column only fit that way.") : t("Read with the month first, because other dates in this column only fit that way.")}</span>}
        </span>
      </label>
    </li>
  );
}

function DateQuestion({ q, answer, pick }: { q: Question; answer: Order | "leave"; pick: (a: Order | "leave") => void }) {
  const t = useT();
  const d = readDate(q.example);
  if (!d?.both) return null;
  const say = (x: Date) => x.toLocaleDateString(t.ar ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <fieldset className="mt-12 rounded-2xl border border-dune/50 p-6">
      <legend className="px-2 font-serif text-xl font-semibold tracking-tight">{t("One question about {0}", q.name)}</legend>
      <p className="max-w-[62ch] text-base leading-relaxed text-muted">{t("{0} dates can be read in two ways, and nothing in the column says which. What is {1}?", fmt(q.count), q.example)}</p>
      <div className="mt-3 grid gap-1">
        {([["day", say(d.value)], ["month", say(d.both)], ["leave", t("I don’t know. Leave this column as it is")]] as const).map(([v, label]) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
            <input type="radio" name={`order-${q.column}`} checked={answer === v} onChange={() => pick(v)} className="size-5 accent-feather-deep" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Preview({ view }: { view: View }) {
  const t = useT();
  if (!view.preview.length) return null;
  return (
    <section aria-labelledby="preview-title" className="mt-16">
      <h2 id="preview-title" className={h2}>
        {t("A look inside")}
      </h2>
      <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">{t("Some rows of the clean file. What was there before is crossed out.")}</p>
      <div tabIndex={0} role="region" aria-labelledby="preview-title" className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-start text-sm">
          <thead>
            <tr className="bg-night-raised">
              <th scope="col" className="px-4 py-3 text-start font-medium text-muted">
                {t("Row")}
              </th>
              {view.names.map((n, i) => (
                <th key={i} scope="col" className="whitespace-nowrap px-4 py-3 text-start font-semibold">
                  <bdi>{n}</bdi>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.preview.map((r) => (
              <tr key={r.row} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3 text-start font-normal text-dim">
                  {r.row}
                </th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`max-w-64 px-4 py-3 ${c.now.length + (c.was?.length ?? 0) < 48 ? "whitespace-nowrap" : ""}`}>
                    {c.was !== undefined && (
                      <del className="block text-dim">
                        <bdi>{short(seen(c.was))}</bdi>
                      </del>
                    )}
                    <bdi className={c.was !== undefined ? "font-medium text-feather-soft" : "text-muted"}>{c.now ? short(seen(c.now)) : c.was !== undefined ? t("(empty)") : ""}</bdi>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** The second sheet of the Excel file. */
function log(view: View, t: T): string[][] {
  const changes = view.changes.filter((c) => c.on).sort((a, b) => ORDER.indexOf(a.step) - ORDER.indexOf(b.step));
  return [
    [t("What changed"), t("Column"), t("How many"), t("Before"), t("After")],
    ...changes.map((c) => [t(STEPS[c.step][0]), c.column ?? "", fmt(c.count), c.examples[0]?.[0] ?? "", c.examples[0]?.[1] ?? ""]),
    ...view.notes.map((n) => [`${t("Left for you")}: ${noteText(n, t)[0]}`, n.column ?? "", fmt(n.count), n.examples[0] ?? "", ""]),
  ];
}
