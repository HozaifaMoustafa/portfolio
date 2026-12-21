"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/subscribe/actions";

/* "Get new notes by email". Only rendered when the database is set up. */

export default function SubscribeBox({ className = "" }: { className?: string }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle" });
  return (
    <section aria-labelledby="subscribe-title" className={`rounded-2xl border border-line bg-night-raised/40 p-6 ${className}`}>
      <h2 id="subscribe-title" className="font-serif text-xl font-semibold tracking-tight">
        Get new notes by email
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">One email per note, nothing else. Unsubscribe with one click.</p>
      {state.status === "ok" ? (
        <p role="status" className="mt-4 text-sm text-starlight">
          {state.message}
        </p>
      ) : (
        <form action={action} className="mt-4 flex flex-wrap gap-3">
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <label className="min-w-0 flex-1 basis-56">
            <span className="sr-only">Email</span>
            <input
              name="email"
              type="email"
              required
              maxLength={120}
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={state.status === "error"}
              aria-describedby={state.status === "error" ? "subscribe-err" : undefined}
              className="w-full rounded-full border border-line bg-night-deep px-4 py-2.5 text-base text-starlight outline-none placeholder:text-dim focus:border-feather"
            />
          </label>
          <button
            disabled={pending}
            className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather disabled:opacity-60"
          >
            {pending ? "Adding…" : "Subscribe"}
          </button>
          {state.status === "error" && (
            <p id="subscribe-err" role="alert" className="basis-full text-sm text-alert-soft">
              {state.message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
