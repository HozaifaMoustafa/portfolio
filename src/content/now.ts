/*
 * The /now page's fallback text, used until a version is published from /admin/now.
 * Drafted only from facts already on the site (about page, projects). It stays hidden until Hozaifa
 * approves it: set `approved: true` only after they say so. Update `updated` whenever the text changes.
 */
export const NOW_DRAFT = {
  approved: true,
  updated: "2026-12-28",
  body: `## Work

Operation and automation engineer at **Arcay** since June 2026, remote. I built the AI-agent booking system for Arcay Studio, an AI agent for architectural engineering.

## Teaching

Teaching data analysis at **EraaSoft** since September 2026: Excel, Power BI, SQL and Python, in Arabic and English. The [student showcase](/showcase) is open to any student who wants to build a data project with me.

## Building

The [NYC taxi × weather pipeline](/work/nyc-taxi-weather), in public, on a 23-week data engineering roadmap. Week 18 is done: a full year of rides, a monthly Airflow run, Databricks, and a [dashboard](/dashboards/nyc-taxi.html) you can open. The latest step was streaming: [live Wikipedia edits](/work/live-wiki-edits) through Kafka.

## On this site

Writing [notes](/notes) and building the [Lab](/lab): small data tools that run in your browser, such as a CV checker and a cleaner for messy Excel files.

## Where

Alexandria, Egypt.`,
};
