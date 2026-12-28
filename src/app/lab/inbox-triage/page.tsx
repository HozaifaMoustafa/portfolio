import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import InboxTriage from "@/components/lab/InboxTriage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Inbox triage",
  description: "Free inbox triage that runs in your browser: write down what wants your time, pick out the deadlines, and keep at most five commitments.",
  alternates: { canonical: "/lab/inbox-triage" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Inbox triage",
  url: `${SITE.url}/lab/inbox-triage`,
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
          <h1 className="mt-8 max-w-3xl font-serif text-[clamp(36px,4.8vw,60px)] font-semibold leading-[1.05] tracking-tight">Empty your head, then pick five.</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">Write down everything that wants your time. Then decide on each one: do it, not now, or drop it on purpose. You can hold five commitments at once, and a sixth means pausing one.</p>
          <InboxTriage />
          <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">This is the front door of <a href="https://github.com/HozaifaMoustafa/personal-os" className="text-feather-soft underline underline-offset-[3px]">personal-os</a>, my planning system for students and new graduates. The full version runs inside Claude Code and adds a deadline radar, a weekly review, study plans and Arabic.</p>
        </div>
      </main>
    </>
  );
}
