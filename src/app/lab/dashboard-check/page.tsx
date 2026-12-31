import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import DashboardChecker from "@/components/lab/DashboardChecker";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Dashboard checker",
  description: "Free check for a Power BI, Tableau or Excel dashboard before you hand it in. Open the .pbix or answer 15 questions, and see what to fix first. It stays on your device.",
  alternates: { canonical: "/lab/dashboard-check", languages: { en: "/lab/dashboard-check", ar: "/ar/lab/dashboard-check" } },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Dashboard checker",
  url: `${SITE.url}/lab/dashboard-check`,
  applicationCategory: "EducationalApplication",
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
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <Link href="/lab" className="text-sm text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Lab
            </Link>
            <LangSwitch to="/ar/lab/dashboard-check" />
          </div>
          <h1 className="mt-6 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">What should you fix before you hand in your dashboard?</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">Fifteen questions a client or a teacher will have in mind. Answer them, or let your Power BI file answer some, and get the fixes that matter most.</p>
          <DashboardChecker />
          <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">It can&apos;t tell you whether your analysis is right: only you and your data can. Is the file behind it messy? <Link href="/lab/clean-file" className="text-feather-soft underline underline-offset-[3px]">Clean it first</Link>. Is the dashboard ready? <Link href="/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">Put it on the student showcase</Link>.</p>
        </div>
      </main>
    </>
  );
}
