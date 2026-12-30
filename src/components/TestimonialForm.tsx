"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { sendReview, type ReviewState } from "@/app/testimonial/actions";
import { useT } from "@/components/lang";
import { RELATIONS } from "@/content/reviews";

/* The form behind the link Hozaifa sends to people he worked with (/recommend). */

const field =
  "mt-2 w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather aria-invalid:border-alert/70";
const MAX = 700;

export default function TestimonialForm() {
  const t = useT();
  const [state, action, pending] = useActionState<ReviewState, FormData>(sendReview, { status: "idle" });
  const [length, setLength] = useState(0);
  const started = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const err: Record<string, string> = state.status === "error" ? (state.fields ?? {}) : {};

  useEffect(() => {
    if (state.status === "ok") done.current?.focus();
    if (state.status === "error" && state.fields) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.status === "ok") {
    return (
      <div className="mt-12 rounded-2xl border border-line bg-night-raised/50 p-8">
        <h2 ref={done} tabIndex={-1} className="font-serif text-2xl font-semibold tracking-tight outline-none!">
          {t("Thank you. I have it.")}
        </h2>
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">{t("I read every one before it goes on the site. To change it or take it down later, just tell me.")}</p>
      </div>
    );
  }

  const props = (name: string, hint?: boolean) => ({
    name,
    id: `t-${name}`,
    "aria-invalid": Boolean(err[name]),
    "aria-describedby": [hint && `t-${name}-hint`, err[name] && `t-${name}-err`].filter(Boolean).join(" ") || undefined,
  });
  const wrap = (name: string, label: string, input: ReactNode, hint?: string, wide?: boolean) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`t-${name}`} className="block text-base font-medium">
        {label}
      </label>
      {hint && (
        <p id={`t-${name}-hint`} className="mt-1 text-base leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {input}
      {err[name] && (
        <p id={`t-${name}-err`} className="mt-1.5 text-base text-alert">
          {t.any(err[name])}
        </p>
      )}
    </div>
  );

  return (
    <form
      ref={form}
      // Not `action`: React empties a form after its action, so one wrong field would wipe their words.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("started", String(started.current));
        fd.set("lang", t.ar ? "ar" : "en");
        startTransition(() => action(fd));
      }}
      onFocus={() => {
        started.current ||= Date.now();
      }}
      noValidate
      className="mt-12 grid gap-x-6 gap-y-7 sm:grid-cols-2"
    >
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="absolute start-0 top-0 size-px overflow-hidden opacity-0">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {wrap(
        "quote",
        t("Your words"),
        <>
          <textarea {...props("quote", true)} required rows={6} maxLength={MAX} dir="auto" onChange={(e) => setLength(e.target.value.length)} className={`${field} resize-y`} />
          <p className="mt-1 text-sm text-dim">{t("{0} of {1} characters", length, MAX)}</p>
        </>,
        t("Two or three sentences are enough. What did we do together, and what was I like to work with?"),
        true,
      )}
      {wrap("name", t("Your name"), <input {...props("name")} required maxLength={80} dir="auto" autoComplete="name" className={field} />)}
      {wrap("role", t("Your job"), <input {...props("role")} required maxLength={80} dir="auto" autoComplete="organization-title" placeholder={t("Data analyst")} className={field} />)}
      {wrap("org", t("Company or university (optional)"), <input {...props("org")} maxLength={80} dir="auto" autoComplete="organization" className={field} />)}
      {wrap(
        "relation",
        t("You are my…"),
        <select {...props("relation")} required defaultValue="" className={field}>
          <option value="" disabled>
            {t("Choose one")}
          </option>
          {RELATIONS.map((r) => (
            <option key={r} value={r}>
              {t(r)}
            </option>
          ))}
        </select>,
      )}
      {wrap("context", t("Where we met (optional)"), <input {...props("context")} maxLength={80} dir="auto" placeholder={t("A project, a team or a company")} className={field} />)}
      {wrap("linkedin", t("Your LinkedIn (optional)"), <input {...props("linkedin")} maxLength={200} dir="ltr" inputMode="url" autoComplete="url" placeholder="linkedin.com/in/…" className={field} />)}
      {wrap("email", t("Your email"), <input {...props("email", true)} type="email" required maxLength={120} dir="ltr" autoComplete="email" className={field} />, t("Only so I can reach you about this. It never shows on the site."), true)}
      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-base leading-relaxed">
          <input {...props("consent")} type="checkbox" required className="mt-1 size-5 shrink-0 accent-feather-deep" />
          {t("Hozaifa can publish these words on his website, with my name, job, company and LinkedIn as I wrote them here.")}
        </label>
        {err.consent && (
          <p id="t-consent-err" className="mt-1.5 text-base text-alert">
            {t.any(err.consent)}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <button disabled={pending} className="min-h-12 rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60">
          {pending ? t("Sending…") : t("Send it to Hozaifa")}
        </button>
        {state.status === "error" && (
          <p role="alert" className="text-base text-alert">
            {t.any(state.message)}
          </p>
        )}
      </div>
    </form>
  );
}
