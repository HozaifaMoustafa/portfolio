"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useT } from "@/components/lang";
import { asText, charts, findings, questions, result, type Finding, type Group, type Item } from "@/lib/lab/dashboard";
import { readPbix, type Report } from "@/lib/lab/pbix";

/* The dashboard checker on /lab/dashboard-check. The file is read in the browser: nothing is sent or saved. Rules: src/lib/lab/dashboard.ts, file: pbix.ts. */

const h2 = "font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight";

export default function DashboardChecker() {
  const t = useT();
  const [report, setReport] = useState<Report | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<{ busy?: boolean; error?: string; over?: boolean; copied?: boolean }>({});
  const input = useRef<HTMLInputElement>(null);

  const items = questions(t);
  const found: Record<string, Finding> = report ? findings(report, t) : {};
  const answer = (id: string) => answers[id] ?? found[id]?.ok ?? undefined;
  const r = result(items, Object.fromEntries(items.map((i) => [i.id, answer(i.id)])));
  const groups: [Group, string][] = [
    ["story", t("The story")],
    ["numbers", t("The numbers")],
    ["page", t("The pages")],
  ];

  const take = async (f?: File) => {
    if (!f) return;
    setState({ busy: true });
    try {
      const got = await readPbix(f);
      // The file answers again for itself; what only the visitor knows stays.
      const again = findings(got, t);
      setAnswers((a) => Object.fromEntries(Object.entries(a).filter(([id]) => !again[id])));
      setReport(got);
      setState({});
    } catch (e) {
      setReport(null);
      setState({ error: t.any(e instanceof Error ? e.message : "") });
    }
  };

  const fix = (i: Item) => (
    <>
      {found[i.id]?.ok === false && <span className="block text-dune">{found[i.id].note}</span>}
      {i.fix}
    </>
  );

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
          void take(e.dataTransfer.files[0]);
        }}
        className={`grid items-center gap-x-10 gap-y-5 rounded-2xl border border-dashed p-6 transition-colors md:grid-cols-[1fr_auto] md:p-8 ${state.over ? "border-feather bg-feather/10" : "border-line bg-night-deep"}`}
      >
        <div className="min-w-0">
          <p className="break-words font-serif text-xl font-semibold tracking-tight" dir={report ? "auto" : undefined}>
            {report ? report.fileName : t("Have the Power BI file? Start with it")}
          </p>
          <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted" aria-live="polite">
            {report
              ? t("Read: {0} pages, {1} charts and tables. The questions it can answer are filled in below.", report.pages.length, report.pages.reduce((n, p) => n + charts(p).length, 0))
              : t("It answers up to four questions for you. Built it in Tableau or Excel? Skip this and answer them yourself.")}
          </p>
          {report && r.first.length > 0 && (
            <a href="#list-title" className="mt-2 inline-flex min-h-11 items-center text-base font-medium text-feather-soft underline-offset-4 hover:underline lg:hidden">
              {t("Go to your list")}
            </a>
          )}
          {state.error && (
            <p role="alert" className="mt-3 text-base text-alert">
              {state.error}
            </p>
          )}
        </div>
        <button type="button" disabled={state.busy} onClick={() => input.current?.click()} className="min-h-12 justify-self-start rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60">
          {state.busy ? t("Reading it…") : report ? t("Check another file") : t("Choose your .pbix file")}
        </button>
        <input
          ref={input}
          type="file"
          accept=".pbix,.pbit"
          className="hidden"
          aria-label={t("Choose your .pbix file")}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            void take(f);
          }}
        />
      </div>
      <p className="mt-4 text-base text-muted">{t("Your file is read on your own device. It is never sent or saved, and your data isn't opened, only the pages and charts.")}</p>

      <div className="mt-14 grid gap-x-14 gap-y-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-12">
          {groups.map(([g, name]) => (
            <section key={g} aria-labelledby={`group-${g}`}>
              <h2 id={`group-${g}`} className="font-serif text-2xl font-semibold tracking-tight">
                {name}
              </h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {items
                  .filter((i) => i.group === g)
                  .map((i) => (
                    <li key={i.id}>
                      <fieldset className="py-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
                        <legend className="contents">
                          <span className="block min-w-0 text-base leading-relaxed sm:flex-1">
                            {i.ask}
                            {found[i.id] && <span className="mt-1 block text-[15px] text-muted">{found[i.id].note}</span>}
                          </span>
                        </legend>
                        <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
                          {([true, false] as const).map((v) => (
                            <label
                              key={String(v)}
                              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-5 text-base transition-colors has-focus-visible:ring-2 has-focus-visible:ring-feather ${
                                answer(i.id) === v ? (v ? "border-feather bg-feather/15 text-starlight" : "border-dune bg-dune/15 text-starlight") : "border-line text-muted hover:border-feather hover:text-starlight"
                              }`}
                            >
                              <input type="radio" name={i.id} checked={answer(i.id) === v} onChange={() => (setAnswers((a) => ({ ...a, [i.id]: v })), setState({}))} className="sr-only" />
                              {v ? t("Yes") : t("Not yet")}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>

        <section aria-labelledby="list-title" className="lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto lg:pe-2">
          <h2 id="list-title" className={`${h2} scroll-mt-28`} aria-live="polite">
            {r.first.length === 0
              ? r.answered === items.length
                ? t("Ready to hand in")
                : t("Your list")
              : r.first.length === 1
                ? t("Fix this first")
                : r.first.length === 2
                  ? t("Fix these two first")
                  : t("Fix these three first")}
          </h2>
          <p className="mt-2 text-base text-muted">{t("{0} of {1} answered, {2} ready.", r.answered, items.length, r.ready)}</p>
          {r.first.length === 0 ? (
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-muted">
              {r.answered === items.length ? (
                <>
                  {t("Fifteen out of fifteen, by your own answers. Now let people see it:")}{" "}
                  <Link href={t.ar ? "/ar/showcase/submit" : "/showcase/submit"} className="text-feather-soft underline underline-offset-[3px]">
                    {t("put it on the student showcase")}
                  </Link>
                  .
                </>
              ) : (
                t("Each “Not yet” lands here with how to fix it, the most important first.")
              )}
            </p>
          ) : (
            <>
              <ol className="mt-7 grid gap-7">
                {r.first.map((i, n) => (
                  <li key={i.id} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
                    <span aria-hidden className="font-serif text-4xl font-semibold leading-none text-feather-soft tabular-nums">
                      {n + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{i.todo}</h3>
                      <p className="mt-1 text-base leading-relaxed text-muted">{fix(i)}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {r.later.length > 0 && (
                <>
                  <h3 className="mt-10 font-serif text-xl font-semibold tracking-tight">{t("Then these")}</h3>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {r.later.map((i) => (
                      <li key={i.id}>
                        <details>
                          <summary className="min-h-11 cursor-pointer content-center py-2 text-base font-medium">{i.todo}</summary>
                          <p className="pb-4 text-base leading-relaxed text-muted">{fix(i)}</p>
                        </details>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(asText(r, found, t)).then(() => setState({ copied: true }), () => {})}
                className="mt-8 min-h-11 rounded-full border border-line px-6 text-base font-medium transition-colors hover:border-feather"
              >
                <span aria-live="polite">{state.copied ? t("Copied") : t("Copy the list for your team")}</span>
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
