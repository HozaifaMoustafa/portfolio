"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OpeningLink from "@/components/OpeningLink";
import ThemeLogo from "@/components/ThemeLogo";
import Gallery from "@/components/gallery/Gallery";
import { GALLERY } from "@/components/gallery/items";
import { SELECTED, SIDE, projectHome, projectKind, projectLink, withFacts, type Project, type ProjectFacts } from "@/content/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The home page's work: a gallery where each project fills the screen in its own colours (src/components/gallery),
 * then a shelf with one line for every other project. Everything, with filters, lives at /work.
 */

const SHELF = [...SELECTED, ...SIDE].filter((p) => !GALLERY.some((g) => g.slug === p.slug));

export default function Work({ stars = {}, facts }: { stars?: Record<string, number>; facts?: Record<string, ProjectFacts> }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-rise-group]", root.current).forEach((group) => {
          gsap.from(group.querySelectorAll("[data-rise]"), {
            opacity: 0,
            y: 28,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: { trigger: group, start: "top 75%" },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="bg-night">
      <div data-rise-group className="px-[max(5vw,16px)] pt-[clamp(96px,12vw,160px)] pb-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-6xl">
          <h2
            data-rise
            id="work-title"
            className="max-w-3xl text-balance font-serif text-[clamp(34px,4.4vw,56px)] font-semibold leading-[1.05] tracking-tight"
          >
            Six questions, answered with data.
          </h2>
          <p data-rise className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted">
            Data engineering, analysis, data science and AI: I work on the whole path, and each project shows a part of it.
          </p>
        </div>
      </div>

      <Gallery />

      <div className="relative bg-night px-[max(5vw,16px)] py-[clamp(72px,9vw,120px)]">
        <div data-rise-group className="mx-auto max-w-6xl">
          <div data-rise className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-dim">More projects</p>
              <h3 className="mt-3 font-serif text-[clamp(26px,3vw,36px)] font-semibold leading-tight tracking-tight">
                Client work, tools and experiments.
              </h3>
            </div>
            <Link
              href="/work"
              className="rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-feather hover:text-feather-soft"
            >
              All work, by discipline <span aria-hidden>→</span>
            </Link>
          </div>
          <ul className="mt-8 border-t border-line">
            {SHELF.map((p) => (
              <li key={p.slug} data-rise>
                <SideRow project={withFacts(p, facts)} stars={p.repo ? stars[p.repo] : undefined} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function StatusLine({ project }: { project: Project }) {
  return (
    <span className="inline-flex items-center gap-2 font-medium text-muted">
      {project.building && (
        <span className="relative flex size-2" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-feather opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-feather" />
        </span>
      )}
      <span>
        <span className="font-semibold text-starlight">{projectKind(project)}</span> · {project.status}
      </span>
    </span>
  );
}

export function SelectedCard({ project, wide, stars }: { project: Project; wide?: boolean; stars?: number }) {
  const starCount = stars ?? project.stars ?? 0;
  const link = projectLink(project);
  // The title's link covers the whole card; the code link sits above it, so each has its own place to go.
  return (
    <div
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-night-raised transition-colors hover:border-feather ${
        wide ? "lg:flex-row" : ""
      }`}
    >
      {project.image && (
        <div
          className={`shrink-0 overflow-hidden border-b border-line ${
            wide ? "lg:flex lg:w-[55%] lg:items-center lg:border-b-0 lg:border-r lg:bg-[#0c0e20]" : ""
          }`}
        >
          {/* A wide card keeps the whole 16:10 cover, centred, with its top and bottom edges faded into the band. */}
          <div
            className={`relative aspect-[16/10] w-full ${
              wide ? "lg:[mask-image:linear-gradient(transparent,black_10%,black_90%,transparent)]" : ""
            }`}
          >
            <Image
              src={project.image}
              alt=""
              fill
              sizes={wide ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-center justify-between gap-3 text-sm">
          <StatusLine project={project} />
          {starCount > 0 && (
            <span className="font-mono text-xs text-feather-soft" aria-label={`${starCount} stars on GitHub`}>
              ★ {starCount}
            </span>
          )}
        </div>
        {project.mark && <ThemeLogo logo={project.mark} className="mt-5 h-10 w-auto max-w-28 self-start object-contain" />}
        <h3 className="mt-4 font-serif text-2xl font-semibold tracking-tight">
          <OpeningLink slug={project.slug} href={projectHome(project)} className="after:absolute after:inset-0 after:rounded-2xl">
            {project.title}
          </OpeningLink>
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.oneLiner}</p>
        {project.headline && (
          <p className="mt-6 flex items-baseline gap-3">
            <span className="font-serif text-4xl font-semibold tracking-tight text-feather-soft">
              {project.headline.value}
            </span>
            <span className="text-sm text-muted">{project.headline.label}</span>
          </p>
        )}
        <div className="flex-1" />
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.slice(0, 5).map((s) => (
            <li key={s} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between gap-4 text-sm font-medium text-feather-soft">
          <span aria-hidden>
            {project.live ? project.live.label : "Read the case study"} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </span>
          {link && <CodeLink link={link} title={project.title} />}
        </div>
      </div>
    </div>
  );
}

function CodeLink({ link, title }: { link: { url: string; label: string }; title: string }) {
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex min-h-11 items-center px-2 text-muted transition-colors hover:text-starlight">
      Code <span aria-hidden className="ml-1">↗</span>
      <span className="sr-only">
        {" "}
        for {title} on {link.label} (opens in a new tab)
      </span>
    </a>
  );
}

export function SideRow({ project, stars }: { project: Project; stars?: number }) {
  const link = projectLink(project);
  const starCount = stars ?? project.stars ?? 0;
  const inner = (
    <>
      <div className="flex items-center gap-4 md:w-[38%] md:shrink-0">
        <span className="flex w-14 shrink-0">
          {project.mark && <ThemeLogo logo={project.mark} className="h-auto max-h-12 w-auto max-w-full" />}
        </span>
        <div>
        <p className="font-serif text-xl font-semibold tracking-tight">
          {project.caseStudy ? (
            <OpeningLink slug={project.slug} href={projectHome(project)} className="no-underline! after:absolute after:inset-0">
              {project.title}
            </OpeningLink>
          ) : (
            project.title
          )}
        </p>
        <p className="mt-1 text-sm">
          <StatusLine project={project} />
        </p>
        </div>
      </div>
      <p className="text-[15px] leading-relaxed text-muted md:flex-1">{project.oneLiner}</p>
      <div className="flex shrink-0 items-center gap-4 text-sm md:w-52 md:justify-end">
        {starCount > 0 && (
          <span className="font-mono text-xs text-feather-soft" aria-label={`${starCount} stars on GitHub`}>
            ★ {starCount}
          </span>
        )}
        {project.caseStudy ? (
          <>
            {link && <CodeLink link={link} title={project.title} />}
            <span aria-hidden className="font-medium text-feather-soft">
              {project.live ? "Dashboard" : "Read more"} →
            </span>
          </>
        ) : link ? (
          <span className="font-medium text-feather-soft">
            {link.label} <span aria-hidden>↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
        ) : (
          <span className="text-dim">No public link</span>
        )}
      </div>
    </>
  );
  const className = "flex flex-col gap-3 border-b border-line py-6 md:flex-row md:items-center md:gap-8";
  if (project.caseStudy) return <div className={`group relative ${className} hover:bg-night-raised/40`}>{inner}</div>;
  return link ? (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={`group ${className} hover:bg-night-raised/40`}>
      {inner}
    </a>
  ) : (
    <div className={className}>{inner}</div>
  );
}
