/*
 * Featured projects for the landing page.
 *
 * Only real, approved work goes here (see "Content honesty" in DESIGN.md).
 * While this list is empty, the Production work section shows its empty state.
 * Until /work/[slug] case-study pages exist, each card links to its public repo.
 * Star counts are fetched from GitHub once a day (src/lib/github.ts); `stars` here is the fallback.
 */

export type Project = {
  slug: string;
  title: string;
  /** Short status line on the card, e.g. "Building now · week 2 of 23". */
  status: string;
  /** True while Hozaifa is actively building it: the status shows a live dot. */
  building?: boolean;
  /** Two or three sentences: the problem and what it does. */
  summary: string;
  /** What exists today, stated plainly. */
  done?: string;
  /** Tools and stack, shown in mono. Planned tools go in `planned`. */
  stack: string[];
  planned?: string[];
  /** Public repo as "owner/name". The card links there. */
  repo: string;
  license?: string;
  /** Fallback star count when GitHub can't be reached. Only shown when above zero. */
  stars?: number;
  /** Optional cover image under /public, e.g. "/work/sales-dashboard.png". */
  image?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "nyc-taxi-weather",
    title: "NYC taxi × weather pipeline",
    status: "Building now · week 2 of 23",
    building: true,
    summary:
      "How does weather change NYC taxi demand, trip length, fares and tips? An end-to-end data pipeline, built in public week by week: NYC trip records and Open-Meteo weather → data lake → BigQuery → dbt star schema → dashboard, run monthly by Airflow.",
    done: "An idempotent download step with atomic writes and content checks, plus a public log of every design decision.",
    stack: ["Bash", "Python", "BigQuery"],
    planned: ["dbt", "Airflow", "PySpark", "Docker"],
    repo: "HozaifaMoustafa/nyc-taxi-weather-pipeline",
  },
  {
    slug: "personal-os",
    title: "personal-os",
    status: "Building now · v0.1",
    building: true,
    summary:
      "A planning system for CS students and new graduates that runs inside Claude Code. Everything lands in one inbox; you decide in small batches what to do, schedule, park or drop, and what you keep goes into lanes with their own agents. A cap on active commitments means saying yes to something new starts with choosing what to pause.",
    done: "Plain Markdown and YAML, Python tools with no dependencies, 396 passing tests on Linux, macOS and Windows, six career tracks, English and Arabic labels.",
    stack: ["Python", "Claude Code", "YAML", "GitHub Actions"],
    repo: "HozaifaMoustafa/personal-os",
    license: "MIT",
  },
  {
    slug: "resume-latex",
    title: "Resume LaTeX",
    status: "Open source · maintained",
    summary:
      "An open-source LaTeX resume template, set up for AI agents. Open it in Claude Code and say “build my resume” to fill it from your details, or “what am I missing” to compare it with a real job post and list the gaps. Comes with a guide, written from the HR side, on what recruiters look for.",
    stack: ["LaTeX", "Claude Code", "Prompt design"],
    repo: "HozaifaMoustafa/hozaifamoustafa-resume-latex",
    license: "MIT",
    stars: 109,
  },
];
