"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { submitProject, type EditableProject, type SubmitState } from "@/app/showcase/submit/actions";
import { useT } from "@/components/lang";
import EditLink from "@/components/showcase/EditLink";
import Embed from "@/components/showcase/Embed";
import MembersEditor from "@/components/showcase/MembersEditor";
import { DATA_KINDS, DOMAINS, TOOLS, linkProblem, pastedLink, type DataKind } from "@/content/showcase";
import { detectEmbed } from "@/lib/showcase-link";
import { toWebp } from "@/lib/to-webp";

/*
 * The student submission form. Plain HTML fields, so it works before JavaScript loads; the screenshot is
 * shrunk to a WebP (max 1600 px wide) in the browser before upload. Arabic answers are fine everywhere
 * (dir="auto" flips each field to right-to-left when the text is Arabic).
 */

const field =
  "mt-2 w-full rounded-xl border border-line bg-night-deep/70 px-4 py-3 text-base text-starlight placeholder:text-dim/80 transition-colors focus:border-feather focus:outline-none";

function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-medium text-starlight">
        {label}
      </label>
      {hint && <p className="mt-1 text-sm leading-relaxed text-dim">{hint}</p>}
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-2 text-sm text-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  name,
  legend,
  options,
  error,
  defaultValue,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  error?: string;
  defaultValue?: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-starlight">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} required className="peer sr-only" />
            <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors peer-checked:border-feather peer-checked:bg-feather/15 peer-checked:text-starlight peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-feather-soft hover:border-feather">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className="mt-2 text-sm text-alert" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

const initial: SubmitState = { status: "idle" };

const COHORTS = ["EraaSoft, 2026", "Arabian Academy", "Independent"];

/** `edit`: a project opened from its team's private link. */
export default function SubmitForm({ formUrl, edit }: { formUrl: string; edit?: { token: string; project: EditableProject } }) {
  const t = useT();
  // An empty dir="auto" field starts on the left, which looks broken on the Arabic page.
  const auto = t.ar ? undefined : "auto";
  const p = edit?.project;
  const [state, action, pending] = useActionState(submitProject, initial);
  const [credit, setCredit] = useState<string>(p?.credit ?? "full");
  const [cohort, setCohort] = useState(p ? (COHORTS.includes(p.cohort) ? p.cohort : "other") : COHORTS[0]);
  const [shot, setShot] = useState<{ url: string; kb: number } | null>(null);
  const [dataKind, setDataKind] = useState<DataKind>(p?.data?.kind ?? "public");
  const [link, setLink] = useState(p?.link ?? "");
  const [uploading, setUploading] = useState(0);
  const [title, setTitle] = useState(p?.title ?? "");
  const embed = detectEmbed(link);
  const found = linkProblem(link);
  const problem = found && t.any(found);
  const fileRef = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  // When the visitor first saw the form (bots submit instantly). Set on the client only.
  const startedAt = useRef(0);
  useEffect(() => {
    if (!startedAt.current) startedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (state.status !== "idle") topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state]);

  const f = state.status === "error" ? Object.fromEntries(Object.entries(state.fields ?? {}).map(([k, v]) => [k, t.any(v)])) : {};

  if (state.status === "ok") {
    return (
      <div ref={topRef} className="mt-10 scroll-mt-28 rounded-3xl border border-line bg-night-raised/40 p-8 md:p-12" role="status">
        <p className="font-serif text-3xl font-semibold tracking-tight">{state.edited ? t("Your changes are in.") : t("Thank you. Your project is in.")}</p>
        <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted">
          {state.live
            ? t("The page keeps the version you see now until I accept the new one.")
            : t("I'll review it and reply by email. Once it's approved, it gets its own page on the showcase that you can share.")}
        </p>
        {state.token && <EditLink token={state.token} title={title} />}
        <Link href="/showcase" className="mt-8 inline-block text-sm font-medium text-feather-soft hover:underline">
          {t("Back to the showcase")}
        </Link>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {state.status === "error" && (
        <div className="mt-10 rounded-2xl border border-alert/40 bg-alert/10 px-5 py-4 text-sm text-alert-soft" role="alert">
          {t.any(state.message)}
        </div>
      )}

      <form
        className="mt-10 grid gap-12"
        onSubmit={(e) => {
          // Submit by hand (not <form action>) so React doesn't clear the answers when the server asks for a fix.
          e.preventDefault();
          const formEl = e.currentTarget;
          void (async () => {
            const fd = new FormData(formEl);
            fd.set("started", String(startedAt.current));
            if (edit) fd.set("token", edit.token);
            const file = fileRef.current?.files?.[0];
            if (file && file.size > 0 && file.type !== "image/webp") {
              try {
                fd.set("screenshot", await toWebp(file));
              } catch {
                /* send the original */
              }
            }
            startTransition(() => action(fd));
          })();
        }}
      >
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <section className="grid gap-7" aria-labelledby="s-project">
          <h2 id="s-project" className="font-serif text-2xl font-semibold tracking-tight">
            {t("The project")}
          </h2>
          <Field label={t("Project title")} htmlFor="title" error={f.title}>
            <input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={100} dir={auto} className={field} aria-invalid={!!f.title} />
          </Field>
          <Choices name="domain" legend={t("Domain")} options={DOMAINS.map((d) => ({ value: d, label: t.any(d) }))} error={f.domain} defaultValue={p?.domain} />
          <Choices name="tool" legend={t("Tool")} options={TOOLS.map((t) => ({ value: t, label: t }))} error={f.tool} defaultValue={p?.tool ?? "Power BI"} />
          <Field label={t("Who is it for? (optional)")} hint={t("The company or client in your project, real or imagined.")} htmlFor="company" error={f.company}>
            <input id="company" name="company" defaultValue={p?.company} maxLength={80} dir={auto} className={field} aria-invalid={!!f.company} />
          </Field>
          <Field
            label={t("Summary")}
            hint={t("Two or three sentences: the client's question, and the answer your analysis gave.")}
            htmlFor="summary"
            error={f.summary}
          >
            <textarea id="summary" name="summary" defaultValue={p?.summary} required minLength={40} maxLength={700} rows={4} dir={auto} className={field} aria-invalid={!!f.summary} />
          </Field>
          <Field
            label={t("Key findings (optional)")}
            hint={t("Two to four short lines with numbers, one per line. For example: Returns cost 18% of revenue, mostly from 2 suppliers.")}
            htmlFor="findings"
            error={f.findings}
          >
            <textarea id="findings" name="findings" defaultValue={p?.findings.join("\n")} maxLength={900} rows={4} dir={auto} className={field} />
          </Field>
        </section>

        <section className="grid gap-7 border-t border-line pt-10" aria-labelledby="s-links">
          <h2 id="s-links" className="font-serif text-2xl font-semibold tracking-tight">
            {t("Data and dashboard")}
          </h2>
          <fieldset>
            <legend className="text-sm font-medium text-starlight">{t("Where is your data from?")}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {DATA_KINDS.map((k) => (
                <label key={k.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="dataKind"
                    value={k.value}
                    checked={dataKind === k.value}
                    onChange={() => setDataKind(k.value)}
                    className="peer sr-only"
                  />
                  <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors peer-checked:border-feather peer-checked:bg-feather/15 peer-checked:text-starlight peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-feather-soft hover:border-feather">
                    {t.any(k.label)}
                  </span>
                </label>
              ))}
            </div>
            {f.dataKind && <p className="mt-2 text-sm text-alert">{f.dataKind}</p>}
          </fieldset>
          {dataKind === "course" ? (
            <p className="rounded-2xl border border-line p-5 text-sm leading-relaxed text-muted">
              {t("The course files are private, and a published dashboard lets anyone read the rows behind it. So this project shows a screenshot, your findings and your names. To show it live, rebuild it on a public dataset.")}
            </p>
          ) : (
            <>
              <Field
                label={dataKind === "public" ? t("Dataset name") : t("How did you make or collect it?")}
                htmlFor="dataSource"
                error={f.dataSource}
              >
                <input id="dataSource" name="dataSource" defaultValue={p?.data?.source} required maxLength={120} dir={auto} className={field} aria-invalid={!!f.dataSource} />
              </Field>
              {dataKind === "public" && (
                <Field label={t("Link to the dataset")} hint={t("Kaggle, a government open data page, or wherever anyone can get it.")} htmlFor="dataUrl" error={f.dataUrl}>
                  <input id="dataUrl" name="dataUrl" defaultValue={p?.data?.url} type="url" dir="ltr" required placeholder="https://" className={field} aria-invalid={!!f.dataUrl} />
                </Field>
              )}
          <Field
            label={t("Your dashboard or project link")}
            hint={t('Power BI: File → Embed report → Publish to web, then paste the link or the embed code. This makes the report public to anyone. Tableau: your Tableau Public link. SQL or Python: GitHub or Kaggle. Excel: a Google Drive or OneDrive link set to "anyone with the link can view".')}
            htmlFor="link"
            error={problem ?? f.link}
          >
            <input
              id="link"
              name="link"
              type="text"
              dir="ltr"
              required
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              value={link}
              onChange={(e) => setLink(pastedLink(e.target.value))}
              className={field}
              aria-invalid={!!(problem ?? f.link)}
              aria-describedby={problem ?? f.link ? "link-error" : undefined}
            />
            {embed && (
              <div className="mt-4">
                <p className="mb-3 text-sm leading-relaxed text-dim">
                  {t("This is how it will look on the site. Load it and check that it opens before you send it.")}
                </p>
                <Embed key={embed.src} kind={embed.kind} src={embed.src} title={t("Your dashboard")} />
              </div>
            )}
          </Field>
            </>
          )}
          <Field label={dataKind === "course" ? t("Screenshot") : t("Screenshot (optional)")} hint={p?.hasImage ? t("Your current one stays unless you choose another. PNG, JPG or WebP.") : t("One clear picture of your best page. PNG, JPG or WebP.")} htmlFor="screenshot" error={f.screenshot}>
            <input
              ref={fileRef}
              id="screenshot"
              name="screenshot"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="mt-2 block w-full text-sm text-muted file:me-4 file:rounded-full file:border file:border-line file:bg-transparent file:px-4 file:py-2 file:text-sm file:text-starlight hover:file:border-feather"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setShot(file ? { url: URL.createObjectURL(file), kb: Math.round(file.size / 1024) } : null);
              }}
            />
            {shot && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot.url} alt={t("Your screenshot")} className="mt-4 max-h-56 rounded-xl border border-line object-contain" />
            )}
          </Field>
        </section>

        <section className="grid gap-7 border-t border-line pt-10" aria-labelledby="s-team">
          <h2 id="s-team" className="font-serif text-2xl font-semibold tracking-tight">
            {t("Your team")}
          </h2>
          <fieldset>
            <legend className="text-sm font-medium text-starlight">{t("How should we credit you on the site?")}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { value: "full", label: t("Full names") },
                { value: "first", label: t("First names only") },
                { value: "team", label: t("Team name only") },
              ].map((o) => (
                <label key={o.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="credit"
                    value={o.value}
                    checked={credit === o.value}
                    onChange={() => setCredit(o.value)}
                    className="peer sr-only"
                  />
                  <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors peer-checked:border-feather peer-checked:bg-feather/15 peer-checked:text-starlight peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-feather-soft hover:border-feather">
                    {o.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <h3 className="text-sm font-medium text-starlight">{t("Who is in the team?")}</h3>
            <p className="mt-1 mb-4 max-w-[62ch] text-sm leading-relaxed text-dim">
              {t("The names go under your dashboard, each with the CV and LinkedIn they choose to show. It also helps me recommend you when someone asks.")}
            </p>
            <MembersEditor
              start={p?.members?.map((m) => ({ name: m.name, role: m.role ?? "", linkedin: m.linkedin ?? "", email: m.email ?? "", cv: m.cv }))}
              error={f.members}
              fullNames={credit === "full"}
              onBusy={(busy) => setUploading((n) => n + (busy ? 1 : -1))}
            />
          </div>
          <Field label={credit === "team" ? t("Team name") : t("Team name (optional)")} htmlFor="teamName" error={f.teamName}>
            <input id="teamName" name="teamName" defaultValue={p?.teamName} maxLength={60} required={credit === "team"} dir={auto} className={field} />
          </Field>
          <fieldset>
            <legend className="text-sm font-medium text-starlight">{t("Which course are you from?")}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...COHORTS, "other"].map((v) => (
                <label key={v} className="cursor-pointer">
                  <input type="radio" name="cohort" value={v} checked={cohort === v} onChange={() => setCohort(v)} className="peer sr-only" />
                  <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors peer-checked:border-feather peer-checked:bg-feather/15 peer-checked:text-starlight peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-feather-soft hover:border-feather">
                    {v === "other" ? t("Other") : v === "Independent" ? t("Not from a course") : v}
                  </span>
                </label>
              ))}
            </div>
            {cohort === "other" && (
              <input name="cohortOther" defaultValue={p && !COHORTS.includes(p.cohort) ? p.cohort : undefined} required maxLength={60} placeholder={t("Course and year")} dir={auto} className={field} aria-label={t("Course and year")} />
            )}
            {f.cohort && <p className="mt-2 text-sm text-alert">{f.cohort}</p>}
          </fieldset>
          <Field label={t("Contact email")} hint={t("So I can reply. Never shown on the site.")} htmlFor="email" error={f.email}>
            <input id="email" name="email" defaultValue={p?.email} type="email" dir="ltr" required autoComplete="email" maxLength={120} className={field} aria-invalid={!!f.email} />
          </Field>
        </section>

        <section className="grid gap-5 border-t border-line pt-10" aria-labelledby="s-consent">
          <h2 id="s-consent" className="font-serif text-2xl font-semibold tracking-tight">
            {t("Permission")}
          </h2>
          {[
            {
              name: "consentPublish",
              text: t("Every team member agrees to publish this project, with our names, links and CVs as chosen above, on this site. We can ask for it to be taken down at any time."),
            },
            {
              name: "consentData",
              text: t("Nothing we publish here has private company data, personal details or the course files in it."),
            },
          ].map((c) => (
            <div key={c.name}>
              <label className="flex cursor-pointer gap-3 rounded-2xl border border-line p-4 text-sm leading-relaxed text-muted transition-colors hover:border-feather has-[:checked]:border-feather has-[:checked]:text-starlight">
                <input type="checkbox" name={c.name} required className="mt-1 h-4 w-4 shrink-0 accent-[var(--feather)]" />
                {c.text}
              </label>
              {f[c.name] && <p className="mt-2 text-sm text-alert">{f[c.name]}</p>}
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-10">
          <button
            type="submit"
            disabled={pending || uploading > 0}
            className="rounded-full bg-feather-deep px-7 py-3.5 text-sm font-semibold text-on-accent transition-colors hover:bg-feather disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? t("Sending…") : uploading > 0 ? t("Uploading a CV…") : edit ? t("Send the changes") : t("Submit for review")}
          </button>
          <p className="text-sm text-dim">
            {t("Trouble with this form?")}{" "}
            <a href={formUrl} target="_blank" rel="noreferrer" className="text-muted underline-offset-4 hover:text-starlight hover:underline">
              {t("Use the Google Form")}
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
