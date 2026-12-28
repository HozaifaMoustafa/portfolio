import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import ResumeChecker from "@/components/lab/ResumeChecker";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resume bullet checker",
  description: "Free resume bullet checker that runs in your browser: weak openers, passive voice, missing numbers, long lines, and the keywords a job posting asks for.",
  alternates: { canonical: "/lab/resume-check" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Resume bullet checker",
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
          <Link href="/lab" className="text-sm text-muted transition-colors hover:text-starlight">
            <span aria-hidden>←</span> Lab
          </Link>
          <h1 className="mt-8 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">Does each bullet earn its line?</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">Paste your resume bullets and see which ones hide what you did, miss a number, or run too long. Add a job posting to see which of its skills you already show.</p>
          <ResumeChecker />
          <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">The rules come from the guide in my <a href="https://github.com/HozaifaMoustafa/hozaifamoustafa-resume-latex" className="text-feather-soft underline underline-offset-[3px]">open-source resume template</a>. The template goes further: a coding agent interviews you, then writes the resume with you.</p>
        </div>
      </main>
    </>
  );
}
