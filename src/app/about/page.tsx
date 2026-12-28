import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";
import { ABOUT_INTRO, ALSO, EXPERIENCE, type Logo, type Role } from "@/content/about";
import CertificateCard from "@/components/CertificateCard";
import { CERTIFICATES } from "@/content/certificates";
import MarkStory from "@/components/about/MarkStory";

/*
 * About: who Hozaifa is, the experience timeline and the resume downloads.
 * Every line comes from Hozaifa's resumes and LinkedIn (checked 2026-12-19). One photo (IEEE orientation day), sent by Hozaifa for that role; the other people on stage are cropped out.
 * Ventures (co-founder of Arcay and Paradox Academy) are listed but kept small: Hozaifa wants them present, not the focus.
 * The managerial resume isn't offered here (Hozaifa: skip it for now).
 */

export const metadata: Metadata = {
  title: "About",
  description:
    "Hozaifa Moustafa: full-stack data scientist and data analysis instructor, raised in KSA and based in Alexandria. Experience, teaching and resumes.",
  alternates: { canonical: "/about" },
};

const RESUMES = [
  { href: SITE.resumes.technical, title: "Technical resume", for: "Data science, data engineering and AI roles" },
  { href: SITE.resumes.teaching, title: "Teaching resume", for: "Instructor and training roles" },
];

/**
 * A logo next to its role; decorative, since the name is right beside it. Every logo gets the same visual area, so a wide
 * wordmark and a round seal carry equal weight. `.role-logo` (globals.css) blends the white background into the page.
 */
function RoleLogo({ logo }: { logo: Logo }) {
  const width = Math.min(96, Math.sqrt((logo.tile ? 4096 : 3200) * (logo.width / logo.height)));
  return (
    <span
      className={`flex h-[72px] w-28 items-center justify-center rounded-xl ${logo.tile ? "" : "role-logo"}`}
      style={logo.tile ? { background: logo.tile } : undefined}
    >
      <Image
        src={logo.src}
        alt=""
        width={logo.width}
        height={logo.height}
        unoptimized
        className={logo.tile ? undefined : "mix-blend-multiply"}
        style={{ width: Math.round(width), height: "auto" }}
      />
    </span>
  );
}

function Timeline({ items }: { items: Role[] }) {
  return (
    <ol className="border-t border-line">
      {items.map((r) => (
        <li key={r.where + r.when} className="grid gap-x-8 gap-y-1 border-b border-line py-6 md:grid-cols-[180px_1fr]">
          <p className="text-sm text-dim md:pt-1">{r.when}</p>
          <div>
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="font-serif text-xl font-semibold tracking-tight">{r.where}</p>
                <p className="mt-0.5 text-sm text-muted">{r.role}</p>
              </div>
              {r.logos && (
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  {r.logos.map((l) => (
                    <RoleLogo key={l.src} logo={l} />
                  ))}
                </div>
              )}
            </div>
            {r.note && <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">{r.note}</p>}
            {r.photo && (
              <figure className="mt-5" style={{ maxWidth: Math.min(440, r.photo.width) }}>
                <Image src={r.photo.src} alt={r.photo.alt} width={r.photo.width} height={r.photo.height} sizes="(min-width: 640px) 440px, 90vw" className="h-auto w-full rounded-xl border border-line" />
                <figcaption className="mt-2 text-sm leading-relaxed text-dim">{r.photo.caption}</figcaption>
              </figure>
            )}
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
          <h1 className="max-w-4xl text-balance font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Raised in KSA, based in Alexandria, working with data the whole way through.
          </h1>

          <div className="mt-8 grid max-w-[68ch] gap-5 text-lg leading-relaxed text-muted">
            {ABOUT_INTRO.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>

          <section aria-labelledby="mark-title" className="mt-24">
            <h2 id="mark-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
              Why the H is made of stars
            </h2>
            <div className="mt-6">
              <MarkStory />
            </div>
          </section>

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

          <section id="certificates" aria-labelledby="certificates-title" className="mt-20 scroll-mt-28">
            <h2 id="certificates-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
              Certificates
            </h2>
            <ul className="mt-6 border-t border-line">
              {CERTIFICATES.map((c) => (
                <li key={c.id} className="border-b border-line py-8">
                  <CertificateCard cert={c} caseLink />
                </li>
              ))}
            </ul>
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
