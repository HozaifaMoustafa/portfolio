import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import Timeline from "@/components/about/Timeline";
import Gallery from "@/components/gallery/Gallery";
import { LangSwitch } from "@/components/lang";
import { EDUCATION_DE, EXPERIENCE_DE, GALLERY_DE } from "@/content/de";
import { SITE } from "@/lib/site";

/* One page in German for companies: who Hozaifa is, the six projects, experience and contact. The rest of the site is in English. */

export const metadata: Metadata = {
  title: "Full-Stack Data Scientist",
  description: "Hozaifa Moustafa baut Datenpipelines und Machine-Learning-Modelle und macht daraus Produkte, die Menschen nutzen. Projekte, Erfahrung und Kontakt auf Deutsch.",
  alternates: { canonical: "/de", languages: { en: "/", de: "/de" } },
  openGraph: { type: "website", locale: "de_DE", siteName: SITE.name },
};

const h2 = "font-serif text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.08] tracking-tight";

export default function GermanPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} lang="de" className="bg-night outline-none">
        <section className="px-[max(5vw,16px)] pt-36 pb-[clamp(72px,9vw,120px)]">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.5fr_1fr]">
            <div>
              <h1 className="text-balance font-serif text-[clamp(40px,5.6vw,76px)] font-semibold leading-[1.03] tracking-tight">Daten, von der Pipeline bis zum Produkt.</h1>
              <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">
                Ich bin Hozaifa Moustafa, Full-Stack Data Scientist aus Alexandria. Ich höre nicht beim Notebook auf: Ich sammle die Daten, baue die Pipeline, entwickle das Modell und liefere etwas, das Menschen nutzen.
              </p>
              <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted">Ich arbeite auf Englisch und Arabisch. Diese Seite ist eine Übersetzung.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#projekte" className="inline-flex min-h-12 items-center rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather">
                  Projekte ansehen
                </a>
                <a href={SITE.resumes.technical} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full border border-line px-7 text-base font-medium transition-colors hover:border-feather">
                  Lebenslauf (PDF, Englisch)
                </a>
                <LangSwitch to="/" />
              </div>
            </div>
            <div className="hidden justify-self-center md:block">
              <Image src="/brand/mark-night-transparent.svg" alt="" width={340} height={340} unoptimized className="night-only" />
              <Image src="/brand/mark-light-transparent.svg" alt="" width={340} height={340} unoptimized className="light-only" />
            </div>
          </div>
        </section>

        <section id="projekte" aria-labelledby="projekte-title" className="scroll-mt-24">
          <div className="px-[max(5vw,16px)] pb-[clamp(40px,5vw,64px)]">
            <div className="mx-auto max-w-6xl">
              <h2 id="projekte-title" className={h2}>
                Sechs Fragen, mit Daten beantwortet.
              </h2>
              <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted">Die Leiste oben zeigt bei jedem Projekt, welchen Teil des Weges es abdeckt: vom Data Engineering bis zur KI.</p>
            </div>
          </div>
          <Gallery words={GALLERY_DE} />
        </section>

        <div className="relative bg-night px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
          <div className="mx-auto max-w-6xl">
            <section aria-labelledby="erfahrung-title">
              <h2 id="erfahrung-title" className={h2}>
                Erfahrung
              </h2>
              <div className="mt-8">
                <Timeline items={EXPERIENCE_DE} more="Fallstudie lesen (Englisch)" />
              </div>
            </section>
            <section aria-labelledby="studium-title" className="mt-20">
              <h2 id="studium-title" className={h2}>
                Studium
              </h2>
              <div className="mt-8">
                <Timeline items={EDUCATION_DE} />
              </div>
            </section>
            <section id="kontakt" aria-labelledby="kontakt-title" className="mt-24 scroll-mt-28">
              <h2 id="kontakt-title" className={h2}>
                Schreiben Sie mir.
              </h2>
              <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted">Am besten auf Englisch, per E-Mail oder über LinkedIn.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={`mailto:${SITE.email}`} className="inline-flex min-h-12 items-center rounded-full bg-feather-deep px-7 text-base font-medium text-on-accent transition-colors hover:bg-feather">
                  E-Mail schreiben
                </a>
                <a href={SITE.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full border border-line px-7 text-base font-medium transition-colors hover:border-feather">
                  LinkedIn
                </a>
                <Link href="/work" className="inline-flex min-h-12 items-center px-3 text-base font-medium text-feather-soft hover:underline">
                  Alle Projekte (Englisch)
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
