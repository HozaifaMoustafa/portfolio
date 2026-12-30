"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/lang";
import { MAX_CHARS, SAMPLE_CV, SAMPLE_POSTING } from "@/lib/lab/resume";
import { asList, reviewCv, type Cv } from "@/lib/lab/cv";
import { readCv, readText } from "@/lib/lab/read-cv";

/* The CV checker on /lab/resume-check. The file is read in the browser: nothing is sent or saved. Rules: src/lib/lab/cv.ts and resume.ts. */

const area =
  "mt-3 w-full resize-y rounded-xl border border-line bg-night-deep px-4 py-3 text-base leading-relaxed text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather";
const h2 = "font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight";
const linkBtn = "min-h-11 text-base font-medium text-feather-soft underline-offset-4 hover:underline";

export default function ResumeChecker() {
  const t = useT();
  const [file, setFile] = useState<Cv | null>(null);
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState("");
  const [state, setState] = useState<{ busy?: boolean; error?: string; over?: boolean; copied?: boolean }>({});
  const input = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLElement>(null);

  const cv = pasting ? (text.trim() ? readText(text) : null) : file;
  const report = cv && reviewCv(cv, posting, t);
  const good = report?.checks.filter((c) => c.ok) ?? [];
  const rest = report?.checks.filter((c) => !c.ok && !report.first.includes(c)).sort((a, b) => b.weight - a.weight) ?? [];
  const toFix = report?.bullets.filter((b) => b.flags.length) ?? [];
  const ready = report?.bullets.filter((b) => !b.flags.length) ?? [];

  const take = async (f?: File) => {
    if (!f) return;
    setState({ busy: true });
    try {
      const got = await readCv(f);
      setFile(got);
      setPasting(false);
      setState({});
      requestAnimationFrame(() => result.current?.focus({ preventScroll: false }));
    } catch (e) {
      setFile(null);
      setState({ error: t.any(e instanceof Error ? e.message : "This file couldn't be read.") });
    }
  };
  const example = () => {
    setPasting(true);
    setText(SAMPLE_CV);
    setPosting(SAMPLE_POSTING);
    setState({});
  };

  return (
    <div className="mt-12">
      <div className="grid gap-8 md:grid-cols-2">
        {pasting ? (
          <div>
            <label htmlFor="cv-text" className="block font-serif text-xl font-semibold tracking-tight">
              {t("Your CV, or only its bullets")}
            </label>
            <textarea id="cv-text" value={text} onChange={(e) => setText(e.target.value)} rows={9} maxLength={20000} dir="ltr" placeholder="Automated weekly reports with Python, saving 6 hours per week" className={area} />
            <button type="button" onClick={() => setPasting(false)} className={linkBtn}>
              {t("Use a file instead")}
            </button>
          </div>
        ) : (
          <div>
            <p className="font-serif text-xl font-semibold tracking-tight">{t("Your CV")}</p>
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
              className={`mt-3 flex min-h-[15.5rem] flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors ${state.over ? "border-feather bg-feather/10" : "border-line bg-night-deep"}`}
            >
              {file && !state.busy && <p className="mb-4 max-w-full break-words text-base font-medium" dir="auto">{file.fileName}</p>}
              <button type="button" disabled={state.busy} onClick={() => input.current?.click()} className="min-h-12 rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60">
                {state.busy ? t("Reading it…") : file ? t("Check another file") : t("Choose your CV")}
              </button>
              <p className="mt-3 text-base text-muted">{t("PDF or Word (.docx). You can also drop it here.")}</p>
              <input
                ref={input}
                type="file"
                accept="application/pdf,.pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                aria-label={t("Your CV")}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  void take(f);
                }}
              />
            </div>
            {state.error && (
              <p role="alert" className="mt-3 text-base text-alert">
                {state.error}
              </p>
            )}
            <button type="button" onClick={() => (setPasting(true), setState({}))} className={linkBtn}>
              {t("Paste the text instead")}
            </button>
          </div>
        )}
        <div>
          <label htmlFor="cv-posting" className="block font-serif text-xl font-semibold tracking-tight">
            {t("The job posting, if you have one")}
          </label>
          <textarea id="cv-posting" value={posting} onChange={(e) => setPosting(e.target.value)} rows={9} maxLength={20000} dir={posting || !t.ar ? "auto" : undefined} placeholder={t("Paste the whole posting to see which of its skills your CV shows.")} className={area} />
          {!cv && (
            <button type="button" onClick={example} className={linkBtn}>
              {t("No CV at hand? Try an example")}
            </button>
          )}
        </div>
      </div>
      <p className="mt-4 text-base text-muted">{t("Your CV is read on your own device. It is never sent or saved.")}</p>

      {report && (
        <>
          <section ref={result} tabIndex={-1} aria-labelledby="first-title" className="mt-16 scroll-mt-28 outline-none!">
            <h2 id="first-title" className={h2} aria-live="polite">
              {report.first.length === 0 ? t("Nothing urgent. Now read it once out loud.") : report.first.length === 1 ? t("Fix this first") : report.first.length === 2 ? t("Fix these two first") : t("Fix these three first")}
            </h2>
            {report.arabic && <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">{t("Your CV is mostly in Arabic. The writing rules here are for English, so only the contact details and the file itself are checked.")}</p>}
            <ol className="mt-7 grid gap-7">
              {report.first.map((c, i) => (
                <li key={c.id} className="grid grid-cols-[2.25rem_1fr] gap-x-4 sm:grid-cols-[3rem_1fr]">
                  <span aria-hidden className="font-serif text-4xl font-semibold leading-none text-feather-soft tabular-nums sm:text-5xl">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold sm:text-xl">{c.title}</h3>
                    <p className="mt-1 max-w-[62ch] text-base leading-relaxed text-muted">{c.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            {report.first.length + toFix.length > 0 && <button
              type="button"
              onClick={() => void navigator.clipboard.writeText(asList(report, t)).then(() => setState({ copied: true }), () => {})}
              className="mt-8 min-h-11 rounded-full border border-line px-6 text-base font-medium transition-colors hover:border-feather"
            >
              <span aria-live="polite">{state.copied ? t("Copied") : t("Copy everything to fix")}</span>
            </button>}
          </section>

          {rest.length + good.length > 0 && !report.bulletsOnly && (
            <section aria-labelledby="seen-title" className="mt-16">
              <h2 id="seen-title" className={h2}>
                {t("What software can read")}
              </h2>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">{t("Companies often read a CV with a program before a person does. Each program is different, so this shows what is in your file, not a score.")}</p>
              <ul className="mt-6 grid gap-x-10 border-t border-line md:grid-cols-2">
                {[...rest, ...good].map((c) => (
                  <li key={c.id} className="flex gap-3 border-b border-line py-4 text-base">
                    <span aria-hidden className={`font-semibold ${c.ok ? "text-feather-soft" : "text-dune"}`}>
                      {c.ok ? "✓" : "!"}
                    </span>
                    <p className="min-w-0 break-words leading-relaxed">
                      <span className="font-medium">
                        <span className="sr-only">{c.ok ? t("Good:") : t("To fix:")}</span>
                        {c.title}
                      </span>
                      {c.detail && <span className="block text-muted">{c.detail}</span>}
                    </p>
                  </li>
                ))}
              </ul>
              {cv.source !== "text" && cv.text.trim() && (
                <details className="mt-6">
                  <summary className="min-h-11 cursor-pointer content-center text-base font-medium text-feather-soft">{t("See your CV as plain text")}</summary>
                  <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">{t("The words in the order your file stores them. If a line is mixed up or missing here, a program may read it that way too.")}</p>
                  <pre tabIndex={0} dir="auto" className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-night-deep p-5 font-mono text-sm leading-relaxed text-muted">
                    {cv.text.trim()}
                  </pre>
                </details>
              )}
            </section>
          )}

          {report.posting && <Posting match={report.posting} />}

          {report.bullets.length > 0 && (
            <section aria-labelledby="bullets-title" className="mt-16">
              <h2 id="bullets-title" className={h2}>
                {toFix.length === 0 ? (report.bullets.length === 1 ? t("That bullet is ready") : t("All {0} bullets are ready", report.bullets.length)) : t("{0} of {1} bullets ready", ready.length, report.bullets.length)}
              </h2>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">
                {t("Ready means it starts with an action, has a number, and fits in about two lines ({0} characters). Only you know whether the number is true and worth showing.", MAX_CHARS)}
              </p>
              {toFix.length > 0 && (
                <ol className="mt-6 divide-y divide-line border-y border-line">
                  {toFix.map((b, i) => (
                    <li key={i} className="grid gap-x-10 gap-y-3 py-6 md:grid-cols-[1fr_1.1fr]">
                      <p className="break-words text-base leading-relaxed text-starlight" dir="auto">
                        {b.text}
                      </p>
                      <ul className="grid gap-3">
                        {b.flags.map((f) => (
                          <li key={f.rule} className="text-base leading-relaxed text-muted">
                            <span className="font-medium text-dune">
                              {f.title}
                              {f.found && <> {t.ar ? `(«${f.found}»)` : `(“${f.found}”)`}</>}.
                            </span>{" "}
                            {f.fix}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}
              {ready.length > 0 && toFix.length > 0 && (
                <details className="mt-6">
                  <summary className="min-h-11 cursor-pointer content-center text-base font-medium text-feather-soft">{ready.length === 1 ? t("The one that is ready") : t("The {0} that are ready", ready.length)}</summary>
                  <ul className="mt-2 grid gap-3">
                    {ready.map((b, i) => (
                      <li key={i} className="flex gap-3 text-base leading-relaxed text-muted">
                        <span aria-hidden className="text-feather-soft">✓</span>
                        <span className="min-w-0 break-words" dir="auto">{b.text}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Posting({ match }: { match: NonNullable<ReturnType<typeof reviewCv>["posting"]> }) {
  const t = useT();
  const named = match.have.length + match.respell.length + match.missing.length;
  const proven = match.have.filter((s) => !match.unproven.includes(s));
  return (
    <section aria-labelledby="cover-title" className="mt-16">
      <h2 id="cover-title" className={h2}>
        {named ? t("You show {0} of the {1} skills in the posting", match.have.length + match.respell.length, named) : t("No skills I know in that posting")}
      </h2>
      {named === 0 ? (
        <p className="mt-2 max-w-[62ch] text-base text-muted">{t("The checker knows about 120 tools and skills, mostly for data and software work. Read this posting by hand.")}</p>
      ) : (
        <dl className="mt-6 grid gap-6">
          <Row name={t("Shown in your work")} items={proven} />
          <Row name={t("Listed, but not shown")} note={t("You name it, but no bullet shows you using it. Add one that does.")} items={match.unproven} />
          <Row name={t("Use the posting’s spelling")} note={t("Some software only matches the exact word.")} items={match.respell.map((r) => `${r.yours} → ${r.theirs}`)} />
          <Row name={t("Not in your CV")} note={t("Add a skill only if you really have it. If you don’t, that is your gap to close.")} items={match.missing} />
        </dl>
      )}
    </section>
  );
}

function Row({ name, note, items }: { name: string; note?: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="grid gap-x-10 gap-y-2 border-t border-line pt-5 md:grid-cols-[1fr_2fr]">
      <dt>
        <span className="font-medium">{name}</span>
        {note && <span className="mt-1 block text-base leading-relaxed text-muted">{note}</span>}
      </dt>
      <dd>
        <ul className="flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i} dir="ltr" className="rounded-full border border-line px-3.5 py-1.5 text-base text-starlight">
              {i}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}
