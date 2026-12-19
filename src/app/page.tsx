import type { Metadata } from "next";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/hero/Hero";
import Intro from "@/components/Intro";
import Pipeline from "@/components/Pipeline";
import Work from "@/components/Work";
import Teaching from "@/components/Teaching";
import Reviews from "@/components/Reviews";
import Contact from "@/components/Contact";
import { SITE } from "@/lib/site";
import { PROJECTS } from "@/content/projects";
import { getRepoStars } from "@/lib/github";

// Every copy of the site (Vercel's extra addresses, previews) points search engines to the live address.
export const metadata: Metadata = { alternates: { canonical: "/" } };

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
  const stars = await getRepoStars(PROJECTS.flatMap((p) => (p.repo ? [p.repo] : [])));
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
        <Intro />
        <Pipeline />
        <Work stars={stars} />
        <Teaching />
        <Reviews />
        <Contact />
      </main>
    </>
  );
}
