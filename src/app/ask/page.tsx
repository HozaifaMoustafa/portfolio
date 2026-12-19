import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import AskChat from "@/components/ask/AskChat";
import { askEnabled } from "@/lib/ask/config";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ask my work",
  description: "Ask a question about Hozaifa Moustafa's projects, experience and teaching. An AI model answers from this site's pages.",
  alternates: { canonical: "/ask" },
};

export default function AskPage() {
  if (!askEnabled()) notFound();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="min-h-[80vh] bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-dim">Ask my work</p>
          <h1 className="mt-3 font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Ask about a project, a skill, or my teaching.
          </h1>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-muted">
            An AI model (Claude) answers from this site&apos;s pages only, and links to the page it used. It can get things
            wrong, so check the link. For anything else,{" "}
            <a href={`mailto:${SITE.email}`} className="text-feather-soft hover:underline">
              email me
            </a>
            .
          </p>
          <Suspense fallback={null}>
            <AskChat />
          </Suspense>
          <p className="mt-16 border-t border-line pt-6 text-xs leading-relaxed text-dim">
            Questions and answers are saved, without your IP address, so I can see what people ask and fix gaps in the
            site. Limit: 15 questions an hour. <Link href="/work" className="text-muted hover:text-starlight">See all work</Link>
          </p>
        </div>
      </main>
    </>
  );
}
