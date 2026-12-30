import "server-only";
import { PROJECTS, withFacts } from "@/content/projects";
import { ABOUT_INTRO, ALSO, COURSE_DESIGN, EXPERIENCE } from "@/content/about";
import { LAB_TOOLS } from "@/content/lab";
import { MODULES, TOOL_INFO, TRACKS } from "@/content/roadmaps";
import { DOMAINS, TOOLS } from "@/content/showcase";
import { SITE } from "@/lib/site";
import { getPublishedNotes } from "@/lib/notes-db";
import { getShowcase } from "@/lib/showcase-db";
import { getProjectFacts } from "@/lib/portfolio-files";
import { getNow } from "@/lib/now-db";
import { getReviews } from "@/lib/reviews-db";

/*
 * Everything "Ask my work" knows: only text that is already published on this site, each part labelled
 * with the page it comes from so answers can link to it. Nothing private goes in here (no private repos,
 * no client names, nothing that isn't on a public page).
 */

const MAX_NOTE_CHARS = 4000;

export async function siteContext(): Promise<string> {
  const [notes, showcase, now, facts, reviews] = await Promise.all([getPublishedNotes(), getShowcase(), getNow(), getProjectFacts(), getReviews()]);
  const out: string[] = [];

  out.push(`# About Hozaifa Moustafa (page: /about)\n${ABOUT_INTRO.join("\n")}\n${SITE.description}`);
  out.push(
    `## Experience (page: /about)\n${EXPERIENCE.map((r) => `- ${r.role}, ${r.where} (${r.when})${r.note ? `: ${r.note}` : ""}`).join("\n")}`,
  );
  out.push(
    `## Ventures, leadership and education (page: /about)\n${ALSO.map((r) => `- ${r.role}, ${r.where} (${r.when})${r.note ? `: ${r.note}` : ""}`).join("\n")}`,
  );
  out.push(
    `## Teaching (page: / , section Teaching)\n400+ graduates taught. How my data analysis course is built (the same course across my classes): ${COURSE_DESIGN} Tools: ${TOOLS.join(", ")}. Domains: ${DOMAINS.join(", ")}.`,
  );

  for (const p of PROJECTS.map((x) => withFacts(x, facts))) {
    const page = p.caseStudy ? `/work/${p.slug}` : "/work";
    const lines = [
      `## Project: ${p.title} (page: ${page})`,
      `Status: ${p.status}. ${p.oneLiner}`,
      `Areas: ${p.disciplines.join(", ")}. Stack: ${p.stack.join(", ") || "not chosen yet"}${p.planned?.length ? `. Planned: ${p.planned.join(", ")}` : ""}.`,
    ];
    if (p.headline) lines.push(`Headline: ${p.headline.value} ${p.headline.label}.`);
    if (p.repo) lines.push(`Public code: https://github.com/${p.repo}`);
    else if (p.href) lines.push(`Link: ${p.href}`);
    else if (p.caseStudy) lines.push("The code is private.");
    if (p.live) lines.push(`${p.live.label}: ${p.live.url}`);
    const cs = p.caseStudy;
    if (cs) {
      lines.push(`Question: ${cs.question}`);
      lines.push(`The data: ${cs.data.join(" ")}`);
      lines.push(`The method: ${cs.method.join(" ")}`);
      lines.push(`What shipped: ${cs.shipped.join(" ")}`);
      lines.push(`Hozaifa's part: ${cs.role.join(" ")}`);
      for (const f of cs.figures ?? []) {
        if (f.kind === "bars") {
          lines.push(`Figure "${f.title}": ${f.panels.map((pn) => `${pn.title}: ${pn.bars.map((b) => `${b.label} ${b.display}`).join(", ")}`).join("; ")}.`);
        } else {
          lines.push(`Figure "${f.title}": ${f.rows.map((r) => `${r.label}: ${r.display}`).join("; ")}.`);
        }
      }
    }
    out.push(lines.join("\n"));
  }

  out.push("## Hiring Hozaifa (page: /start)\nHozaifa takes on data projects end to end. The page asks for the visitor's field and need, shows the closest projects, and sends a message.");

  out.push(`## The Lab (page: /lab)\nFree tools that run in the browser.\n${LAB_TOOLS.map((t) => `- ${t.title} (page: /lab/${t.slug}): ${t.summary} ${t.forWho}`).join("\n")}`);

  out.push(
    `## Data roadmaps (page: /roadmaps)\nA map of the data world. Tracks: ${TRACKS.map((t) => `${t.name} (${t.ready ? `ready, page: /roadmaps/${t.slug}` : "coming soon"}): ${t.oneLiner}`).join("; ")}.\n` +
      `The data analysis roadmap (page: /roadmaps/data-analysis) is the path Hozaifa teaches, built together with Asma Magdy (joint credit: she helped a lot in building it and the course materials), and a short guided chat reshapes it around the visitor's answers (goal, current skills, hours a week, deadline, computer). Modules:\n` +
      MODULES.map((m) => `- ${TOOL_INFO[m.tool].name}: ${m.title}. ${m.outcome}`).join("\n"),
  );
  out.push("## Free slides (page: / , section Teaching)\nPersonal branding for data analysts: masterclass slides (PDF) at /teaching/personal-branding-for-data-analysts.pdf.");

  if (reviews.length) {
    out.push(`## Reviews (page: / , section Reviews)\n${reviews.map((r) => `- "${r.quote}" — ${r.name}, ${r.role}${r.org ? ` at ${r.org}` : ""} (${r.relation})`).join("\n")}`);
  }
  if (now) out.push(`## What Hozaifa is doing now (page: /now, updated ${now.updated.slice(0, 10)})\n${now.body}`);
  if (showcase.length) {
    out.push(
      `## Student showcase (page: /showcase)\nOpen to any student, from the courses or not: they pick one of six domains, build a project on public data, and Hozaifa mentors and reviews it. Approved projects get a page with the live dashboard inside, published with the team's consent. The course files are private.\n${showcase
        .map((e) => `- ${e.title} by ${e.team.join(", ")} (${e.domain}, ${e.tool}; page: /showcase/${e.slug}): ${e.summary}`)
        .join("\n")}`,
    );
  }
  if (notes.length) {
    out.push(
      `## Notes (articles; page: /notes)\n${notes
        .slice(0, 20)
        .map((n) => `### ${n.title} (page: /notes/${n.slug}, ${n.publishedAt.slice(0, 10)})\n${n.summary}\n${n.body.slice(0, MAX_NOTE_CHARS)}`)
        .join("\n\n")}`,
    );
  }
  out.push(`## Contact\nEmail: ${SITE.email}. LinkedIn: ${SITE.linkedin}. GitHub: ${SITE.github}. Resumes: /about#resume.`);
  return out.join("\n\n");
}
