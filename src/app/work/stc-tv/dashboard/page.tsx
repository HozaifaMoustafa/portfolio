import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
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
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-32 pb-[clamp(72px,9vw,120px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <Link href="/work/stc-tv" className="text-sm text-muted transition-colors hover:text-starlight">
            <span aria-hidden>←</span> The case study
          </Link>
          <div className="mt-8 flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
            <div>
              <h1 className="max-w-3xl text-balance font-serif text-[clamp(34px,4.6vw,58px)] font-semibold leading-[1.05] tracking-tight">
                What did STC TV viewers watch?
              </h1>
              <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
                Fourteen months of viewing, March 2017 to April 2018. Change the filters and every chart follows.
              </p>
            </div>
            {/* The logo keeps its own colours, so it sits on white in both themes. */}
            <div className="rounded-xl border border-line bg-[#ffffff] px-6 py-4">
              <Image src="/work/stc-logo.png" alt="stc" width={400} height={200} sizes="96px" className="h-12 w-auto" />
            </div>
          </div>

          <div className="mt-10">
            <Dashboard data={data} />
          </div>

          <section aria-labelledby="about-data" className="mt-16 border-t border-line pt-10">
            <h2 id="about-data" className="font-serif text-2xl font-semibold tracking-tight">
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
              <p>I built this dashboard on my own from that work. It isn&apos;t an STC product.</p>
            </div>
          </section>

          <section aria-labelledby="certificate" className="mt-14 border-t border-line pt-10">
            <h2 id="certificate" className="font-serif text-2xl font-semibold tracking-tight">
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
