"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EMAIL } from "@/components/Nav";
import { PROJECTS, type Project } from "@/content/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * Production work: the lead project as a wide card, then the rest in a two-column grid. If that leaves one card
 * alone on the last row, it goes wide too. Cards link to each public repo until /work/[slug] case-study pages
 * exist; private work has no link. Live star counts come from page.tsx.
 * Until real projects exist in src/content/projects.ts, a designed empty state
 * shows instead: three unlit stars waiting to be joined.
 */

export default function Work({ stars = {} }: { stars?: Record<string, number> }) {
  const root = useRef<HTMLElement>(null);
  const featured = PROJECTS;
  const rest = featured.filter((p) => !p.featured).length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rise]", {
          opacity: 0,
          y: 28,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      id="work"
      ref={root}
      aria-labelledby="work-title"
      className="bg-night px-[max(5vw,16px)] py-[clamp(96px,12vw,160px)]"
    >
      <div className="mx-auto max-w-6xl">
        <p data-rise className="text-sm font-medium text-dim">
          Production work
        </p>
        <h2
          data-rise
          id="work-title"
          className="mt-3 max-w-3xl font-serif text-[clamp(34px,4.4vw,56px)] font-semibold leading-[1.05] tracking-tight"
        >
          Work that people use to decide things.
        </h2>

        {featured.length > 0 ? (
          <ul className="mt-14 grid gap-6 md:grid-cols-2">
            {featured.map((p, i) => {
              const wide = p.featured || (rest % 2 === 1 && i === featured.length - 1);
              return (
                <li key={p.slug} data-rise className={wide ? "md:col-span-2" : undefined}>
                  <ProjectCard project={p} wide={wide} stars={p.repo ? stars[p.repo] : undefined} />
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  );
}

function ProjectCard({ project, wide, stars }: { project: Project; wide?: boolean; stars?: number }) {
  const starCount = stars ?? project.stars ?? 0;
  const url = project.href ?? (project.repo ? `https://github.com/${project.repo}` : undefined);
  const className = `group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-night-raised transition-colors ${
    url ? "hover:border-feather" : ""
  } ${wide ? "lg:flex-row" : ""}`;
  const body = (
    <>
      {project.image && (
        <div
          className={`shrink-0 overflow-hidden border-b border-line ${
            wide ? "lg:flex lg:w-[55%] lg:items-center lg:border-b-0 lg:border-r lg:bg-[#0e1022]" : ""
          }`}
        >
          {/* Wide cards keep the whole 16:10 cover, centred, with its top and bottom edges faded into the band. */}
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
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-muted">
            {project.building && (
              <span className="relative flex size-2" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-feather opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-feather" />
              </span>
            )}
            {project.status}
          </span>
          {starCount > 0 && (
            <span className="font-mono text-xs text-feather-soft" aria-label={`${starCount} stars on GitHub`}>
              ★ {starCount}
            </span>
          )}
        </div>
        <h3 className="mt-4 font-serif text-2xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.summary}</p>
        {project.done && (
          <p className="mt-4 border-l-2 border-line pl-3 text-sm leading-relaxed text-muted">
            <span className="font-medium text-starlight">{project.building ? "Done so far: " : "Highlights: "}</span>
            {project.done}
          </p>
        )}
        <div className="flex-1" />
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
              {s}
            </li>
          ))}
          {project.planned?.map((s) => (
            <li
              key={s}
              title="Planned"
              className="rounded-full border border-dashed border-line px-3 py-1 font-mono text-xs text-dim"
            >
              {s}
              <span className="sr-only"> (planned)</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center justify-between gap-3 text-sm">
          {url ? (
            <span className="font-medium text-feather-soft">
              View on GitHub <span aria-hidden>↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          ) : (
            <span className="text-dim">Private code · happy to walk through it</span>
          )}
          {project.license && <span className="text-xs text-dim">{project.license} licence</span>}
        </div>
      </div>
    </>
  );
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <article className={className}>{body}</article>
  );
}

// Three unlit stars on a faint dotted line: the shape of what will go here.
function EmptyState() {
  return (
    <div
      data-rise
      className="mt-14 grid items-center gap-6 rounded-2xl md:gap-10 border border-line bg-night-raised p-8 md:grid-cols-[1fr_1.1fr] md:p-12"
    >
      <svg viewBox="0 0 360 160" className="mx-auto w-full max-w-[260px] md:mx-0 md:max-w-md" aria-hidden>
        <path
          d="M40,110 C100,110 120,50 180,50 C240,50 260,120 320,100"
          fill="none"
          stroke="var(--line)"
          strokeWidth={1.5}
          strokeDasharray="2 7"
        />
        {[
          [40, 110],
          [180, 50],
          [320, 100],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r={16} fill="none" stroke="var(--dust)" strokeDasharray="3 4" />
            <circle r={3.5} fill="var(--dust)" />
          </g>
        ))}
      </svg>
      <div>
        <h3 className="font-serif text-2xl font-semibold tracking-tight md:text-3xl">Case studies are on their way.</h3>
        <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-muted">
          Each one will follow a project from its raw source to the people using it. Until they&apos;re up, I&apos;m
          happy to walk you through the work directly.
        </p>
        <a
          href={`mailto:${EMAIL}`}
          className="mt-6 inline-flex rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-feather hover:text-feather-soft"
        >
          Ask me about it
        </a>
      </div>
    </div>
  );
}
