import type { Metadata } from "next";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/hero/Hero";
import Pipeline from "@/components/Pipeline";
import Work from "@/components/Work";
import Teaching from "@/components/Teaching";
import Reviews from "@/components/Reviews";
import Contact from "@/components/Contact";
import LabTeaser from "@/components/home/LabTeaser";
import LatestNotes from "@/components/home/LatestNotes";
import HalcyonDoor from "@/components/home/HalcyonDoor";
import { getShowcase } from "@/lib/showcase-db";
import { getPublishedNotes } from "@/lib/notes-db";
import { hasDb } from "@/lib/db";
import { askEnabled } from "@/lib/ask/config";
import StartTeaser from "@/components/home/StartTeaser";
import AskTeaser from "@/components/home/AskTeaser";
import { SITE } from "@/lib/site";
import { PROJECTS } from "@/content/projects";
import { getContributions, getRepoStars } from "@/lib/github";
import { getProjectFacts } from "@/lib/portfolio-files";
import { getRanks } from "@/lib/gitranks";
import GitRanks from "@/components/GitRanks";

// Every copy of the site (Vercel's extra addresses, previews) points search engines to the live address.
export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", de: "/de" } } };

// Tells search engines who this site is about.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  url: SITE.url,
  description: SITE.description,
  homeLocation: { "@type": "Place", name: "Alexandria, Egypt" },
  sameAs: [SITE.github, SITE.linkedin],
};

export default async function Home() {
  const [stars, showcase, notes, contributions, ranks, facts] = await Promise.all([
    getRepoStars(PROJECTS.flatMap((p) => (p.repo ? [p.repo] : []))),
    getShowcase(),
    getPublishedNotes(),
    getContributions(),
    getRanks(),
    getProjectFacts(),
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <SmoothScroll />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Pipeline />
        <Work stars={stars} facts={facts} />
        <StartTeaser />
        {askEnabled() && <AskTeaser />}
        <LabTeaser />
        <Teaching showcase={showcase} submitHref={hasDb() ? "/showcase/submit" : SITE.showcaseForm} />
        <Reviews />
        <LatestNotes notes={notes} />
        <HalcyonDoor />
        <Contact formEnabled={hasDb()} contributions={contributions}>{ranks && <GitRanks ranks={ranks} />}</Contact>
      </main>
    </>
  );
}
