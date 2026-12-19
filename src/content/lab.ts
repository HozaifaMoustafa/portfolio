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
];
