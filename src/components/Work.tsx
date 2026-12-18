"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EMAIL } from "@/components/Nav";
import { PROJECTS, type Project } from "@/content/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * Production work: 2–3 featured projects as cards linking to /work/[slug].
 * Until real projects exist in src/content/projects.ts, a designed empty state
 * shows instead: three unlit stars waiting to be joined.
 */

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const featured = PROJECTS.slice(0, 3);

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
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <li key={p.slug} data-rise>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-night-raised transition-colors hover:border-feather"
    >
      {project.image && (
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
          <Image
            src={project.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-2xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
              {s}
            </li>
          ))}
        </ul>
        <span className="mt-6 text-sm font-medium text-feather-soft">
          Read the case study <span aria-hidden>→</span>
        </span>
      </div>
    </Link>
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
