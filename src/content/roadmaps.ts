/*
 * The data roadmaps: a map of the data world and the data analysis roadmap.
 *
 * The data analysis modules are a short version of the diploma Hozaifa teaches (Foundations → Excel →
 * Power BI → SQL → Python, each tool ending in a capstone) plus the extra modules from the private-client
 * roadmap builder. Source: Hozaifa's private teaching repo. Never link that repo or copy its datasets,
 * answer keys or company names; only the course structure is summarised here.
 *
 * Hours: in the diploma each module is one 5-hour guided session (Foundations is a short lecture and the
 * extras are 2–3 h). Self-study time is an estimate: guided hours × 2, for practice.
 */

export type Tool = "foundations" | "excel" | "powerbi" | "sql" | "python" | "career" | "extra" | "ml";

export type Module = {
  id: string;
  tool: Tool;
  title: string;
  /** What you can do after it, in one line. */
  outcome: string;
  /** Short topic list, specific but not exhaustive. */
  topics: string[];
  /** Guided hours in the course (the estimate for self-study is double). */
  guided: number;
  /** Only works on Windows (Power BI Desktop, Power Query PDF import, Excel's Data Model). */
  windowsOnly?: string;
  /** Optional link, e.g. a free resource on this site. */
  link?: { href: string; label: string };
};

export const TOOL_INFO: Record<Tool, { name: string; project?: string }> = {
  foundations: { name: "Foundations" },
  excel: {
    name: "Excel",
    project: "Capstone: pick a business domain, clean its messy files, build the model and a one-page dashboard, then present it in 10 minutes.",
  },
  powerbi: {
    name: "Power BI",
    project: "Capstone: the same company in Power BI, with 15 or more measures, drillthrough and row-level security, presented in 10 minutes.",
  },
  sql: {
    name: "SQL",
    project: "Capstone: design the company's database, load the raw files through a staging table, and feed Power BI from a view.",
  },
  python: {
    name: "Python",
    project: "Capstone: the same company again, in a notebook and a script that rebuilds the monthly report from a new file.",
  },
  ml: { name: "Machine learning (optional)" },
  extra: { name: "For people who already work with data" },
  career: { name: "Show your work" },
};

export const MODULES: Module[] = [
  {
    id: "foundations",
    tool: "foundations",
    title: "How data work is done",
    outcome: "Know what analysts actually do, and the words everyone else will use.",
    topics: [
      "Data vs information; numeric vs categorical data",
      "Structured, semi-structured and unstructured data",
      "The four types of analytics: what happened, why, what will happen, what to do",
      "The analysis life cycle and ETL",
      "Mean, median, mode, quantiles and variance",
    ],
    guided: 3,
  },

  // Excel
  {
    id: "excel-formulas",
    tool: "excel",
    title: "Formulas and lookups",
    outcome: "Answer questions from one table with formulas you can check.",
    topics: [
      "Relative and absolute references",
      "IF, IFS and nested logic; SUMIFS",
      "XLOOKUP and INDEX/MATCH",
      "Dates: DATEDIF, NETWORKDAYS, EDATE",
      "Data validation and conditional formatting",
    ],
    guided: 5,
  },
  {
    id: "excel-pq",
    tool: "excel",
    title: "Power Query: combine and clean",
    outcome: "Turn a pile of monthly files into one clean table that refreshes with one click.",
    topics: ["Append and merge queries", "Clean text and remove duplicates", "Combine every file in a folder", "Unpivot a wide table"],
    guided: 5,
  },
  {
    id: "excel-model",
    tool: "excel",
    title: "Data model and PivotTables",
    outcome: "Connect several tables and answer new questions in minutes.",
    topics: [
      "Star schema: facts and dimensions",
      "Relationships and a calendar table",
      "PivotTables: % of total, growth, timelines",
      "Your first measure",
    ],
    guided: 5,
    windowsOnly: "Excel's Data Model needs Excel for Windows.",
  },
  {
    id: "excel-dashboard",
    tool: "excel",
    title: "Dashboard and insights",
    outcome: "Build a one-page dashboard a manager understands in five seconds.",
    topics: [
      "KPI cards, charts and slicers",
      "Layout, chart choice, colour, decluttering",
      "Form controls, navigation and protection",
      "Business question → data → analysis → insight → decision",
    ],
    guided: 5,
  },

  // Power BI
  {
    id: "pbi-model",
    tool: "powerbi",
    title: "From Excel to Power BI: data in, model up",
    outcome: "Rebuild your Excel model in Power BI, with data that refreshes.",
    topics: [
      "Power Query in Power BI, with a file-path parameter",
      "A proper calendar table",
      "Relationships: cardinality, filter direction, inactive relationships",
      "First page: cards, bars, lines, slicers",
    ],
    guided: 5,
    windowsOnly: "Power BI Desktop runs on Windows only.",
  },
  {
    id: "pbi-dax",
    tool: "powerbi",
    title: "DAX that answers business questions",
    outcome: "Write the measures a real report needs, and know why a number is wrong.",
    topics: [
      "Measures vs calculated columns",
      "Row context vs filter context; CALCULATE",
      "% of total with ALL and REMOVEFILTERS; SUMX; DIVIDE and VAR",
      "Time intelligence: YTD, last year, YoY, rolling 3 months",
    ],
    guided: 5,
    windowsOnly: "Power BI Desktop runs on Windows only.",
  },
  {
    id: "pbi-design",
    tool: "powerbi",
    title: "Report design and interactivity",
    outcome: "Make a report people explore on their own.",
    topics: [
      "Choosing visuals, themes and colour with meaning",
      "Drill down, drillthrough and report-page tooltips",
      "Bookmarks, buttons and field parameters",
      "Mobile layout",
    ],
    guided: 5,
    windowsOnly: "Power BI Desktop runs on Windows only.",
  },
  {
    id: "pbi-share",
    tool: "powerbi",
    title: "Share it safely",
    outcome: "Publish a report that refreshes itself and shows each person only their data.",
    topics: [
      "Publish to the Power BI Service: workspaces and apps",
      "Scheduled refresh and the gateway",
      "Row-level security, static and dynamic",
      "Performance Analyzer basics",
    ],
    guided: 5,
  },

  // SQL
  {
    id: "sql-one-table",
    tool: "sql",
    title: "Reading one table, cleanly",
    outcome: "Pull exactly the rows you need straight from a database.",
    topics: [
      "SELECT, WHERE, ORDER BY, TOP, DISTINCT",
      "NULL and why it breaks comparisons",
      "CASE, text and date functions",
      "TRY_CAST for dirty values",
    ],
    guided: 5,
  },
  {
    id: "sql-combine",
    tool: "sql",
    title: "Summarising and combining",
    outcome: "Join tables without silently inflating your totals.",
    topics: [
      "Aggregates, GROUP BY and HAVING",
      "The order a query really runs in",
      "Inner, left, full and self joins",
      "The join that multiplies rows; finding unmatched rows; UNION",
    ],
    guided: 5,
  },
  {
    id: "sql-analyst",
    tool: "sql",
    title: "Analyst-level queries",
    outcome: "Answer the questions a PivotTable can't.",
    topics: [
      "Subqueries, EXISTS and CTEs",
      "Ranking functions and the ties trap",
      "Running totals and share of total with window functions",
      "LAG/LEAD for month-on-month and year-on-year; top-N per group",
    ],
    guided: 5,
  },
  {
    id: "sql-build",
    tool: "sql",
    title: "Build the database, feed Power BI",
    outcome: "Design a clean database and serve reports from it.",
    topics: [
      "Normalisation to 3NF, in plain terms",
      "CREATE TABLE with keys and constraints",
      "Load raw files through a staging table; transactions",
      "Views as the reporting layer; indexes and filters that can use them",
    ],
    guided: 5,
  },

  // Python
  {
    id: "py-first",
    tool: "python",
    title: "Python for analysts, first DataFrame",
    outcome: "Read a file into pandas and explore it confidently.",
    topics: [
      "Just enough Python: types, lists, dictionaries, loops, one function",
      "Reading an error message, bottom line first",
      "pandas: read, inspect, data types",
      "Select, filter, sort and add columns",
    ],
    guided: 5,
  },
  {
    id: "py-clean",
    tool: "python",
    title: "Cleaning and combining",
    outcome: "Clean and combine messy files, and prove nothing was lost.",
    topics: [
      "Missing values, text and dates that fail to parse",
      "Duplicates on a business key",
      "A folder of files, Excel sheets and JSON",
      "Merges that check themselves; a reconciliation printout",
    ],
    guided: 5,
  },
  {
    id: "py-analyse",
    tool: "python",
    title: "Summarising and analysing",
    outcome: "Get the same answers as SQL and Power BI, in a few lines.",
    topics: [
      "groupby, pivot_table and melt",
      "Ranking and top-N per group",
      "Time series: monthly totals, MoM/YoY, rolling averages",
      "Reading a SQL view and checking totals across three tools",
    ],
    guided: 5,
  },
  {
    id: "py-charts",
    tool: "python",
    title: "Charts, statistics and automation",
    outcome: "Turn a notebook into a script that writes next month's report by itself.",
    topics: [
      "One chart per question, with the finding as its title",
      "Distributions, outliers and mean vs median",
      "Correlation, and why it isn't cause",
      "A script that writes a multi-sheet Excel report",
    ],
    guided: 5,
  },

  // Optional bridge to data science
  {
    id: "ml-intro",
    tool: "ml",
    title: "First step into machine learning",
    outcome: "Train a simple model and judge it honestly against a baseline.",
    topics: [
      "Regression vs classification; features and target",
      "Train/test split, fit, predict, score",
      "Baselines, the confusion matrix, precision and recall",
      "Overfitting and data leakage",
    ],
    guided: 5,
  },

  // For people who already work with data (from the private-client builder)
  {
    id: "pdf-data",
    tool: "extra",
    title: "Data out of PDFs",
    outcome: "Stop copying tables out of PDF reports by hand.",
    topics: [
      "Power Query: Get Data → From PDF",
      "Tables that run over several pages",
      "Combine a whole folder of PDFs",
      "Check row counts; scanned PDFs need OCR first",
    ],
    guided: 3,
    windowsOnly: "Power Query's PDF import needs Excel for Windows or Power BI Desktop.",
  },
  {
    id: "automate-inbox",
    tool: "extra",
    title: "Automate the inbox",
    outcome: "Daily files save themselves into the folder your report reads.",
    topics: [
      "Power Automate: save email attachments to a folder",
      "Power Query picks them up; refresh does the rest",
      "Check your company allows cloud tools first",
    ],
    guided: 2,
  },
  {
    id: "ai-assist",
    tool: "extra",
    title: "AI assistants for analysis",
    outcome: "Use AI to write formulas and draft commentary, safely.",
    topics: [
      "Ask for formulas, queries and explanations of a file",
      "Draft the commentary, then check every number",
      "What you must never paste in",
    ],
    guided: 2,
  },
  {
    id: "forecast",
    tool: "extra",
    title: "Targets, trends and simple forecasts",
    outcome: "Compare actuals with targets and show where things are heading.",
    topics: ["Targets vs actual", "Excel's Forecast Sheet and trend lines", "What-if analysis"],
    guided: 2,
  },

  // Career
  {
    id: "present",
    tool: "career",
    title: "Presenting numbers to decision-makers",
    outcome: "Turn a dashboard into a decision in a five-minute talk.",
    topics: ["A number, a comparison, a decision", "A one-page story", "What to cut", "Handling questions"],
    guided: 2,
  },
  {
    id: "brand",
    tool: "career",
    title: "Your portfolio and LinkedIn",
    outcome: "Make recruiters understand your work in two minutes.",
    topics: [
      "A headline built as role | tools | impact",
      "Project READMEs that pass the two-minute test",
      "Show your Power BI model, not just the visuals",
      "A one-week plan to launch",
    ],
    guided: 2,
    link: { href: "/teaching/personal-branding-for-data-analysts.pdf", label: "Slides from the masterclass (PDF)" },
  },
];

export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<string, Module>;

/** The course order, as taught. */
export const COURSE_PATH: Tool[] = ["foundations", "excel", "powerbi", "sql", "python"];

/** The map of the data world on /roadmaps. Only data analysis is written so far. */
export type Track = {
  slug: string;
  name: string;
  oneLiner: string;
  does: string;
  tools: string[];
  ready: boolean;
  /** Who built the roadmap. Shown on the hub card, the track page and its preview card. */
  by?: string;
};

/** Asma Magdy co-built the data analysis roadmap and its course materials; Hozaifa asked for joint credit. */
export const DA_AUTHORS = "Hozaifa Moustafa and Asma Magdy";

export const TRACKS: Track[] = [
  {
    slug: "data-analysis",
    name: "Data analysis",
    oneLiner: "Turn data into answers and decisions.",
    does: "Reports, dashboards and the numbers behind a decision: what happened, why, and what to do next.",
    tools: ["Excel", "Power BI", "SQL", "Python"],
    ready: true,
    by: DA_AUTHORS,
  },
  {
    slug: "data-engineering",
    name: "Data engineering",
    oneLiner: "Build the pipelines everyone else relies on.",
    does: "Moving, cleaning and storing data on a schedule, so the same input always gives the same table.",
    tools: ["SQL", "Python", "Docker", "Cloud"],
    ready: false,
  },
  {
    slug: "data-science",
    name: "Data science",
    oneLiner: "Predict and recommend, with models you can trust.",
    does: "Models tested on data they haven't seen: forecasts, classifications and recommendations.",
    tools: ["Python", "Statistics", "Machine learning"],
    ready: false,
  },
];

/** What every track shares. */
export const SHARED_BASE = [
  { title: "How data works", text: "Types of data, the four types of analytics, and the life cycle from raw files to a decision." },
  { title: "SQL", text: "Every data job reads from databases. It's the one tool all three tracks use daily." },
  { title: "Python", text: "Analysts use it to automate, engineers to build pipelines, scientists to train models." },
  { title: "Business questions", text: "Starting from the decision someone has to make, not from the tool." },
];
