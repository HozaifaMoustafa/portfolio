/* Tools in the Lab (/lab). Add a tool here and give it a page under src/app/lab/<slug>/. */

export type LabTool = {
  slug: string;
  title: string;
  summary: string;
  /** Who it's for and what it saves. */
  forWho: string;
  status: "live" | "soon";
};

export const LAB_TOOLS: LabTool[] = [
  {
    slug: "data-quality",
    title: "CSV data-quality checker",
    summary:
      "Drop a CSV and get a score plus a list of what to fix first: blanks hiding as \"NA\", dates in mixed formats, numbers stored as text, duplicates, stray spaces.",
    forWho: "For analysts and students, before a file goes into Excel, Power BI or pandas. Runs in your browser.",
    status: "live",
  },
  {
    slug: "resume-check",
    title: "Resume bullet checker",
    summary:
      "Paste your bullets to see which hide what you did, miss a number or run too long. Add a job posting to compare its skills with yours.",
    forWho: "For anyone applying for a job. The rules come from my open-source resume template.",
    status: "live",
  },
  {
    slug: "inbox-triage",
    title: "Inbox triage",
    summary:
      "Write down everything that wants your time. It picks out dates and links, then you do it, park it or drop it, with five commitments at most.",
    forWho: "For students and anyone with too many open tabs. The front door of personal-os.",
    status: "live",
  },
];

/** Tools that run on your own computer, with a coding agent, so they can't live in a web page. */
export const INSTALL_TOOLS: { title: string; repo: string; summary: string }[] = [
  {
    title: "personal-os",
    repo: "HozaifaMoustafa/personal-os",
    summary: "The whole planning system behind Inbox triage: capture, deadlines, a weekly review and study plans, inside Claude Code. In English and Arabic.",
  },
  {
    title: "Resume template",
    repo: "HozaifaMoustafa/hozaifamoustafa-resume-latex",
    summary: "A LaTeX resume and a guide written from the HR side. A coding agent interviews you, tailors it to a posting and never invents a fact.",
  },
  {
    title: "Steal this portfolio",
    repo: "HozaifaMoustafa/steal-this-portfolio",
    summary: "Seven steps that take you and a coding agent from your own story to a theme, a mark, a GitHub profile and a site.",
  },
];
