import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";

/*
 * About: who Hozaifa is, the experience timeline and the resume downloads.
 * Every line comes from Hozaifa's resumes and LinkedIn (checked 2026-12-19). No photo until Hozaifa sends one.
 * Ventures (co-founder of Arcay, Paradox Academy, NOVA Solutions) are listed but kept small: Hozaifa wants them present, not the focus.
 * The managerial resume isn't offered here (Hozaifa: skip it for now).
 */

export const metadata: Metadata = {
  title: "About",
  description:
    "Hozaifa Moustafa: full-stack data scientist and data analysis instructor, raised in KSA and based in Alexandria. Experience, teaching and resumes.",
  alternates: { canonical: "/about" },
};

type Role = { where: string; role: string; when: string; note?: string; href?: string };

const EXPERIENCE: Role[] = [
  {
    where: "Arcay",
    role: "Operation & automation engineer",
    when: "Jun 2026 – now",
    note: "Built the AI-agent booking system and ran operations for Arcay Studio, an AI agent for architectural engineering. Remote, KSA.",
  },
  {
    where: "EraaSoft",
    role: "Data analysis instructor",
    when: "Sep 2026 – now",
    note: "Excel, Power BI, SQL and Python for a class of 25, taught in Arabic and English.",
  },
  {
    where: "Arabian Academy",
    role: "Data analysis instructor",
    when: "Sep 2025 – Oct 2026",
    note: "400+ graduates, up to building automated daily, weekly and monthly data pipelines.",
  },
  {
    where: "Zewail City Computing Society",
    role: "Applied machine learning researcher, part-time",
    when: "Dec 2024 – Jul 2025",
  },
  {
    where: "STC TV",
    role: "Data analytics intern",
    when: "Aug 2024",
    note: "Viewing behaviour, watch-time forecasting and a hybrid recommender.",
    href: "/work/stc-tv",
  },
  {
    where: "Pharos University",
    role: "Volunteer programming instructor",
    when: "Summers 2023 – 2025",
    note: "Programming fundamentals, data structures and OOP, across three cohorts.",
  },
];

const ALSO: Role[] = [
  {
    where: "Arcay, Paradox Academy and NOVA Solutions",
    role: "Co-founder",
    when: "Now",
    note: "I put my time and network into early-stage startups and help them grow.",
  },
  {
    where: "IEEE PUA Student Branch",
    role: "Chairman",
    when: "May 2024 – Dec 2025",
    note: "Grew the branch from 0 to 170+ members with 50+ core members, and ran 5 large events with 300+ attendees.",
  },
  { where: "Pharos Foresight Magazine", role: "Founder", when: "Jan – Jun 2024" },
  { where: "Digital Egypt Pioneers Initiative (DEPI)", role: "Data analytics specialist, Google track", when: "Apr – Oct 2024" },
  {
    where: "Pharos University",
    role: "B.Sc. Computer Science & AI, data science major",
    when: "2022 – 2026",
  },
];

const RESUMES = [
  { href: SITE.resumes.technical, title: "Technical resume", for: "Data science, data engineering and AI roles" },
  { href: SITE.resumes.teaching, title: "Teaching resume", for: "Instructor and training roles" },
];

function Timeline({ items }: { items: Role[] }) {
  return (
    <ol className="border-t border-line">
      {items.map((r) => (
        <li key={r.where + r.when} className="grid gap-x-8 gap-y-1 border-b border-line py-6 md:grid-cols-[180px_1fr]">
          <p className="text-sm text-dim md:pt-1">{r.when}</p>
          <div>
            <p className="font-serif text-xl font-semibold tracking-tight">{r.where}</p>
            <p className="mt-0.5 text-sm text-muted">{r.role}</p>
            {r.note && <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">{r.note}</p>}
            {r.href && (
              <Link href={r.href} className="mt-3 inline-block text-sm font-medium text-feather-soft hover:underline">
                Read the case study <span aria-hidden>→</span>
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function AboutPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium text-dim">About</p>
          <h1 className="mt-3 max-w-4xl text-balance font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Raised in KSA, based in Alexandria, working with data the whole way through.
          </h1>

          <div className="mt-8 grid max-w-[68ch] gap-5 text-lg leading-relaxed text-muted">
            <p>
              I&apos;m Hozaifa, a full-stack data scientist. Full-stack means I don&apos;t stop at a notebook: I collect the
              data, build the pipeline, model it, and ship something people use. Right now that&apos;s AI-agent products at
              Arcay.
            </p>
            <p>
              I also teach. More than 400 graduates have learned data analysis with me, and I teach the same process I use
              at work, in Arabic and English.
            </p>
          </div>

          <section aria-labelledby="experience-title" className="mt-20">
            <h2 id="experience-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
              Experience
            </h2>
            <div className="mt-6">
              <Timeline items={EXPERIENCE} />
            </div>
          </section>

          <section aria-labelledby="also-title" className="mt-20">
            <h2 id="also-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
              Ventures, leadership and education
            </h2>
            <div className="mt-6">
              <Timeline items={ALSO} />
            </div>
          </section>

          <section id="resume" aria-labelledby="resume-title" className="mt-20 scroll-mt-28">
            <h2 id="resume-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
              Resume
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
              One page each, written for different readers. Both are PDFs.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {RESUMES.map((r) => (
                <li key={r.href}>
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full flex-col rounded-2xl border border-line bg-night-raised p-6 transition-colors hover:border-feather"
                  >
                    <span className="font-serif text-xl font-semibold tracking-tight">{r.title}</span>
                    <span className="mt-1 text-sm text-muted">{r.for}</span>
                    <span className="mt-6 text-sm font-medium text-feather-soft group-hover:underline">
                      Open PDF <span aria-hidden>↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm">
            <Link href="/" className="text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Home
            </Link>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href={SITE.linkedin} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-starlight">
                LinkedIn <span aria-hidden>↗</span>
              </a>
              <a href={`mailto:${SITE.email}`} className="font-medium text-feather-soft hover:underline">
                {SITE.email}
              </a>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
