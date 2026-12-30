/*
 * Student showcase: data projects students build with Hozaifa, from the courses or from outside them.
 *
 * Rules (see docs/architecture.md → "How the student showcase works"):
 * - Only real student work, added after Hozaifa approves it. Never sample or placeholder entries.
 * - Every entry records the team's consent (who agreed and when). No consent, no entry.
 * - Names exactly as the students asked to be shown (a team name is fine).
 * - The course files are confidential. A project built on them shows its screenshot only: a published dashboard
 *   lets anyone read the rows behind it. Live dashboards are for public data and data the team made itself.
 */

export const DOMAINS = ["Retail", "Engineering", "Medical", "Finance", "E-commerce", "Sports"] as const;
export type Domain = (typeof DOMAINS)[number];

export const TOOLS = ["Excel", "Power BI", "SQL", "Python"] as const;
export type Tool = (typeof TOOLS)[number];

/** Where a project's data comes from. */
export const DATA_KINDS = [
  { value: "public", label: "A public dataset" },
  { value: "own", label: "Data we made or collected" },
  { value: "course", label: "The course files" },
] as const;
export type DataKind = (typeof DATA_KINDS)[number]["value"];

/** A first question for each domain, for students who want a place to start. General ones, not the course briefs. */
export const STARTERS: Record<Domain, string> = {
  Retail: "Which products earn the shelf space they take?",
  Engineering: "Which step causes most of the delays?",
  Medical: "Who waits the longest, and at what hours?",
  Finance: "What changes in the months before a customer falls behind on payments?",
  "E-commerce": "Where do buyers leave before they pay?",
  Sports: "What do winning teams do differently away from home?",
};

/** The largest CV a student can upload. */
export const MAX_CV = 2 * 1024 * 1024;

export type EmbedKind = "powerbi" | "tableau" | "looker" | "streamlit" | "hf";

export type ShowcaseEntry = {
  slug: string;
  title: string;
  /** Names as the students want them shown, or a team name. */
  team: string[];
  /** Each member with what they chose to show. Only when the team is credited with full names. */
  people?: { name: string; role?: string; linkedin?: string; cv?: string }[];
  /** e.g. "EraaSoft · Data analysis diploma · 2026" */
  cohort: string;
  domain: Domain;
  tool: Tool;
  /** Who the project is for, if anyone (a course brief names a fictional company). */
  company?: string;
  data: { kind: DataKind; /** Name of the public dataset, or how the team made its data. */ source?: string; url?: string };
  /** Two or three sentences: the business question and what the team found. */
  summary: string;
  findings?: string[];
  /** A live dashboard or app. Only the hosts in embedSrc() are accepted. */
  embed?: { kind: EmbedKind; url: string };
  /** A screenshot under /public/showcase (16:10), shown on the card and when there is no embed. */
  cover?: string;
  links?: { label: string; url: string }[];
  /** Who agreed to publication, and when (YYYY-MM-DD). Required. */
  consent: { by: string; date: string };
};

export const SHOWCASE: ShowcaseEntry[] = [];

/**
 * Turns a public share link into an embeddable URL, or returns null if the host isn't one we allow.
 * Students paste the normal share link; this adds the embed parameters each service needs.
 */
export function embedSrc(kind: EmbedKind, raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  switch (kind) {
    case "powerbi":
      // "Publish to web" links look like https://app.powerbi.com/view?r=...
      return u.hostname === "app.powerbi.com" && u.pathname === "/view" && u.searchParams.get("r") ? u.toString() : null;
    case "tableau": {
      if (u.hostname !== "public.tableau.com") return null;
      // /app/profile/<user>/viz/<workbook>/<sheet>  or  /views/<workbook>/<sheet>
      const m = u.pathname.match(/\/(?:app\/profile\/[^/]+\/viz|views)\/([^/]+)\/([^/?#]+)/);
      return m ? `https://public.tableau.com/views/${m[1]}/${m[2]}?:embed=y&:showVizHome=no&:display_count=no` : null;
    }
    case "looker":
      if (u.hostname !== "lookerstudio.google.com") return null;
      if (u.pathname.startsWith("/embed/reporting/")) return u.toString();
      if (u.pathname.startsWith("/reporting/")) return `https://lookerstudio.google.com/embed${u.pathname}`;
      return null;
    case "streamlit":
      if (!u.hostname.endsWith(".streamlit.app")) return null;
      u.searchParams.set("embed", "true");
      return u.toString();
    case "hf":
      return u.hostname.endsWith(".hf.space") ? u.toString() : null;
  }
}

/** Power BI hands out a link and an <iframe> code. Either can be pasted: this keeps only the link inside. */
export function pastedLink(raw: string): string {
  const src = raw.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
  return (src ?? raw).trim().replace(/&amp;/g, "&");
}

/** What to do about a dashboard link that only opens for people signed in to the owner's workspace. Null if it's fine. */
export function linkProblem(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const publish = "Open the report in Power BI and choose File, Embed report, Publish to web, then paste the link it gives you.";
  if (/(^|\.)powerbi\.com$/.test(u.hostname) && !embedSrc("powerbi", raw)) {
    return `This Power BI link only opens for people in your workspace. ${publish}`;
  }
  if (u.pathname.toLowerCase().endsWith(".pbix")) {
    return `This is the Power BI file, so visitors can't open it in the browser. ${publish}`;
  }
  if (u.hostname.endsWith(".online.tableau.com")) {
    return "This Tableau link needs a sign-in. Save the workbook to Tableau Public and paste that link.";
  }
  return null;
}

export const EMBED_LABEL: Record<EmbedKind, string> = {
  powerbi: "Power BI report",
  tableau: "Tableau dashboard",
  looker: "Looker Studio report",
  streamlit: "Streamlit app",
  hf: "Hugging Face app",
};
