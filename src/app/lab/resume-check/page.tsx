import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import ResumeChecker from "@/components/lab/ResumeChecker";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "CV checker",
  description: "Free CV checker. Open your PDF or Word CV and see what to fix first, what hiring software can read, and which skills of a job posting you show. Your CV stays on your device.",
  alternates: { canonical: "/lab/resume-check", languages: { en: "/lab/resume-check", ar: "/ar/lab/resume-check" } },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CV checker",
  url: `${SITE.url}/lab/resume-check`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (runs in the browser)",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Person", name: SITE.name, url: SITE.url },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between gap-4">
            <Link href="/lab" className="text-sm text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Lab
            </Link>
            <LangSwitch to="/ar/lab/resume-check" />
          </div>
          <h1 className="mt-6 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">What should you fix in your CV first?</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">Open your CV and get the three fixes that matter most, then everything else. Add a job posting to see which of its skills you already show.</p>
          <ResumeChecker />
          <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">The rules come from the guide in my <a href="https://github.com/HozaifaMoustafa/hozaifamoustafa-resume-latex" className="text-feather-soft underline underline-offset-[3px]">open-source resume template</a>. The template goes further: a coding agent interviews you, then writes the resume with you. Student with a data project? <Link href="/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">Put it on the showcase</Link>, with your CV under it.</p>
        </div>
      </main>
    </>
  );
}
