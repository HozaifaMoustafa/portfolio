import Link from "next/link";
import { PROJECTS, projectLink } from "@/content/projects";

/* The same three doors on a project's dashboard and on its case study. Colours come from the text around it. */
export default function ProjectTabs({ slug, current }: { slug: string; current: "dashboard" | "story" }) {
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p?.live) return null;
  const code = projectLink(p);
  const tab = "inline-flex min-h-11 items-center border-b-2 text-sm font-medium transition-opacity";
  const tabs = [
    { key: "dashboard", label: "Dashboard", href: p.live.url },
    { key: "story", label: "How it was built", href: `/work/${p.slug}` },
  ];
  return (
    <nav aria-label="This project" className="flex flex-wrap items-center gap-x-7 gap-y-1">
      {tabs.map((t) =>
        t.key === current ? (
          <Link key={t.key} href={t.href} aria-current="page" className={`${tab} border-current`}>
            {t.label}
          </Link>
        ) : (
          <Link key={t.key} href={t.href} className={`${tab} border-transparent opacity-85 hover:border-current hover:opacity-100`}>
            {t.label}
          </Link>
        ),
      )}
      {code && (
        <a href={code.url} target="_blank" rel="noopener noreferrer" className={`${tab} border-transparent opacity-85 hover:border-current hover:opacity-100`}>
          Code&nbsp;<span aria-hidden>↗</span>
          <span className="sr-only"> on {code.label} (opens in a new tab)</span>
        </a>
      )}
    </nav>
  );
}
