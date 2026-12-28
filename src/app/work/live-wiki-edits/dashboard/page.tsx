import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import ProjectTabs from "@/components/ProjectTabs";
import LiveEdits from "@/components/wiki/LiveEdits";
import WithW from "@/components/wiki/WithW";

/* The live Wikipedia dashboard. The feed comes to the visitor's browser; the project's Kafka pipeline isn't running behind it, and the page says so. */

const description = "Wikipedia's edits as they happen: every dot is one real change to an article, by a person or a bot, in its own language.";

export const metadata: Metadata = {
  title: "Live Wikipedia dashboard",
  description,
  alternates: { canonical: "/work/live-wiki-edits/dashboard" },
  openGraph: { title: "Live Wikipedia dashboard", description },
};

// From the live run of 90 seconds in the repo's README.
const CRASH = [
  { v: "1,860", k: "edits sent, and 1,860 rows stored" },
  { v: "10 s", k: "until Kafka gave the dead consumer's work to the other one" },
  { v: "0.9 s", k: "for half of the edits to reach the table" },
];

export default function WikiDashboardPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="wiki bg-night pt-20 text-starlight outline-none">
        <header className="border-b border-line bg-night-deep px-[max(5vw,16px)] pt-6 pb-10">
          <div className="mx-auto max-w-6xl">
            <ProjectTabs slug="live-wiki-edits" current="dashboard" />
            <h1 className="mt-8 max-w-4xl text-balance font-serif text-[clamp(36px,5vw,64px)] font-semibold leading-[1.04] tracking-tight">
              <WithW text="Wikipedia: who is editing it right now?" />
            </h1>
            <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">People and bots, in every language, at this second.</p>
          </div>
        </header>
        <div className="mx-auto max-w-[calc(72rem+2*max(5vw,16px))] px-[max(5vw,16px)] pt-12 pb-[clamp(72px,9vw,120px)]">
          <LiveEdits />
          <section aria-labelledby="crash" className="mt-[clamp(64px,8vw,104px)] border-t border-line pt-10">
            <h2 id="crash" className="max-w-3xl text-balance font-serif text-[clamp(28px,3.4vw,42px)] font-semibold leading-[1.1] tracking-tight">
              I crashed the pipeline, and no edit was lost
            </h2>
            <p className="mt-4 max-w-[66ch] leading-relaxed text-muted">
              The project sends this same feed through Kafka into Postgres. In a run of 90 seconds I killed one of its two consumers.
            </p>
            <dl className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-3">
              {CRASH.map((x) => (
                <div key={x.k} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 max-w-[28ch] leading-snug text-muted">{x.k}</dt>
                  <dd className="text-[clamp(30px,3.6vw,44px)] font-semibold leading-none tracking-tight">{x.v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/work/live-wiki-edits" className="mt-8 inline-flex min-h-11 items-center font-medium text-feather-soft underline underline-offset-4">
              See how it was built
            </Link>
          </section>
          <section aria-labelledby="about-feed" className="mt-14 border-t border-line pt-8">
            <h2 id="about-feed" className="text-lg font-semibold">
              About this page
            </h2>
            <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">
              Your browser reads{" "}
              <a href="https://stream.wikimedia.org/" target="_blank" rel="noopener noreferrer" className="text-feather-soft underline underline-offset-4">
                Wikimedia&apos;s public feed
              </a>{" "}
              directly, not through my pipeline, which runs on one computer. Nothing is saved, and user names and page titles aren&apos;t shown. This is an
              independent project: the Wikimedia Foundation didn&apos;t make or review it, and Wikipedia and its W are the foundation&apos;s trademarks.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
