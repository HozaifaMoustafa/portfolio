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
  /** What exists today (labelled "Done so far" while building, "Highlights" otherwise). */
  done?: string;
  /** Tools and stack, shown in mono. Planned tools go in `planned`. */
  stack: string[];
  planned?: string[];
  /** Public repo as "owner/name". The card links there. */
  repo: string;
  license?: string;
  /** Fallback star count when GitHub can't be reached. Only shown when above zero. */
  stars?: number;
  /** Cover image under /public/work, drawn by scripts/make-project-covers.js (1600 × 1000). */
  image?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "nyc-taxi-weather",
    image: "/work/nyc-taxi-weather.png",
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
    slug: "stc-tv",
    image: "/work/stc-tv.png",
    title: "STC TV viewing analytics",
    status: "Internship at STC · rebuilt 2026",
    summary:
      "On STC's TV streaming service I analysed a million viewing sessions, forecast daily watch time and helped build a recommender. Rebuilding it, an audit found the data cut off at Excel's row limit, 34 missing days behind a supposed decline, and 471,589 episode views counted as movies. So I rebuilt the forecast and recommender with proper baselines and evaluation.",
    done: "Movies reach 3× more viewers, but series viewers watch 7× more each (65 h vs 9 h). A tested Python package with CI. The raw data is gone, so every figure is traced to the saved 2024 outputs.",
    stack: ["Python", "pandas", "statsmodels", "scikit-learn", "Matplotlib"],
    repo: "HozaifaMoustafa/Enhance-User-Entanglement-STC-TV-Recommendation-System",
  },
  {
    slug: "personal-os",
    image: "/work/personal-os.png",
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
    image: "/work/resume-latex.png",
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
