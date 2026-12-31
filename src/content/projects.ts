/*
 * Every project on the site, in display order.
 *
 * Only real, approved work goes here (see "Content honesty" in DESIGN.md).
 * - tier "selected": a case study. Shown as a card on the home page and at /work/[slug].
 *   Keep it to three on the home page; each one needs a `caseStudy`.
 * - tier "side": everything else (client work, tools, experiments). One line under "More projects" on the home page
 *   and on /work; opens its own page if it has a `caseStudy`, otherwise links out.
 * Star counts are fetched from GitHub once a day (src/lib/github.ts); `stars` here is the fallback.
 */

import type { LogoFile } from "@/components/ThemeLogo";

export const DISCIPLINES = ["Data engineering", "Analysis", "Data science & AI", "Product"] as const;
export type Discipline = (typeof DISCIPLINES)[number];

/** The path from raw data to AI. Together the projects cover all of it, which is what "Full-Stack Data Scientist" means here. */
export const FIELDS = ["Data engineering", "Data analysis", "Data science", "AI"] as const;
export type Field = (typeof FIELDS)[number];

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
  /** Id from content/certificates.ts, shown under "My part". */
  certificate?: string;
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
  /** Its place on the data path, shown on every card. Leave out for work outside it: the first discipline is shown then. */
  fields?: Field[];
  /** Tools and stack, shown in mono. Planned tools go in `planned`. */
  stack: string[];
  planned?: string[];
  /** Public repo as "owner/name" (used for the live star count). Leave out for private work. */
  repo?: string;
  /** Where the outbound link goes when it isn't the repo's default branch (a branch, or a live app). */
  href?: string;
  /** The project's dashboard on this site. A click on the project opens it first; the case study is one tab away. */
  live?: {
    url: string;
    label: string;
  };
  /** Label for the outbound link. Defaults to "GitHub". */
  hrefLabel?: string;
  license?: string;
  /** Fallback star count when GitHub can't be reached. Only shown when above zero. */
  stars?: number;
  /** Cover image under /public/work, drawn by scripts/make-project-covers.js (1600 × 1000). */
  image?: string;
  /** Real logos of the organisations the project is about, straight on the page (no box). `dark` is the version for the night theme. */
  logos?: (LogoFile & { alt: string })[];
  /** The project's own small mark, next to its name in lists. Real logos have no frame; the marks we drew have one. */
  mark?: LogoFile;
  /** Its colour as a star on the map, and the class that gives its case study its colours (globals.css). */
  color: string;
  look?: string;
  caseStudy?: CaseStudy;
};

/** What a project's own PORTFOLIO.md may replace (src/lib/portfolio-files.ts). */
export type ProjectFacts = Partial<Pick<Project, "title" | "status" | "building" | "oneLiner" | "stack">>;

/** The project with what its own file says on top. */
export function withFacts(p: Project, facts?: Record<string, ProjectFacts>): Project {
  return { ...p, ...facts?.[p.slug] };
}

export const PROJECTS: Project[] = [
  {
    slug: "upheal-rag",
    fields: ["AI"],
    color: "#5fd0c9",
    look: "upheal",
    mark: { src: "/work/upheal-mark.svg", dark: "/logos/dark/upheal-mark.svg", width: 980, height: 1010 },
    title: "UpHeal: clinical RAG planner",
    tier: "selected",
    status: "Graduation project · team of 4",
    oneLiner:
      "The backend of a mental-health app: a chain of AI agents turns a short self-assessment into a 90-day plan grounded in clinical texts.",
    headline: { value: "26,538", label: "clinical passages, chunked and tagged" },
    disciplines: ["Data science & AI", "Data engineering"],
    stack: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "Supabase", "Docker"],
    repo: "Upheal1/Upheal-RAG-System",
    image: "/work/upheal-rag-cover.png",
    logos: [{ src: "/work/upheal-logo.svg", dark: "/logos/dark/upheal-logo.svg", alt: "UpHeal", width: 1740, height: 1580 }],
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
    slug: "nyc-taxi-weather",
    fields: ["Data engineering"],
    color: "#f7b500",
    look: "taxi",
    mark: { src: "/marks/nyc-taxi.svg", width: 96, height: 96 },
    title: "NYC taxi × weather pipeline",
    tier: "selected",
    status: "Building now · week 18 of 23",
    building: true,
    oneLiner:
      "Does weather change how New York takes taxis? A monthly pipeline over a full year of rides, from raw files to a public dashboard, built in public week by week.",
    disciplines: ["Data engineering", "Analysis"],
    stack: ["Python", "SQL", "PostgreSQL", "dbt", "Airflow", "Databricks", "PySpark", "Docker", "GitHub Actions"],
    repo: "HozaifaMoustafa/nyc-taxi-weather-pipeline",
    href: "https://github.com/HozaifaMoustafa/nyc-taxi-weather-pipeline/tree/hozaifa/main",
    live: {
      url: "/work/nyc-taxi-weather/dashboard",
      label: "Open the dashboard",
    },
    headline: { value: "43.6M", label: "taxi rides, a full year" },
    image: "/work/nyc-taxi-weather-cover.png",
    // Facts from the repo's README and docs/progress.md (weeks 1-18). Update as weeks land.
    caseStudy: {
      question: "How do rain, temperature and wind change NYC taxi demand, trip length, fares and tips across zones and hours?",
      data: [
        "NYC TLC yellow-taxi trips, the taxi zone lookup and hourly weather from Open-Meteo. All free, with no API keys.",
        "November 2025 to October 2026: 46,431,943 source rows, 43,598,300 clean rides.",
        "Profiling one month caught trips dated back to 2009, a 232,644-mile trip and fares from −$1,800 to $9,999.70.",
        "194,489 clean trips in August and September were in the source twice, once as a flex fare and once as a meter trip. Each ride now counts once.",
      ],
      method: [
        "Raw files are never edited. A rerun replaces a whole month in one step, so a crash halfway changes nothing.",
        "dbt builds the star schema, one row per ride, on Postgres and on Databricks. Trips, sums and all 9.9 million trip keys of three months matched on both.",
        "Airflow runs it every month. A separate check step stops bad data before it reaches the star schema, and a failed run can open a GitHub issue.",
        "A Spark job compares rainy and snowy hours with dry hours of the same month, weekday and hour, and gives each answer a 95% range.",
      ],
      shipped: [
        "Rain brings about 4% more rides (95% range −0.5% to +8.7%) and snow about 18% fewer (−38% to +5%). Both ranges include zero, so neither is certain.",
        "The first answer, from two months, was +10.6%. A full year of data and the range corrected it.",
        "A public dashboard to filter by month and borough, and a second one inside Databricks.",
        "Lint and tests run on GitHub at every push, and every week has its own pull request, notes and entry in a public log.",
      ],
      role: [
        "My build, week by week, on my own branch of a 23-week data engineering roadmap. Weeks 1 to 18 are merged.",
        "Week 18 was a streaming side project with its own page: live Wikipedia edits.",
      ],
      figures: [
        {
          step: "method",
          kind: "bars",
          title: "One month of trips as CSV and as Parquet",
          source: "Measured in week 14 on the September 2026 file (docs/progress.md).",
          panels: [
            {
              title: "File size",
              bars: [
                { label: "CSV", value: 441, display: "441 MB" },
                { label: "Parquet", value: 81, display: "81 MB", note: "5.4× smaller" },
              ],
            },
            {
              title: "Time to read one column",
              bars: [
                { label: "CSV", value: 279, display: "279 ms" },
                { label: "Parquet", value: 13, display: "13 ms", note: "21× faster" },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "stc-tv",
    fields: ["Data analysis"],
    color: "#b56bff",
    look: "stc",
    mark: { src: "/work/stc-logo.svg", dark: "/work/stc-logo-white.svg", width: 1000, height: 500 },
    title: "STC TV viewing analytics",
    tier: "selected",
    status: "Virtual work experience with STC, through Misk Skills · 2024, rebuilt 2026",
    oneLiner:
      "A million TV viewing sessions analysed and forecast, and a recommender tested against what was simply trending.",
    headline: { value: "71%", label: "of watch hours came from series" },
    disciplines: ["Analysis", "Data science & AI"],
    stack: ["Python", "pandas", "statsmodels", "scikit-learn", "Matplotlib"],
    repo: "HozaifaMoustafa/Enhance-User-Entanglement-STC-TV-Recommendation-System",
    live: { url: "/work/stc-tv/dashboard", label: "Open the dashboard" },
    image: "/work/stc-tv-cover.png",
    logos: [{ src: "/work/stc-logo.svg", dark: "/work/stc-logo-white.svg", alt: "stc", width: 1000, height: 500 }],
    caseStudy: {
      question: "What do STC TV viewers actually watch, where is watch time heading, and what should each viewer see next?",
      data: [
        "Viewing sessions from March 2017 to April 2018.",
        "The export was thinned to fit Excel's row limit: 1,048,575 of 1,247,852 rows. The gaps are spread evenly, so shares hold and totals run about 16% low.",
        "The daily file had no Saturdays or Sundays. I rebuilt it from the sessions, and 4 months became 14.",
        "The \"ratings\" file wasn't ratings: each score is the session length, cut into four equal groups.",
      ],
      method: [
        "One set of cleaning rules. 0.5% of sessions ran over 6 hours and held a quarter of all hours, so they are set aside, with repeats and sessions under a minute.",
        "Descriptive analysis of viewers, hours and picture quality, by content type.",
        "Daily watch-time forecasts tested against baselines: naive, seasonal naive, 4-week mean, Holt-Winters and SARIMA.",
        "Five recommenders scored on three separate 4-week periods, counting only titles the viewer hadn't seen.",
      ],
      shipped: [
        "Movies reach 3× more viewers, but series viewers watch 7× more each (57.3 h vs. 7.9 h), so series carry 71% of all hours.",
        "What's trending beat my item-KNN recommender (45% vs. 28% of viewers found something). Adding the two together did best: 49%, from 30% of the catalogue instead of 2%.",
        "Watch time a week ahead is forecast with about 10% error. Viewing fell 23% from January to April 2018.",
        "An interactive dashboard: filter by type, month and genre, and see what to watch next.",
        "A tested Python package with CI. The data is confidential, so only totals are published.",
      ],
      role: [
        "A team project during the 2024 STC and Misk Skills programme. The descriptive analysis and forecasting were mine, and I contributed to the recommender.",
        "In 2026 I rebuilt it, ran it again on the original files, and corrected what didn't hold, my own audit included.",
      ],
      certificate: "stc-misk",
      // Every number below is from the repo's results/real_extract.json (aggregates of the Dec 2026 run on the original files).
      figures: [
        {
          step: "data",
          kind: "meters",
          title: "How much of the data was there",
          source: "The original extracts, checked in December 2026.",
          rows: [
            {
              label: "Viewing sessions in the file",
              part: 1048575,
              whole: 1247852,
              display: "1,048,575 of 1,247,852",
              note: "Thinned to fit Excel's row limit. The gaps are spread through the whole file.",
            },
            {
              label: "Days in the daily file, Jan–Apr 2018",
              part: 86,
              whole: 120,
              display: "86 of 120",
              note: "The 34 missing days are every Saturday and Sunday.",
            },
          ],
        },
        {
          step: "shipped",
          kind: "bars",
          title: "Movies vs. series, four ways",
          source: "662,660 cleaned sessions, March 2017 to April 2018.",
          panels: [
            {
              title: "Viewers",
              bars: [
                { label: "Movies", value: 9529, display: "9,529", note: "2.9× as many viewers as series" },
                { label: "Series", value: 3259, display: "3,259" },
              ],
            },
            {
              title: "Watch hours",
              bars: [
                { label: "Movies", value: 75044, display: "75,044", note: "29% of all watch hours" },
                { label: "Series", value: 186813, display: "186,813", note: "71% of all watch hours" },
              ],
            },
            {
              title: "Hours per viewer",
              bars: [
                { label: "Movies", value: 7.88, display: "7.9", note: "75,044 hours ÷ 9,529 viewers" },
                { label: "Series", value: 57.32, display: "57.3", note: "186,813 hours ÷ 3,259 viewers: 7.3× movies" },
              ],
            },
            {
              title: "Sessions watched in HD",
              max: 100,
              bars: [
                { label: "Movies", value: 65.26, display: "65%", note: "138,494 of 212,204 sessions" },
                { label: "Series", value: 12.11, display: "12%", note: "54,530 of 450,456 sessions. Each episode exists in one quality only" },
              ],
            },
          ],
        },
        {
          step: "shipped",
          kind: "bars",
          title: "Which recommender finds something new?",
          source: "Average of three 4-week tests, about 1,500 viewers each. Only titles new to the viewer count.",
          panels: [
            {
              title: "Viewers who watched at least one of 10 suggestions",
              max: 100,
              bars: [
                { label: "Same genre", value: 2.97, display: "3%", note: "The 2024 idea" },
                { label: "Popular all year", value: 5.47, display: "5%" },
                { label: "Item-KNN", value: 28.26, display: "28%", note: "Viewers with similar taste" },
                { label: "Trending", value: 45.28, display: "45%", note: "Most viewers in the last 4 weeks" },
                { label: "Trending + KNN", value: 48.83, display: "49%", note: "Equal weights, not tuned" },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "media-monitoring",
    color: "#f08fb8",
    look: "media",
    mark: { src: "/marks/media-monitoring.svg", width: 96, height: 96 },
    title: "Arabic media-monitoring platform",
    tier: "side",
    status: "Client project · private",
    oneLiner:
      "Event-driven services that track how 800+ public figures are covered across Arabic news and social media, and how people react.",
    headline: { value: "800+", label: "public figures tracked" },
    disciplines: ["Data engineering", "Data science & AI", "Product"],
    stack: ["Python", "FastAPI", "Redis/RQ", "PostgreSQL + pgvector", "GLiNER", "Arabic BERT", "Docker"],
    image: "/work/media-monitoring-cover.png",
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
    slug: "live-wiki-edits",
    fields: ["Data engineering"],
    color: "#ffffff",
    look: "wiki",
    mark: { src: "/work/wikipedia-w.webp", dark: "/logos/dark/wikipedia-w.webp", width: 400, height: 253 },
    title: "Live Wikipedia edits",
    tier: "side",
    status: "Streaming project · Dec 2026",
    oneLiner: "Wikipedia's live feed of edits, streamed through Kafka into Postgres, and built to survive a crash without losing or double-counting one.",
    disciplines: ["Data engineering"],
    stack: ["Python", "Kafka", "PostgreSQL", "SQL", "Docker", "GitHub Actions"],
    repo: "HozaifaMoustafa/live-wiki-edits",
    live: { url: "/work/live-wiki-edits/dashboard", label: "Open the dashboard" },
    headline: { value: "0", label: "of 1,860 edits lost in a live crash test" },
    image: "/work/live-wiki-edits-cover.png",
    // Facts from the repo's README and code, and week 18 of the taxi repo's docs/progress.md.
    caseStudy: {
      question: "People and bots change about 20 Wikipedia pages every second. What happens to those edits when a part of the pipeline crashes?",
      data: [
        "Wikimedia's public feed of changes: one HTTP answer that never ends. No key and no account.",
        "User names, page titles and comments are dropped before Kafka, so no personal data is ever stored.",
        "If the feed breaks, the producer reconnects and asks for everything after the last event it saw.",
      ],
      method: [
        "A Python producer sends each edit to a Kafka topic with three partitions. The key is the wiki, so all edits of one wiki stay in order.",
        "Consumers share the partitions and write to Postgres in batches.",
        "Each batch is saved in Postgres first, and only then marked as read in Kafka. After a crash the same edits can come again, but none are missing.",
        "Every edit has an id from Wikimedia, and Postgres ignores an id it already has. So nothing counts twice.",
      ],
      shipped: [
        "In a live run of 90 seconds, one of two consumers was killed. Kafka gave its work to the other after 10 seconds: 1,860 edits sent, 1,860 rows stored.",
        "Half of the edits were in the table within 0.9 seconds.",
        "Automatic tests kill a consumer during 40,000 edits, and crash one between the two steps. The counts are exact both times.",
        "The whole thing starts with one Docker command, and SQL views show edits per minute, the busiest wikis and the delay.",
      ],
      role: ["My build, as week 18 of the data engineering roadmap behind the NYC taxi pipeline. It is for learning: one broker, on one computer."],
      figures: [
        {
          step: "method",
          kind: "bars",
          title: "The price of keeping each wiki in order",
          source: "The live run of 90 seconds in the repo's README: 1,860 edits.",
          panels: [
            {
              title: "Edits per partition",
              bars: [
                { label: "Fullest", value: 953, display: "953", note: "51% of all edits: big wikis fill one partition" },
                { label: "Middle", value: 660, display: "660" },
                { label: "Emptiest", value: 247, display: "247" },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "eden-iss",
    fields: ["Data science", "AI"],
    color: "#a9e39a",
    look: "eden",
    mark: { src: "/marks/eden-iss.svg", width: 96, height: 96 },
    // A working title: EDEN ISS is DLR's own project and only one of five facilities, so the name will change.
    title: "Eden ISS",
    tier: "side",
    status: "In research · since Apr 2025",
    building: true,
    oneLiner:
      "Greenhouse sensors drift, freeze and fail. If a fault detector learns on some greenhouses, does it still work in one it has never seen? This project tests that on public data from five facilities.",
    disciplines: ["Data science & AI", "Data engineering"],
    stack: ["Python", "NumPy", "pandas", "PyArrow", "scikit-learn", "LightGBM", "PyTorch", "Matplotlib", "pytest", "Jupyter"],
    repo: "HozaifaMoustafa/eden-iss",
    image: "/work/eden-iss-cover.png",
    // From PORTFOLIO.md, docs/project-plan.md and results/windows.csv at commit c6cd638, with the week 5 reports and docs/fault-statistics.md. The file asks to keep result
    // charts and tables back until the week 4 decision, so the page says early results exist and links to them, no more.
    caseStudy: {
      question: "If a sensor fault detector learns on some greenhouses, does it still work in a greenhouse it has never seen?",
      data: [
        "Public records from five facilities: EDEN ISS in Antarctica, one in the Netherlands and three in Spain, all under CC BY 4.0.",
        "Air temperature and humidity, the only two indoor channels that all five measure, on one 5-minute grid.",
        "31 to 40 test windows of four days for each facility, always later in time than the data used for training.",
        "The faults are injected, not real: bias, drift, stuck, almost stuck, spikes and noise, each at three strengths.",
      ],
      method: [
        "Each greenhouse takes a turn as the unseen one: a detector learns on the other four and is tested there.",
        "Seven detectors, from simple rules to gradient boosting and a neural network.",
        "Five go/no-go gates were written down before any result was computed, so the results can't move the goalposts.",
        "Three follow-ups ask what would help: more data from other greenhouses, a few days from the new one, or a pretrained forecasting model. Each design, with its rules for success, was written down before it was run.",
        "Changes made after seeing results are logged in the plan.",
      ],
      shipped: [
        "An open benchmark: the data pipeline, the fault injection and the seven detectors, with 41 automatic tests.",
        "Early results are in the repo, and four of the five gates pass. A new greenhouse has a real cost, and more data from other greenhouses wins back less than half of it.",
        "The other two follow-ups gave a no. With the planned method, 32 days of data from the new greenhouse were not enough, and the pretrained model (Chronos-2) barely helped.",
        "A first comparison with published sensor failures shows a limit: the injected drift is much faster than real ageing. The results are about sudden failures, not slow wear.",
        "The fifth gate asks whether the idea is new. A Google Scholar search found no paper that already does this, and one is left to read in full. Its author has been asked.",
      ],
      role: ["My own research project. It is independent, and not part of DLR's EDEN ISS or any of the other facilities."],
    },
  },
  {
    slug: "personal-os",
    color: "#ffe04f",
    look: "personal",
    mark: { src: "/marks/personal-os.svg", width: 96, height: 96 },
    title: "personal-os",
    tier: "side",
    status: "Version 0.3.0. Newest: a web page in English and Arabic, with optional phone access",
    building: true,
    oneLiner:
      "More arrives than a student can decide about: courses, deadlines, events, trends. personal-os collects it in one place and helps you do, schedule, park or drop each item, in plain files on your own computer. Works in English and Arabic.",
    disciplines: ["Product"],
    stack: ["Python", "JavaScript", "HTML", "CSS", "Markdown", "YAML", "Claude Code", "Git", "GitHub Actions", "pytest"],
    repo: "HozaifaMoustafa/personal-os",
    license: "MIT",
    image: "/work/personal-os-cover.png",
    // From PORTFOLIO.md at commit 8f138f2. The 640 tests, 15 tools and 15 skills were counted again there.
    caseStudy: {
      question: "When more arrives than you can decide about, how do you choose what to skip on purpose and stop worrying about it?",
      data: [
        "It stores what you capture, your decisions with their reasons, the open work in each lane, and your weekly reviews.",
        "Everything is plain Markdown and YAML in one folder on your computer. No database and no account.",
        "Your notes stay out of git by default, and the tools make no outside network calls.",
      ],
      method: [
        "Capture: one line and no decision, so nothing is lost while you are busy.",
        "Triage: each item gets one answer, do, schedule, park or drop. The worry comes from not having decided.",
        "Cap: five commitments by default, enforced in code. Above it, saying yes means choosing what to pause or drop.",
        "Radar: what is due soon. An undecided item whose deadline passes is recorded as missed, without blame.",
        "Weekly loop: compares the plan with what happened, and lists what was let go.",
      ],
      shipped: [
        "15 command-line tools that work without Claude, and 15 Claude Code skills that guide the same steps.",
        "A web page to see the week, decide on five items at a time and review what was let go, in English and Arabic.",
        "One set of rules for every way in: the command line, Claude Code and the web page call the same Python functions.",
        "640 automatic tests, run on Linux, macOS and Windows.",
        "In trial, by invitation: a website version for people who only have a phone.",
      ],
      role: [
        "I designed it: the problem, the rules (one inbox, four choices, a cap on commitments, nothing sent without my word), the lanes and how the web page should feel.",
        "I built it with Claude Code: I decide, review and test, and it writes code with me.",
      ],
    },
  },
  {
    slug: "resume-latex",
    color: "#ffdfb0",
    mark: { src: "/marks/resume-latex.svg", width: 96, height: 96 },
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
    color: "#3fd39a",
    look: "paytrack",
    mark: { src: "/marks/paytrack.svg", width: 96, height: 96 },
    title: "PayTrack",
    tier: "side",
    status: "Web app · built with a friend · 2026",
    oneLiner: "A web app that checks logged work hours against salary that arrives late and in pieces.",
    disciplines: ["Product"],
    stack: ["Node.js", "Express", "React", "PostgreSQL"],
    // No live link: paytrack.vercel.app belongs to someone else (checked 2026-12-28). Add `href` once Hozaifa sends the real address.
    image: "/work/paytrack-cover.png",
    // Facts from the private repo's README, code and commit history.
    caseStudy: {
      question: "When your salary comes late and in pieces, how much are you still owed?",
      data: [
        "Work sessions, added by hand, imported from a calendar file (.ics), or synced from Google Calendar.",
        "Payments, recorded as they arrive, whatever the amount.",
        "Every client has its own currency, rates and pay cycle, so two jobs never mix.",
      ],
      method: [
        "Each session is priced by its type of work: per hour, per session, or a fixed amount for a milestone.",
        "What you earned, minus what you received, is what you are owed. It updates with every session and payment.",
        "Sessions are grouped into salary months that can start on any day. Each month has a window when the money is due, and after it the month counts as overdue.",
      ],
      shipped: [
        "A dashboard that opens with one number: what you are still owed.",
        "A PDF invoice for each salary month, and a formal payment request that lists the unpaid months with every session as evidence.",
        "Overdue reminders inside the app and by email, and Excel export.",
        "Private accounts, a free plan and a paid one. It installs on a phone like an app.",
      ],
      role: [
        "My idea. It started as a small Python script that compared the hours in my calendar with the salary I received, and I built the first web app from it.",
        "A friend then added accounts, several clients per user, the PDF documents, email alerts and the paid plan.",
        "I added the calendar file import, the due dates, dark mode, phone install, the setup steps for new users, and most of the automatic tests.",
        "The code is private.",
      ],
    },
  },
  {
    slug: "samsung-reviews",
    fields: ["Data science"],
    color: "#4d9bff",
    look: "reviews",
    mark: { src: "/work/samsung-logo.webp", width: 723, height: 240 },
    title: "What makes Samsung phone buyers unhappy",
    tier: "side",
    status: "Research with Asma Magdy · 2024, rebuilt 2026",
    oneLiner: "2,626 Amazon reviews of Samsung phones: what unhappy buyers write about, and which model finds them best.",
    headline: { value: "33%", label: "of unhappy buyers write about a return or warranty" },
    disciplines: ["Data science & AI", "Analysis"],
    stack: ["Python", "scikit-learn", "Keras", "MiniLM", "pandas"],
    repo: "HozaifaMoustafa/amazon-review-sentiment",
    live: { url: "/work/samsung-reviews/dashboard", label: "Open the dashboard" },
    image: "/work/samsung-reviews-cover.png",
    logos: [
      { src: "/work/samsung-logo.webp", alt: "Samsung", width: 723, height: 240 },
      { src: "/work/amazon-logo.webp", dark: "/logos/dark/amazon.webp", alt: "Amazon", width: 794, height: 240 },
    ],
    caseStudy: {
      question: "What do unhappy Samsung phone buyers write about, and can a model find them from the text alone?",
      data: [
        "4,892 rows of public Amazon reviews, collected in 2024 and written between 2012 and 2024.",
        "The search also returned cases, chargers, watches and other brands. 909 rows were not about a Samsung phone.",
        "Amazon repeats one review under every colour and size of a phone, which had put 1,157 repeats in the file.",
        "What is left is 2,626 English reviews. 452 of them gave 1 or 2 stars, and those are the unhappy buyers.",
      ],
      method: [
        "Eleven subjects, from battery to returns, found with word lists that anyone can read and check.",
        "Five ways to spot an unhappy buyer: the word list we used in 2024, word weights, two deep-learning networks, and a mix.",
        "The networks are Keras Sequential models that read the words in order. One starts from nothing, the other reads the output of a pretrained transformer.",
        "Every method is scored on the same five splits, and no review is scored by a model that trained on it.",
      ],
      shipped: [
        "Returns, refunds and warranty set unhappy buyers apart: 33% bring them up, against 9% of everyone else. Happy buyers talk about the camera.",
        "Word weights found 62% of the unhappy buyers. The 2024 word list found 50%.",
        "Deep learning reached 59%, so it didn't beat the simple model on this few reviews. Mixing the two reached 66%, a lead small enough to be chance.",
        "An interactive dashboard: filter by phone and year, and try the model on your own words.",
        "A tested Python package with CI. The reviews belong to the people who wrote them, so only counts are published.",
      ],
      role: [
        "A project by two: Asma Magdy and I worked on every part of it together. The 2024 work was presented at ESPC, IEEE Section Egypt.",
        "In 2026 I rebuilt it from the same files: new cleaning, the model comparison and the dashboard.",
        "An independent project, not made with Samsung or Amazon.",
      ],
      // Every number below is from the repo's results/summary.json and results/models.json.
      figures: [
        {
          step: "data",
          kind: "meters",
          title: "From scraped rows to real reviews",
          source: "The 2024 files, cleaned again in December 2026.",
          rows: [
            { label: "About a Samsung phone", part: 3983, whole: 4892, display: "3,983 of 4,892", note: "The rest are cases, chargers, watches, tablets and other brands." },
            { label: "Of those, not a repeat or empty", part: 2824, whole: 3983, display: "2,824 of 3,983", note: "The same review appears under every colour and size." },
            { label: "Of those, in English", part: 2626, whole: 2824, display: "2,626 of 2,824" },
          ],
        },
        {
          step: "shipped",
          kind: "bars",
          title: "Unhappy buyers found by each method",
          source: "2,626 reviews, five-fold cross-validation. Each method flags 452 reviews; picking at random finds 17%.",
          panels: [
            {
              title: "Share found",
              max: 100,
              bars: [
                { label: "Word weights + transformer network", value: 66, display: "66%", note: "95% range: 62 to 69%" },
                { label: "Word weights", value: 62, display: "62%", note: "95% range: 59 to 67%" },
                { label: "Network on a pretrained transformer", value: 59, display: "59%", note: "95% range: 55 to 63%" },
                { label: "Network from scratch", value: 56, display: "56%", note: "95% range: 52 to 60%" },
                { label: "TextBlob word list (2024)", value: 50, display: "50%", note: "95% range: 45 to 54%" },
              ],
            },
          ],
        },
      ],
    },
  },
];

export const SELECTED = PROJECTS.filter((p) => p.tier === "selected");
export const SIDE = PROJECTS.filter((p) => p.tier === "side");
/** Every project with its own page at /work/[slug]: the case studies, plus the other projects that have one. */
export const WITH_PAGE = PROJECTS.filter((p) => p.caseStudy);

/** What kind of work it is, in words: "Data engineering", "Data science & AI". */
export function projectKind(p: Project): string {
  return p.fields?.join(" & ") ?? p.disciplines[0];
}

/** Where a click on the project goes: its dashboard when it has one, or its case study. */
export function projectHome(p: Project): string {
  return p.live?.url ?? `/work/${p.slug}`;
}

/** The outbound link for a project, if it has one. */
export function projectLink(p: Project): { url: string; label: string } | undefined {
  const url = p.href ?? (p.repo ? `https://github.com/${p.repo}` : undefined);
  return url ? { url, label: p.hrefLabel ?? "GitHub" } : undefined;
}
