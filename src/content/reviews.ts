/*
 * Reviews (testimonials) shown on the home page.
 *
 * Real, approved quotes only (see "Content honesty" in DESIGN.md). Each one needs the person's written OK
 * to publish it under their name; record when and how in `consent`. Keep the quote in their words:
 * trim for length if needed, never rewrite. Arabic quotes: ask the person to approve the English translation.
 *
 * The section stays hidden until there are at least MIN_REVIEWS entries, so it never looks empty.
 */

export type Relation = "Colleague" | "Manager" | "Teacher" | "Student" | "Client" | "Teammate";

export type Review = {
  /** Their words, 1 to 4 sentences. */
  quote: string;
  name: string;
  /** Job title, e.g. "Data Engineer". */
  role: string;
  /** Where they work or study, e.g. "EraaSoft". */
  org: string;
  /** How they know Hozaifa. */
  relation: Relation;
  /** Optional public profile (LinkedIn). */
  link?: string;
  /** Who agreed and how, e.g. { date: "2027-01-05", via: "WhatsApp" }. Never shown on the site. */
  consent: { date: string; via: string };
};

export const MIN_REVIEWS = 3;

export const REVIEWS: Review[] = [];
