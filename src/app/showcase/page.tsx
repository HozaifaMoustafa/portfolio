import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import ShowcaseIndex from "@/components/showcase/ShowcaseIndex";
import { SITE } from "@/lib/site";
import { getShowcase } from "@/lib/showcase-db";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Student showcase",
  description:
    "Capstone projects from Hozaifa Moustafa's data analysis diploma: Excel, Power BI, SQL and Python, each set in one of six business domains.",
  alternates: { canonical: "/showcase" },
};

// Fallback for students who can't use the Google Form (SITE.showcaseForm, built by scripts/showcase-form.gs).
const SUBMIT_BODY = `Project title:
Team members (names exactly as you want them shown, or a team name):
Domain and company (e.g. Retail, Oasis Fashion & Footwear):
Tool (Excel, Power BI, SQL or Python):
Link (Power BI "Publish to web", Tableau Public, GitHub or Kaggle):
Two or three sentences: the business question and what you found:
A screenshot (attach it):

We agree that this project, our names and the screenshot can be published on hozaifamoustafa.vercel.app: yes / no
`;

const STEPS = [
  "Finish your capstone.",
  "Publish it: Power BI \"Publish to web\", Tableau Public, or a GitHub or Kaggle link for SQL and Python.",
  "Fill in the submission form: the link, a screenshot, your names and your team's OK to publish.",
  "I review it. Approved projects get their own page you can share on LinkedIn.",
];

export default async function ShowcasePage() {
  const entries = await getShowcase();
  const submitHref = hasDb() ? "/showcase/submit" : SITE.showcaseForm;
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent("Showcase submission")}&body=${encodeURIComponent(SUBMIT_BODY)}`;
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-dim">Student showcase</p>
          <h1 className="mt-3 max-w-4xl text-balance font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Projects by my students, from messy data to a clear answer.
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">
            Capstones from the data analysis diploma: Excel, Power BI, SQL and Python, each set in one of six business
            domains. The companies and datasets are fictional, built for the course. The analysis is the students&apos; own.
          </p>

          <ShowcaseIndex entries={entries} />

          <section aria-labelledby="submit-title" className="mt-20 grid gap-10 border-t border-line pt-12 md:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 id="submit-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold leading-tight tracking-tight">
                For students: get your project here
              </h2>
              <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-muted">
                Open to teams from my courses for now. Later it will open to strong data projects from across the region.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                {submitHref.startsWith("/") ? (
                  <Link
                    href={submitHref}
                    className="inline-block rounded-full bg-feather-deep px-6 py-3 text-sm font-medium text-starlight transition-colors hover:bg-feather"
                  >
                    Submit your project
                  </Link>
                ) : (
                  <a
                    href={submitHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block rounded-full bg-feather-deep px-6 py-3 text-sm font-medium text-starlight transition-colors hover:bg-feather"
                  >
                    Submit your project <span aria-hidden>↗</span>
                    <span className="sr-only"> (Google Form, opens in a new tab)</span>
                  </a>
                )}
                <a href={mailto} className="text-sm text-muted underline-offset-4 transition-colors hover:text-starlight hover:underline">
                  or send it by email
                </a>
              </div>
            </div>
            <ol className="grid gap-4">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-4 rounded-2xl border border-line p-5">
                  <span className="font-mono text-sm text-feather-soft">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-base leading-relaxed text-muted">{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm">
            <Link href="/#teaching" className="text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Teaching
            </Link>
            <a href={`mailto:${SITE.email}`} className="font-medium text-feather-soft hover:underline">
              {SITE.email}
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
