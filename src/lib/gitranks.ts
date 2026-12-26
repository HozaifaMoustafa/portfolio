import { cacheLife } from "next/cache";

/*
 * Live GitHub ranks from GitRanks, refreshed about once a day.
 * GitRanks only publishes a badge image whose text is drawn as outlines, so we take those outlines (rank and
 * label) and draw them in the site's own colours. The badge's avatar is left out on purpose: no photo on the site.
 * Same method as the profile README (HozaifaMoustafa/HozaifaMoustafa, scripts/render_profile.py).
 * Any failure or layout change returns null and the block hides. GITRANKS_BADGE_URL is only for local tests.
 */

/** One line of badge text: its outline, plus the box and baseline to place it by. */
export type Outline = { d: string; x: number; width: number; baseline: number; capHeight: number };
export type Rank = { rank: Outline; label: Outline };

export const GITRANKS_PROFILE = "https://gitranks.com/profile/HozaifaMoustafa";
const BADGE = "https://gitranks.com/badge/user/HozaifaMoustafa/profile-card.svg";

function box(d: string) {
  const n = (d.match(/-?[0-9.]+/g) ?? []).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

function outline(d: string): Outline {
  const all = box(d);
  // The first contour ("#", or the label's first letter) stands on the baseline.
  const first = box(d.slice(0, d.indexOf("Z") + 1));
  return { d, x: all.x0, width: all.x1 - all.x0, baseline: first.y1, capHeight: first.y1 - first.y0 };
}

export function parseRanks(svg: string): Rank[] | null {
  const start = svg.indexOf('<g class="d">');
  if (start < 0) return null;
  // Only plain path data gets through, so nothing else from the badge can reach the page.
  const paths = [...svg.slice(start).matchAll(/<path fill="#[0-9a-f]{6}" d="([MLQCZ0-9 .,-]+)"/g)].map((m) => m[1]);
  const texts = paths.slice(2); // the site name and login come first
  if (texts.length < 2 || texts.length > 8 || texts.length % 2) return null;
  const out: Rank[] = [];
  for (let i = 0; i < texts.length; i += 2) out.push({ rank: outline(texts[i]), label: outline(texts[i + 1]) });
  return out.every((r) => [r.rank, r.label].every((o) => o.width > 0 && o.capHeight > 0)) ? out : null;
}

export async function getRanks(): Promise<Rank[] | null> {
  "use cache";
  cacheLife("days");
  try {
    const res = await fetch(process.env.GITRANKS_BADGE_URL ?? BADGE, {
      headers: { "User-Agent": "portfolio-site" },
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const ranks = parseRanks(await res.text());
      if (ranks) return ranks;
    }
  } catch {
    // fall through
  }
  cacheLife("hours"); // try again sooner than a day after a failure
  return null;
}
