import type { Metadata } from "next";
import Image from "next/image";
import Nav from "@/components/Nav";
import ProjectTabs from "@/components/ProjectTabs";
import PlayMonths from "@/components/stc/PlayMonths";
import CertificateCard from "@/components/CertificateCard";
import Dashboard, { type DashboardData } from "@/components/stc/Dashboard";
import { CERTIFICATES } from "@/content/certificates";
import raw from "@/content/stc-dashboard.json";

/*
 * The STC TV dashboard. stc-dashboard.json is a copy of results/dashboard.json in the STC repo
 * (src/stc_tv/dashboard.py): aggregates only, no title under 100 viewers, no viewer-level data.
 */

const description = "An interactive dashboard of 14 months of STC TV viewing: filter by type, month and genre, and see what to watch next.";

export const metadata: Metadata = {
  title: "STC TV dashboard",
  description,
  alternates: { canonical: "/work/stc-tv/dashboard" },
  openGraph: { title: "STC TV dashboard", description },
};

const data = raw as unknown as DashboardData;
const certificate = CERTIFICATES.find((c) => c.id === "stc-misk")!;

export default function StcDashboardPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="stc bg-night pt-20 text-starlight outline-none">
        {/* The band is STC purple in both themes, and starts under the nav so the nav stays readable; the squares are the two from the logo's t. */}
        <header className="relative overflow-hidden bg-[#4f008c] px-[max(5vw,16px)] pt-10 pb-14 text-[#ffffff]">
          <div aria-hidden className="absolute -right-6 bottom-0 hidden lg:block">
            <div className="size-24 bg-[#ff375e]" />
            <div className="size-24 -translate-x-24 bg-[#ffffff]/15" />
          </div>
          <div className="relative mx-auto max-w-6xl">
            <ProjectTabs slug="stc-tv" current="dashboard" />
            <Image src="/work/stc-logo-white.svg" alt="stc" width={1000} height={500} unoptimized className="mt-8 h-12 w-auto" />
            <h1 className="mt-7 max-w-3xl text-balance font-sans text-[clamp(34px,4.6vw,58px)] font-bold leading-[1.05] tracking-tight">
              What did STC TV viewers watch?
            </h1>
            <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-[#e6d5f5]">
              Fourteen months of viewing, March 2017 to April 2018. Change the filters and every chart follows.
            </p>
            <p className="mt-3 text-sm text-[#e6d5f5]">An independent project by Hozaifa Moustafa, not an STC product.</p>
          </div>
        </header>
        <div className="mx-auto max-w-[calc(72rem+2*max(5vw,16px))] px-[max(5vw,16px)] pt-8 pb-[clamp(72px,9vw,120px)]">
          <PlayMonths data={{ months: data.months, titles: data.titles }} />
          <div className="mt-[clamp(56px,7vw,88px)]">
            <h2 className="mb-6 font-sans text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1] tracking-tight">Explore the fourteen months</h2>
            <Dashboard data={data} />
          </div>

          <section aria-labelledby="about-data" className="mt-16 border-t border-line pt-10">
            <h2 id="about-data" className="font-sans text-2xl font-semibold tracking-tight">
              About this data
            </h2>
            <div className="mt-4 grid max-w-[68ch] gap-4 text-base leading-relaxed text-muted">
              <p>
                The numbers come from {data.sessionsTotal.toLocaleString("en-US")} cleaned sessions in a sample STC shared for the
                programme. About 16% of the original rows aren&apos;t in it, so shares are reliable and totals run low.
              </p>
              <p>
                The data is confidential, so this page holds totals only. Titles with fewer than {data.minViewers} viewers are left
                out, and so is any month where fewer than {data.minCell} people watched a title.
              </p>
              <p>I built this dashboard on my own from that work, in STC&apos;s colours. STC didn&apos;t make or review it.</p>
            </div>
          </section>

          <section aria-labelledby="certificate" className="mt-14 border-t border-line pt-10">
            <h2 id="certificate" className="font-sans text-2xl font-semibold tracking-tight">
              The certificate
            </h2>
            <div className="mt-6">
              <CertificateCard cert={certificate} />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
