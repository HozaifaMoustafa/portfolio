/*
 * Reviews (testimonials) shown on the home page. The ones people send at /testimonial are in the database
 * (src/lib/reviews-db.ts); this file holds those that came another way.
 *
 * Real, approved quotes only (see "Content honesty" in DESIGN.md). Record in `consent` when and how the
 * person agreed (or where they published it themselves, e.g. a LinkedIn recommendation). Keep the quote
 * in their words: trim with "…" if needed, never rewrite. Arabic quotes stay in Arabic.
 *
 * One review shows as a single featured quote; two or more show as a grid of cards.
 */

export const RELATIONS = ["Colleague", "Client", "Teammate", "Manager", "Teacher", "Student"] as const;
export type Relation = (typeof RELATIONS)[number];

export type Review = {
  /** Their words, 1 to 4 sentences. */
  quote: string;
  name: string;
  /** Job title, e.g. "Data Engineer". */
  role: string;
  /** Where they work or study, e.g. "EraaSoft". Empty when they gave none. */
  org: string;
  /** How they know Hozaifa. */
  relation: Relation;
  /** Optional: where they worked or studied together, e.g. "Data Analytics track, 2024". */
  context?: string;
  /** Optional link to the full text (e.g. the LinkedIn recommendation). */
  source?: { label: string; href: string };
  /** Who agreed and how. Never shown on the site. */
  consent: { date: string; via: string };
};

export const MIN_REVIEWS = 1;

export const REVIEWS: Review[] = [
  {
    // Excerpt from her LinkedIn recommendation (13 Dec 2024). Trimmed, not reworded.
    quote:
      "His project work stood out for its precision, creativity, and attention to detail, reflecting both his technical proficiency and critical thinking skills. … He actively contributed to group discussions, supported his peers, and approached every challenge with enthusiasm and determination.",
    name: "Sara Beshir, PhD",
    role: "Lecturer",
    org: "Ministry of Communications and IT (MCIT), Egypt",
    relation: "Teacher",
    context: "Data Analytics track, 2024",
    source: {
      label: "Full recommendation on LinkedIn",
      href: "https://www.linkedin.com/in/hozaifamoustafa/details/recommendations/",
    },
    consent: {
      date: "2024-12-13",
      via: "Public LinkedIn recommendation; Hozaifa sent it for the site on 2026-12-19",
    },
  },
];
