/*
 * Student showcase: capstone projects from the data analysis diploma Hozaifa teaches (EraaSoft first).
 *
 * Rules (see HANDOFF.md → "Student showcase"):
 * - Only real student work, added after Hozaifa approves it. Never sample or placeholder entries.
 * - Every entry records the team's consent (who agreed and when). No consent, no entry.
 * - Names exactly as the students asked to be shown (a team name is fine).
 * - The course companies and datasets are fictional (built for the course), so dashboards may be published
 *   publicly (Power BI "Publish to web", Tableau Public, Looker Studio). Each page says the data is fictional.
 */

export const DOMAINS = ["Retail", "Engineering", "Medical", "Finance", "E-commerce", "Sports"] as const;
export type Domain = (typeof DOMAINS)[number];

export const TOOLS = ["Excel", "Power BI", "SQL", "Python"] as const;
export type Tool = (typeof TOOLS)[number];

export type EmbedKind = "powerbi" | "tableau" | "looker" | "streamlit" | "hf";

export type ShowcaseEntry = {
  slug: string;
  title: string;
  /** Names as the students want them shown, or a team name. */
  team: string[];
  /** e.g. "EraaSoft · Data analysis diploma · 2026" */
  cohort: string;
  domain: Domain;
  tool: Tool;
  /** The fictional course company the project is about, e.g. "Oasis Fashion & Footwear". */
  company: string;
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

export const EMBED_LABEL: Record<EmbedKind, string> = {
  powerbi: "Power BI report",
  tableau: "Tableau dashboard",
  looker: "Looker Studio report",
  streamlit: "Streamlit app",
  hf: "Hugging Face app",
};
