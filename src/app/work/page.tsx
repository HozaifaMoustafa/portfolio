import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import WorkIndex from "@/components/WorkIndex";
import { PROJECTS } from "@/content/projects";
import { getRepoStars } from "@/lib/github";
import { getProjectFacts } from "@/lib/portfolio-files";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies and other projects in data engineering, analysis, data science and AI, each following one process from raw data to a product.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [stars, facts] = await Promise.all([getRepoStars(PROJECTS.flatMap((p) => (p.repo ? [p.repo] : []))), getProjectFacts()]);
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Everything, sorted by what it shows.
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">
            Case studies go through the whole process, from raw data to something people use. The rest is client
            work, tools and experiments.
          </p>
          <WorkIndex stars={stars} facts={facts} />
          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm">
            <Link href="/" className="text-muted transition-colors hover:text-starlight">
              <span aria-hidden>←</span> Home
            </Link>
            <a href={`mailto:${SITE.email}`} className="font-medium text-feather-soft hover:underline">
              Ask me about any of these
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
