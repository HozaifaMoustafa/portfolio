/*
 * Featured production projects for the landing page.
 *
 * Only real, approved work goes here (see "Content honesty" in DESIGN.md).
 * While this list is empty, the Production work section shows its empty state.
 * Each project links to /work/[slug], so add that page when you add a project.
 */

export type Project = {
  slug: string;
  title: string;
  /** One or two sentences: the problem and what changed for the people using it. */
  summary: string;
  /** Tools and stack, shown in mono. */
  stack: string[];
  /** Optional cover image under /public, e.g. "/work/sales-dashboard.png". */
  image?: string;
};

export const PROJECTS: Project[] = [];
