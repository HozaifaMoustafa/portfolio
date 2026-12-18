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
  /** Public repo as "owner/name" (used for the live star count). The card links there unless `href` is set.
   *  Leave it out for private work: the card then has no link and says so. */
  repo?: string;
  /** Link to a specific branch or page when the default branch isn't the latest work. */
  href?: string;
  /** The lead project: shown as a wide card above the others. */
  featured?: boolean;
  license?: string;
  /** Fallback star count when GitHub can't be reached. Only shown when above zero. */
  stars?: number;
  /** Cover image under /public/work, drawn by scripts/make-project-covers.js (1600 × 1000). */
  image?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "upheal-rag",
    image: "/work/upheal-rag.png",
    featured: true,
    title: "UpHeal: clinical RAG planner",
    status: "Graduation project · team of 4",
    summary:
      "The backend of a mental-health app. A user's GAD-7 and PHQ-9 answers and screen time pass through a chain of specialised agents, run by a custom orchestrator that hands typed data from one to the next: a Profiler runs a Bayesian update over anxiety and depression paths; retrieval searches 26,538 passages from 24 clinical texts (all-mpnet-base-v2 embeddings in ChromaDB, filtered by tag and difficulty); an Architect reranks tasks with a weighted score and builds a 90-day plan; a Clinical Auditor flags crisis language in English and Arabic.",
    done: "I planned the build: a data layer (mine) and an agent layer (a teammate's), with my ChromaDB adapter as the gate that unblocked retrieval for the agents. I built PDF extraction, semantic chunking, an LLM Formatter agent that tags every passage (gpt-4o-mini, Gemini or local Qwen 2.5), the Supabase schema and the deployment. 539 tests, CI, Docker.",
    stack: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "Supabase", "Docker"],
    repo: "Upheal1/Upheal-RAG-System",
  },
  {
    slug: "media-monitoring",
    image: "/work/media-monitoring.png",
    title: "Arabic media-monitoring platform",
    status: "Client project · private",
    summary:
      "A subscription platform that tracks how 800+ public figures are covered across Arabic news and social media. Event-driven services run from one Docker image: a scheduler queues jobs by priority; ingestion workers scale out to pull RSS feeds and extract articles; Redis events trigger NLP workers that link each article to the people it mentions (GLiNER), filter for relevance (SetFit, e5 embeddings) and score comment sentiment (Arabic BERT); a FastAPI service with a Gemini co-pilot feeds a Next.js dashboard and PDF reports sent on WhatsApp.",
    done: "My part: the first engine and database schema, entity linking with role matching, the YouTube and Facebook scrapers, social scheduling and duplicate merging. 53 of 157 backend commits, the second-largest share.",
    stack: ["Python", "FastAPI", "Redis/RQ", "Docker", "PostgreSQL + pgvector", "GLiNER", "Arabic BERT", "Gemini", "Next.js"],
  },
  {
    slug: "nyc-taxi-weather",
    image: "/work/nyc-taxi-weather.png",
    title: "NYC taxi × weather pipeline",
    status: "Building now · week 5 of 23",
    building: true,
    summary:
      "How does weather change NYC taxi demand, trip length, fares and tips? An end-to-end data pipeline, built in public week by week: NYC trip records and Open-Meteo weather → data lake → BigQuery → dbt star schema → dashboard, run monthly by Airflow.",
    done: "Weeks 1–4: a rerun-safe download script; a profiler that caught bad data in a 3.9M-row month (trips of 232,644 miles, negative fares, timestamps from 2009); and Docker with Postgres, pgAdmin and a scripts image that reproduces results byte for byte. Shared repo with a study partner; this is my branch.",
    stack: ["Bash", "Python", "PyArrow", "Docker", "PostgreSQL"],
    planned: ["BigQuery", "dbt", "Airflow", "PySpark"],
    repo: "HozaifaMoustafa/nyc-taxi-weather-pipeline",
    href: "https://github.com/HozaifaMoustafa/nyc-taxi-weather-pipeline/tree/hozaifa/main",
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
