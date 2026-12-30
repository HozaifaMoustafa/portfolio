import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import FileCleaner from "@/components/lab/FileCleaner";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clean my file",
  description: "Free cleaner for messy Excel and CSV files. Get real dates and numbers, one spelling for each value and no repeated rows, then download the clean file. It stays on your device.",
  alternates: { canonical: "/lab/clean-file", languages: { en: "/lab/clean-file", ar: "/ar/lab/clean-file" } },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Clean my file",
  url: `${SITE.url}/lab/clean-file`,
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
            <LangSwitch to="/ar/lab/clean-file" />
          </div>
          <h1 className="mt-6 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">Messy file in, clean file out.</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">Open the Excel or CSV file you were given. You get back one that Power BI, Excel and pandas read correctly, with a list of every change.</p>
          <FileCleaner />
          <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">It only changes what is certain, and asks or tells you about the rest. Built a dashboard on the clean file? <Link href="/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">Put it on the student showcase</Link>.</p>
        </div>
      </main>
    </>
  );
}
