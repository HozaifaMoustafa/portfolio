"use client";

import { startTransition, useActionState, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/contact/actions";

/* The contact form. Only rendered when the database is set up; the email link always stays next to it. */

const field =
  "mt-2 w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather aria-invalid:border-alert/70";

export default function ContactForm({
  context = "",
  placeholder = "A project, a role, a class, or a question about my work.",
}: {
  /** Lines sent above the message (the answers from /start). */
  context?: string;
  placeholder?: string;
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const startedAt = useRef(0); // set on first focus; bots that post instantly are turned away
  const err = state.status === "error" ? state.fields ?? {} : {};

  if (state.status === "ok") {
    return (
      <p role="status" className="rounded-2xl border border-line bg-night-raised/50 p-6 text-base leading-relaxed text-starlight">
        Thanks, your message is in. I&apos;ll reply by email.
      </p>
    );
  }

  return (
    <form
      // Not `action`: React empties a form after its action, so one wrong field wiped the whole message.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("started", String(startedAt.current));
        if (context) fd.set("message", `${context}\n\n${fd.get("message") ?? ""}`);
        startTransition(() => action(fd));
      }}
      onFocus={() => {
        if (!startedAt.current) startedAt.current = Date.now();
      }}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
    >
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="block text-sm font-medium text-muted">
        Name
        <input name="name" autoComplete="name" required maxLength={80} aria-invalid={Boolean(err.name)} aria-describedby={err.name ? "cf-name-err" : undefined} className={field} />
        {err.name && <span id="cf-name-err" className="mt-1.5 block text-sm text-alert-soft">{err.name}</span>}
      </label>
      <label className="block text-sm font-medium text-muted">
        Email
        <input name="email" type="email" autoComplete="email" required maxLength={120} aria-invalid={Boolean(err.email)} aria-describedby={err.email ? "cf-email-err" : undefined} className={field} />
        {err.email && <span id="cf-email-err" className="mt-1.5 block text-sm text-alert-soft">{err.email}</span>}
      </label>
      <label className="block text-sm font-medium text-muted sm:col-span-2">
        Message
        <textarea
          name="message"
          required
          rows={5}
          maxLength={context ? 3400 : 4000}
          dir="auto"
          placeholder={placeholder}
          aria-invalid={Boolean(err.message)}
          aria-describedby={err.message ? "cf-message-err" : undefined}
          className={`${field} resize-y`}
        />
        {err.message && <span id="cf-message-err" className="mt-1.5 block text-sm text-alert-soft">{err.message}</span>}
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          disabled={pending}
          className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send message"}
        </button>
        {state.status === "error" && (
          <p role="alert" className="text-sm text-alert-soft">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
