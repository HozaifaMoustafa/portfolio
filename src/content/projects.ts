/*
 * Every project on the site, in display order.
 *
 * Only real, approved work goes here (see "Content honesty" in DESIGN.md).
 * - tier "selected": a case study. Shown as a card on the home page and at /work/[slug].
 *   Keep it to three on the home page; each one needs a `caseStudy`.
 * - tier "side": a side project. One line on the home page shelf and on /work; links out.
 * Star counts are fetched from GitHub once a day (src/lib/github.ts); `stars` here is the fallback.
 */

export const DISCIPLINES = ["Data engineering", "Analysis", "Data science & AI", "Product"] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export type CaseStudy = {
  /** The question the project answers, in one sentence. */
  question: string;
  /** The four steps of the process, in the same order as "How I work" on the home page. */
  data: string[];
  method: string[];
  shipped: string[];
  /** What Hozaifa did, and who else was involved (no teammate names without asking). */
  role: string[];
  /** Optional figures, drawn under one of the steps. Only numbers recorded in the project's own outputs. */
  figures?: Figure[];
};

/** One bar: `value` sets the length, `display` is the exact text shown, `note` appears on hover or focus. */
export type FigureBar = { label: string; value: number; display: string; note?: string };

export type Figure = {
  /** The step it sits under. */
  step: "data" | "method" | "shipped";
  title: string;
  /** Where the numbers come from, shown under the figure. */
  source: string;
} & (
  | {
      /** Small multiples: one panel per measure, each with its own scale, bars in the same order. */
      kind: "bars";
      panels: { title: string; bars: FigureBar[]; /** Scale end; defaults to the largest bar (use 100 for percentages). */ max?: number }[];
    }
  | {
      /** Part of a whole, one bar per row (e.g. rows that survived an export). */
      kind: "meters";
      rows: { label: string; part: number; whole: number; display: string; note?: string }[];
    }
);

export type Project = {
  slug: string;
  title: string;
  tier: "selected" | "side";
  /** Short status line, e.g. "Building now · week 5 of 23". */
  status: string;
  /** True while Hozaifa is actively building it: the status shows a live dot. */
  building?: boolean;
  /** One sentence: what it is. */
  oneLiner: string;
  /** The one number a selected card leads with. */
  headline?: { value: string; label: string };
  disciplines: Discipline[];
  /** Tools and stack, shown in mono. Planned tools go in `planned`. */
  stack: string[];
  planned?: string[];
  /** Public repo as "owner/name" (used for the live star count). Leave out for private work. */
  repo?: string;
  /** Where the outbound link goes when it isn't the repo's default branch (a branch, or a live app). */
  href?: string;
  /** Label for the outbound link. Defaults to "GitHub". */
  hrefLabel?: string;
  license?: string;
  /** Fallback star count when GitHub can't be reached. Only shown when above zero. */
  stars?: number;
  /** Cover image under /public/work, drawn by scripts/make-project-covers.js (1600 × 1000). */
  image?: string;
  caseStudy?: CaseStudy;
};

export const PROJECTS: Project[] = [
  {
    slug: "upheal-rag",
    title: "UpHeal: clinical RAG planner",
    tier: "selected",
    status: "Graduation project · team of 4",
    oneLiner:
      "The backend of a mental-health app: a chain of AI agents turns a short self-assessment into a 90-day plan grounded in clinical texts.",
    headline: { value: "26,538", label: "clinical passages, chunked and tagged" },
    disciplines: ["Data science & AI", "Data engineering"],
    stack: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "Supabase", "Docker"],
    repo: "Upheal1/Upheal-RAG-System",
    image: "/work/upheal-rag.png",
    caseStudy: {
      question:
        "Can an app turn someone's GAD-7 and PHQ-9 answers into a 90-day plan grounded in clinical literature, and flag risk, in English and Arabic?",
      data: [
        "24 clinical texts, extracted from PDF and split by meaning into 26,538 passages.",
        "An LLM Formatter agent tags every passage with its topic and difficulty, using gpt-4o-mini, Gemini or a local Qwen 2.5.",
        "The user's side: GAD-7 and PHQ-9 answers, plus screen time.",
      ],
      method: [
        "A Profiler runs a Bayesian update over anxiety and depression paths.",
        "Retrieval searches the passages with all-mpnet-base-v2 embeddings in ChromaDB, filtered by tag and difficulty.",
        "An Architect reranks tasks with a weighted score and builds the 90-day plan.",
        "A Clinical Auditor checks for crisis language in English and Arabic.",
        "A custom orchestrator runs the agents in order, each handing typed data to the next. No agent framework.",
      ],
      shipped: ["A FastAPI backend on a Supabase schema, deployed with Docker, with 539 tests and CI."],
      role: [
        "I planned the build: a data layer (mine) and an agent layer (a teammate's), with my ChromaDB adapter as the gate that unblocked the agents.",
        "I built the PDF extraction, the semantic chunking, the Formatter agent, the Supabase schema and the deployment.",
      ],
    },
  },
  {
    slug: "media-monitoring",
    title: "Arabic media-monitoring platform",
    tier: "selected",
    status: "Client project · private",
    oneLiner:
      "Event-driven services that track how 800+ public figures are covered across Arabic news and social media, and how people react.",
    headline: { value: "800+", label: "public figures tracked" },
    disciplines: ["Data engineering", "Data science & AI", "Product"],
    stack: ["Python", "FastAPI", "Redis/RQ", "PostgreSQL + pgvector", "GLiNER", "Arabic BERT", "Docker"],
    image: "/work/media-monitoring.png",
    caseStudy: {
      question: "How is each of 800+ public figures covered in Arabic news and social media, and how do people react?",
      data: [
        "News from RSS feeds, plus YouTube and Facebook, pulled by ingestion workers that scale out.",
        "Articles and comments land in PostgreSQL with pgvector. A scheduler queues every job by priority.",
      ],
      method: [
        "Redis events trigger the NLP workers.",
        "GLiNER entity linking, with role matching, connects each article to the people it mentions.",
        "SetFit with e5 embeddings filters for relevance; Arabic BERT scores the sentiment of comments.",
      ],
      shipped: [
        "A FastAPI service with a Gemini co-pilot behind a Next.js dashboard, and PDF reports sent on WhatsApp.",
        "Every service runs from one Docker image.",
      ],
      role: [
        "I built the first engine and database schema, the entity linking with role matching, the YouTube and Facebook scrapers, social scheduling and duplicate merging.",
        "53 of 157 backend commits, the second-largest share. The client, code and data stay private.",
      ],
    },
  },
  {
    slug: "stc-tv",
    title: "STC TV viewing analytics",
    tier: "selected",
    status: "Internship at STC · 2024, rebuilt 2026",
    oneLiner:
      "A million TV viewing sessions analysed and forecast, and a recommender built, then audited and rebuilt with proper baselines.",
    headline: { value: "71%", label: "of watch hours came from series" },
    disciplines: ["Analysis", "Data science & AI"],
    stack: ["Python", "pandas", "statsmodels", "scikit-learn", "Matplotlib"],
    repo: "HozaifaMoustafa/Enhance-User-Entanglement-STC-TV-Recommendation-System",
    image: "/work/stc-tv.png",
    caseStudy: {
      question: "What do STC TV viewers actually watch, where is watch time heading, and what should each viewer see next?",
      data: [
        "Viewing sessions from March 2017 to April 2018.",
        "The audit found the export stopped at Excel's row limit: 1,048,575 of 1,247,852 rows, about 16% missing.",
        "The daily file had 86 of 120 days, and 471,589 episode views were labelled as movies.",
      ],
      method: [
        "Descriptive analysis of viewers, hours and picture quality, by content type.",
        "Daily watch-time forecasts tested against baselines: naive, seasonal naive, 4-week mean, Holt-Winters and SARIMA.",
        "A recommender (popularity vs. item-KNN) scored with precision and recall at k on a time split, counting only titles the viewer hadn't seen.",
      ],
      shipped: [
        "Movies reach 3× more viewers, but series viewers watch 7× more each (65.4 h vs. 9.1 h), so series carry 71% of all hours.",
        "Movies are mostly watched in HD (68%), series mostly in SD (13% HD).",
        "A tested Python package with CI and an audit command. The raw data is gone, so every figure traces to the saved 2024 outputs.",
      ],
      role: [
        "A team project during my 2024 internship. The descriptive analysis and forecasting were mine, and I contributed to the recommender.",
        "In 2026 I rebuilt it with baselines and a proper evaluation.",
      ],
      // Every number below is from the repo's results/recorded_2024.json (hand-copied 2024 notebook outputs).
      figures: [
        {
          step: "data",
          kind: "meters",
          title: "How much of the data survived",
          source: "Recorded 2024 notebook outputs (STC_T1, STC_T2), re-read in the 2026 audit.",
          rows: [
            {
              label: "Viewing sessions loaded",
              part: 1048575,
              whole: 1247852,
              display: "1,048,575 of 1,247,852",
              note: "The export stopped at Excel's row limit, so 199,277 sessions never reached the notebooks.",
            },
            {
              label: "Days in the daily file, Jan–Apr 2018",
              part: 86,
              whole: 120,
              display: "86 of 120",
              note: "34 days are missing, so monthly totals can't be compared fairly.",
            },
          ],
        },
        {
          step: "shipped",
          kind: "bars",
          title: "Movies vs. series, four ways",
          source: "Recorded 2024 notebook outputs (STC_T1), March 2017 to April 2018, 1,048,575 sessions.",
          panels: [
            {
              title: "Viewers",
              bars: [
                { label: "Movies", value: 11355, display: "11,355", note: "2.9× as many viewers as series" },
                { label: "Series", value: 3901, display: "3,901" },
              ],
            },
            {
              title: "Watch hours",
              bars: [
                { label: "Movies", value: 103444.15, display: "103,444", note: "29% of all watch hours" },
                { label: "Series", value: 255097.79, display: "255,098", note: "71% of all watch hours" },
              ],
            },
            {
              title: "Hours per viewer",
              bars: [
                { label: "Movies", value: 9.11, display: "9.1", note: "103,444 hours ÷ 11,355 viewers" },
                { label: "Series", value: 65.39, display: "65.4", note: "255,098 hours ÷ 3,901 viewers: 7.2× movies" },
              ],
            },
            {
              title: "Sessions watched in HD",
              max: 100,
              bars: [
                { label: "Movies", value: 67.92, display: "68%", note: "331,746 of 488,401 sessions" },
                { label: "Series", value: 13.08, display: "13%", note: "73,290 of 560,174 sessions" },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "nyc-taxi-weather",
    title: "NYC taxi × weather pipeline",
    tier: "side",
    status: "Building now · week 5 of 23",
    building: true,
    oneLiner: "How does weather change NYC taxi demand, fares and tips? An end-to-end pipeline, built in public week by week.",
    disciplines: ["Data engineering"],
    stack: ["Bash", "Python", "PyArrow", "Docker", "PostgreSQL"],
    planned: ["BigQuery", "dbt", "Airflow"],
    repo: "HozaifaMoustafa/nyc-taxi-weather-pipeline",
    href: "https://github.com/HozaifaMoustafa/nyc-taxi-weather-pipeline/tree/hozaifa/main",
    headline: { value: "3.9M", label: "trips profiled in a single month" },
    image: "/work/nyc-taxi-weather.png",
    // Facts from the repo's docs/progress.md (weeks 1-4). Update as weeks land.
    caseStudy: {
      question: "How do rain, temperature and wind change NYC taxi demand, trip length, fares and tips across zones and hours?",
      data: [
        "NYC TLC yellow-taxi trips (monthly Parquet, 60–67 MB each), the taxi zone lookup and hourly weather from the Open-Meteo archive. All free, with no API keys.",
        "A rerun-safe download script: each file is staged, checked (Parquet markers, CSV header) and only then moved into a year/month partition. Files it already has are skipped.",
        "Profiling the September 2026 file (3,876,044 trips, 21 columns) caught trips dated back to 2009, a 232,644-mile trip and fares from −$1,800 to $9,999.70.",
      ],
      method: [
        "Raw files are never edited. Cleaning happens in code, driven by what the profiling found.",
        "Postgres and pgAdmin run in Docker Compose, and a scripts image reproduces the profiling sample byte for byte (same sha256).",
        "Next on the roadmap: a data lake, BigQuery, dbt staging and star-schema marts with tests, PySpark backfills and monthly Airflow runs.",
      ],
      shipped: [
        "So far: the download script, the profiler and the Docker stack, each merged through its own pull request.",
        "A public progress log with every week's checks, findings and decisions, such as CloudFront answering 403, not 404, for a month that isn't published yet.",
        "The goal is a dashboard that answers the weather question, refreshed every month.",
      ],
      role: [
        "My build, week by week, on my own branch of a 23-week data engineering roadmap.",
      ],
    },
  },
  {
    slug: "personal-os",
    title: "personal-os",
    tier: "side",
    status: "Building now · v0.1",
    building: true,
    oneLiner: "A planning system for CS students and new graduates that runs inside Claude Code, in English and Arabic.",
    disciplines: ["Product"],
    stack: ["Python", "Claude Code", "YAML"],
    repo: "HozaifaMoustafa/personal-os",
    license: "MIT",
  },
  {
    slug: "resume-latex",
    title: "Resume LaTeX",
    tier: "side",
    status: "Open source · maintained",
    oneLiner:
      "An open-source LaTeX resume template set up for AI agents, with a guide written from the HR side. Its launch post on LinkedIn drew 512 reactions.",
    disciplines: ["Product"],
    stack: ["LaTeX", "Claude Code"],
    repo: "HozaifaMoustafa/hozaifamoustafa-resume-latex",
    license: "MIT",
    stars: 109,
  },
  {
    slug: "paytrack",
    title: "PayTrack",
    tier: "side",
    status: "Live · built with a friend",
    oneLiner: "A web app that checks logged work hours against salary that arrives late and in pieces.",
    disciplines: ["Product"],
    stack: ["Node.js", "Express", "React", "PostgreSQL"],
    href: "https://paytrack.vercel.app",
    hrefLabel: "Live app",
  },
  {
    slug: "samsung-reviews",
    title: "Samsung reviews sentiment",
    tier: "side",
    status: "Research · Oct 2024",
    oneLiner: "A deep sequential model that classifies the sentiment of Amazon reviews; presented at ESPC, IEEE Section Egypt.",
    disciplines: ["Data science & AI"],
    stack: ["Python", "Deep learning"],
  },
];

export const SELECTED = PROJECTS.filter((p) => p.tier === "selected");
export const SIDE = PROJECTS.filter((p) => p.tier === "side");
/** Every project with its own page at /work/[slug]: the case studies, plus side projects that have one. */
export const WITH_PAGE = PROJECTS.filter((p) => p.caseStudy);

/** The outbound link for a project, if it has one. */
export function projectLink(p: Project): { url: string; label: string } | undefined {
  const url = p.href ?? (p.repo ? `https://github.com/${p.repo}` : undefined);
  return url ? { url, label: p.hrefLabel ?? "GitHub" } : undefined;
}
