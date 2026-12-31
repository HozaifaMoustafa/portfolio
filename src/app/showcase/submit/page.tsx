import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import SubmitForm from "@/components/showcase/SubmitForm";
import { LangSwitch } from "@/components/lang";
import { hasDb } from "@/lib/db";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Submit a project · Student showcase",
  description: "Send your data project for the student showcase. Open to any student. Every project is reviewed before it goes up.",
  alternates: { canonical: "/showcase/submit", languages: { en: "/showcase/submit", ar: "/ar/showcase/submit" } },
};

export default function SubmitPage() {
  const open = hasDb();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-4">
            <Link href="/showcase" className="text-sm text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Student showcase
            </Link>
            <LangSwitch to="/ar/showcase/submit" />
          </div>
          <h1 className="mt-6 text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold leading-[1.05] tracking-tight">
            Submit your project
          </h1>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
            Open to any student, from my courses or not. One submission per team. I review every project before it goes up. Approved projects get their own page with
            your dashboard, your names and your CVs. You also get a private link to change it later, without an account.
          </p>
          <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-muted">
            Before you send it,{" "}
            <Link href="/lab/dashboard-check" className="text-feather-soft underline underline-offset-[3px]">
              check your dashboard
            </Link>{" "}
            and see what to fix first.
          </p>

          {open ? (
            <SubmitForm formUrl={SITE.showcaseForm} />
          ) : (
            <div className="mt-10 rounded-3xl border border-line bg-night-raised/40 p-8">
              <p className="text-base leading-relaxed text-muted">
                The form on this page isn&apos;t open yet. Please use the{" "}
                <a href={SITE.showcaseForm} target="_blank" rel="noreferrer" className="font-medium text-feather-soft hover:underline">
                  submission form
                </a>{" "}
                for now.
              </p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
