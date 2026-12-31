import CommandPalette, { type PaletteItem } from "@/components/CommandPalette";
import { PROJECTS, withFacts } from "@/content/projects";
import { getProjectFacts } from "@/lib/portfolio-files";
import { askEnabled } from "@/lib/ask/config";

/* Builds the palette's page list on the server, so the client gets titles and links only. */

const PAGES: PaletteItem[] = [
  { title: "Home", href: "/", hint: "Start here" },
  { title: "Work", href: "/work", hint: "Every project, filtered by discipline" },
  { title: "Start a project", href: "/start", hint: "Tell me your field, see the closest work" },
  { title: "Data analysis roadmap", href: "/roadmaps/data-analysis", hint: "Answer a few questions and get your own plan" },
  { title: "Roadmaps", href: "/roadmaps", hint: "Data analysis, data science, data engineering" },
  { title: "Notes", href: "/notes", hint: "Articles on data work" },
  { title: "Lab: CV checker", href: "/lab/resume-check", hint: "What to fix in your resume first" },
  { title: "Lab: dashboard checker", href: "/lab/dashboard-check", hint: "What to fix before you hand it in" },
  { title: "Lab: clean my file", href: "/lab/clean-file", hint: "A messy Excel or CSV in, a clean one out" },
  { title: "Lab: inbox triage", href: "/lab/inbox-triage", hint: "Do, park or drop what is on your mind" },
  { title: "Lab", href: "/lab", hint: "Small tools you can use" },
  { title: "NYC taxi dashboard", href: "/work/nyc-taxi-weather/dashboard", hint: "Play a day of New York taxis" },
  { title: "Live Wikipedia dashboard", href: "/work/live-wiki-edits/dashboard", hint: "Real edits, as they happen" },
  { title: "STC TV dashboard", href: "/work/stc-tv/dashboard", hint: "Explore a year of TV viewing" },
  { title: "Samsung reviews dashboard", href: "/work/samsung-reviews/dashboard", hint: "What unhappy phone buyers write about" },
  { title: "About", href: "/about", hint: "Experience, ventures, education" },
  { title: "Resume", href: "/about#resume", hint: "Technical and teaching PDFs" },
  { title: "Student showcase", href: "/showcase", hint: "Projects my students built" },
  { title: "Teaching", href: "/#teaching", hint: "Courses and free materials" },
  { title: "Contact", href: "/#contact", hint: "Email or send a message" },
  { title: "Auf Deutsch", href: "/de", hint: "German: the work and experience on one page" },
  { title: "Now", href: "/now", hint: "What I'm doing this month" },
  { title: "The Halcyon Continent", href: "/halcyon", hint: "My other side: photos, books, chess, a novel" },
];

export default async function SitePalette() {
  const facts = await getProjectFacts();
  const work: PaletteItem[] = PROJECTS.filter((p) => p.caseStudy).map((x) => withFacts(x, facts)).map((p) => ({ title: p.title, href: `/work/${p.slug}`, hint: `Case study · ${p.oneLiner}` }));
  const askOn = askEnabled();
  const items = [...PAGES.slice(0, 2), ...work, ...PAGES.slice(2), ...(askOn ? [{ title: "Ask my work", href: "/ask", hint: "An AI answers from this site's pages" }] : [])];
  return <CommandPalette items={items} askOn={askOn} />;
}
