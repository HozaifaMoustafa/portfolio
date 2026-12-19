import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import QualityChecker from "@/components/lab/QualityChecker";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "CSV data-quality checker",
  description:
    "Free CSV checker that runs in your browser: finds blanks hiding as NA, mixed date formats, numbers stored as text, duplicates and stray spaces, with fixes for Excel, Power Query and pandas.",
  alternates: { canonical: "/lab/data-quality" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CSV data-quality checker",
  url: `${SITE.url}/lab/data-quality`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any (runs in the browser)",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Person", name: SITE.name, url: SITE.url },
};

const CHECKS = [
  "Blanks hiding as NA, null or -",
  "Dates in more than one format, or ones that could be read two ways",
  "Numbers stored as text (1,250.00, 15%, EGP)",
  "Exact duplicate rows",
  "Spaces and casing that split one value into many",
  "Columns with mixed types, extreme values or a single value",
];

export default function DataQualityPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-5xl">
          <Link href="/lab" className="text-sm text-muted transition-colors hover:text-starlight">
            <span aria-hidden>←</span> Lab
          </Link>
          <h1 className="mt-8 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">
            Is this CSV ready for analysis?
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">
            Most wrong numbers in a dashboard start in the file. Drop yours in to get a score and a short list of what to fix
            first, with the steps in Excel, Power Query and pandas.
          </p>
          <ul className="mt-6 grid max-w-3xl gap-x-8 gap-y-2 text-sm text-muted sm:grid-cols-2">
            {CHECKS.map((c) => (
              <li key={c} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-feather" aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          <QualityChecker />
        </div>
      </main>
    </>
  );
}
