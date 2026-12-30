"use client";

import { useState } from "react";

/* The team's private link. The secret sits after the #, so it never reaches server logs, analytics or the dashboard's own site. */
export default function EditLink({ token, title }: { token: string; title?: string }) {
  const [done, setDone] = useState(false);
  const url = `${window.location.origin}/showcase/edit#${token}`;
  const share = `https://wa.me/?text=${encodeURIComponent(`${title ? `${title}: ` : ""}our private link to change the project and our CVs. Keep it inside the team.\n${url}`)}`;
  return (
    <div className="mt-8 rounded-2xl border border-line bg-night-deep/60 p-5 sm:p-6">
      <h3 className="font-serif text-xl font-semibold tracking-tight">Save your team&apos;s private link</h3>
      <p className="mt-2 max-w-[58ch] text-base leading-relaxed text-muted">
        It opens this project again, any time, to change it or swap a CV. No account needed. Anyone who has it can edit, so keep it inside the team.
      </p>
      <p className="mt-2 text-base text-muted" dir="rtl" lang="ar">
        احفظوا هذا الرابط الخاص بفريقكم: منه تعدّلون المشروع والسير الذاتية في أي وقت دون حساب.
      </p>
      <input readOnly value={url} aria-label="Your team's private link" onFocus={(e) => e.target.select()} className="mt-4 w-full rounded-xl border border-line bg-night px-4 py-3 font-mono text-sm text-starlight" />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void navigator.clipboard.writeText(url).then(() => setDone(true), () => {})}
          className="min-h-11 rounded-full bg-feather-deep px-6 text-sm font-medium text-on-accent transition-colors hover:bg-feather"
        >
          <span aria-live="polite">{done ? "Copied" : "Copy the link"}</span>
        </button>
        <a href={share} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line px-6 text-sm font-medium transition-colors hover:border-feather">
          Send it to the team on WhatsApp
        </a>
      </div>
    </div>
  );
}
