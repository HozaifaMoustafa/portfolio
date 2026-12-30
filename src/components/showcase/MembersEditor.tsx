"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/lang";
import { MAX_CV } from "@/content/showcase";

/*
 * The team, one card a person. A CV uploads as soon as it is chosen (POST /showcase/cv), so the form itself stays small.
 * The whole list travels as JSON in the hidden field "members".
 */

export type MemberDraft = { name: string; role: string; linkedin: string; email: string; cv?: { id: string; name: string; shared?: boolean } };
type Row = MemberDraft & { key: number; busy?: boolean; problem?: string };

const field =
  "mt-2 w-full rounded-xl border border-line bg-night-deep/70 px-4 py-3 text-base text-starlight placeholder:text-dim/80 transition-colors focus:border-feather focus:outline-none";
const EMPTY: MemberDraft = { name: "", role: "", linkedin: "", email: "" };

export default function MembersEditor({ start, error, fullNames, onBusy }: { start?: MemberDraft[]; error?: string; /** The team is credited with full names, so CVs may be public. */ fullNames: boolean; onBusy: (busy: boolean) => void }) {
  const t = useT();
  const auto = t.ar ? undefined : "auto";
  const next = useRef(start?.length || 1);
  const [rows, setRows] = useState<Row[]>(() => (start?.length ? start : [EMPTY]).map((m, i) => ({ ...m, key: i })));
  const edit = (key: number, change: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));

  const upload = async (key: number, file: File) => {
    if (file.size > MAX_CV) return edit(key, { problem: t("This file is over 2 MB. Save a smaller PDF and try again.") });
    edit(key, { busy: true, problem: undefined });
    onBusy(true);
    try {
      const body = new FormData();
      body.set("cv", file);
      const res = await fetch("/showcase/cv", { method: "POST", body });
      const got = (await res.json()) as { id?: string; name?: string; message?: string };
      if (got.id && got.name) edit(key, { busy: false, cv: { id: got.id, name: got.name } });
      else edit(key, { busy: false, problem: t.any(got.message ?? "The upload failed. Please try again.") });
    } catch {
      edit(key, { busy: false, problem: t("The upload failed. Check your connection and try again.") });
    }
    onBusy(false);
  };

  return (
    <div>
      <input type="hidden" name="members" value={JSON.stringify(rows.map(({ name, role, linkedin, email, cv }) => ({ name, role, linkedin, email, cv: cv && { ...cv, shared: fullNames ? cv.shared : false } })))} />
      <ul className="grid gap-5">
        {rows.map((r, i) => (
          <li key={r.key} className="rounded-2xl border border-line p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-serif text-xl font-semibold tracking-tight">{r.name.trim() || t("Member {0}", i + 1)}</h3>
              {rows.length > 1 && (
                <button type="button" onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))} className="min-h-11 text-sm text-muted underline-offset-4 hover:text-starlight hover:underline">
                  {t("Remove")}<span className="sr-only"> {r.name || t("Member {0}", i + 1)}</span>
                </button>
              )}
            </div>
            <div className="mt-3 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium">
                {t("Full name")}
                <input value={r.name} onChange={(e) => edit(r.key, { name: e.target.value })} required minLength={2} maxLength={80} dir={auto} autoComplete="off" className={field} />
              </label>
              <label className="text-sm font-medium">
                {t("What they did")} <span className="font-normal text-dim">{t("(optional)")}</span>
                <input value={r.role} onChange={(e) => edit(r.key, { role: e.target.value })} maxLength={120} dir={auto} placeholder={t("Data model and DAX")} className={field} />
              </label>
              <label className="text-sm font-medium">
                LinkedIn <span className="font-normal text-dim">{t("(optional)")}</span>
                <input value={r.linkedin} onChange={(e) => edit(r.key, { linkedin: e.target.value })} maxLength={200} inputMode="url" dir="ltr" autoComplete="off" placeholder="linkedin.com/in/your-name" className={field} />
              </label>
              <label className="text-sm font-medium">
                {t("Email")} <span className="font-normal text-dim">{t("(optional, only Hozaifa sees it)")}</span>
                <input value={r.email} onChange={(e) => edit(r.key, { email: e.target.value })} type="email" dir="ltr" maxLength={120} autoComplete="off" className={field} />
              </label>
            </div>

            <div className="mt-5">
              <p className="text-sm font-medium">
                {t("CV")} <span className="font-normal text-dim">{t("(optional, PDF, up to 2 MB)")}</span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {t("Not sure it is ready?")}{" "}
                <a href={t.ar ? "/ar/lab/resume-check" : "/lab/resume-check"} target="_blank" className="text-feather-soft underline underline-offset-[3px]">
                  {t("Check it first")}<span className="sr-only"> {t("(opens a new tab)")}</span>
                </a>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line px-5 text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-feather-soft hover:border-feather">
                  {r.busy ? t("Uploading…") : r.cv ? t("Replace it") : t("Choose the PDF")}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={r.busy}
                    className="sr-only"
                    aria-label={t("CV of {0}", r.name || t("Member {0}", i + 1))}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void upload(r.key, file);
                    }}
                  />
                </label>
                {r.cv && (
                  <span className="flex min-w-0 flex-wrap items-center gap-x-4 text-sm text-muted" role="status">
                    <span className="break-all" dir="auto">{r.cv.name}</span>
                    <button type="button" onClick={() => edit(r.key, { cv: undefined })} className="min-h-11 underline-offset-4 hover:text-starlight hover:underline">
                      {t("Remove")}<span className="sr-only"> {t("CV")}</span>
                    </button>
                  </span>
                )}
              </div>
              {r.problem && (
                <p className="mt-2 text-sm text-alert" role="alert">
                  {r.problem}
                </p>
              )}
              {r.cv && fullNames && (
                <fieldset className="mt-4">
                  <legend className="text-sm font-medium">{t("Who can open this CV?")}</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      { shared: true, label: t("Anyone, on the project page") },
                      { shared: false, label: t("Only Hozaifa") },
                    ].map((o) => (
                      <label key={o.label} className="cursor-pointer">
                        <input type="radio" name={`cv-${r.key}`} required checked={r.cv!.shared === o.shared} onChange={() => edit(r.key, { cv: { ...r.cv!, shared: o.shared } })} className="peer sr-only" />
                        <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-muted transition-colors peer-checked:border-feather peer-checked:bg-feather/15 peer-checked:text-starlight peer-focus-visible:outline-2 peer-focus-visible:outline-feather-soft hover:border-feather">
                          {o.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {r.cv.shared && <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-dim">{t("Take your home address and phone number out of it first. Anyone will be able to read them.")}</p>}
                </fieldset>
              )}
              {r.cv && !fullNames && <p className="mt-2 text-sm text-dim">{t("Only Hozaifa can open it, because your names are not shown in full.")}</p>}
            </div>
          </li>
        ))}
      </ul>
      {error && (
        <p className="mt-3 text-sm text-alert" role="alert">
          {error}
        </p>
      )}
      {rows.length < 8 && (
        <button type="button" onClick={() => setRows((all) => [...all, { ...EMPTY, key: next.current++ }])} className="mt-5 min-h-11 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-feather">
          {t("Add a teammate")}
        </button>
      )}
    </div>
  );
}
