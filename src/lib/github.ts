import { cacheLife } from "next/cache";

/*
 * Live star counts for the featured repos, refreshed about once a day.
 * Uses the public GitHub API without a token (60 requests an hour is plenty at this rate).
 * Any failure returns an empty map, and the cards fall back to the numbers in projects.ts.
 */
export async function getRepoStars(repos: string[]): Promise<Record<string, number>> {
  "use cache";
  cacheLife("days");

  const entries = await Promise.all(
    repos.map(async (repo) => {
      try {
        const res = await fetch(`https://api.github.com/repos/${repo}`, {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(4000),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { stargazers_count?: number };
        return typeof data.stargazers_count === "number" ? ([repo, data.stargazers_count] as const) : null;
      } catch {
        return null;
      }
    }),
  );

  return Object.fromEntries(entries.filter((e) => e !== null));
}

/*
 * Contribution calendar for the Contact section's star field: one star per day for the last year.
 * Same GraphQL query and levels as the profile README (HozaifaMoustafa/HozaifaMoustafa, scripts/render_profile.py).
 * Needs GITHUB_TOKEN in Vercel (a fine-grained token with public, read-only access); without it the block is hidden.
 * GITHUB_GRAPHQL_URL is only for local tests against a mock.
 */

export type ContribDay = { date: string; count: number; weekday: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = {
  total: number;
  current: number;
  longest: number;
  active: number;
  busiest: number;
  weeks: ContribDay[][];
};

const LOGIN = "HozaifaMoustafa";
const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
  }
}`;

type Calendar = {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number; weekday: number }[] }[];
};

export function summarise(cal: Calendar): Contributions {
  const flat = cal.weeks.flatMap((w) => w.contributionDays);
  const counts = flat.map((d) => d.contributionCount);
  let longest = 0;
  let run = 0;
  for (const c of counts) {
    run = c > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = counts.length - 1; i >= 0; i--) {
    if (counts[i] > 0) current++;
    else if (i === counts.length - 1) continue; // today may still be empty
    else break;
  }
  const nz = counts.filter((c) => c > 0).sort((a, b) => a - b);
  const q = nz.length ? [0.25, 0.5, 0.75].map((f) => nz[Math.floor(nz.length * f)]) : [1, 2, 3];
  const level = (c: number) => (c === 0 ? 0 : 1 + q.filter((t) => c > t).length) as ContribDay["level"];
  return {
    total: cal.totalContributions,
    current,
    longest,
    active: nz.length,
    busiest: nz.length ? nz[nz.length - 1] : 0,
    weeks: cal.weeks.map((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday, level: level(d.contributionCount) })),
    ),
  };
}

export async function getContributions(): Promise<Contributions | null> {
  "use cache";
  cacheLife("days");
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(process.env.GITHUB_GRAPHQL_URL ?? "https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-site" },
      body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { user?: { contributionsCollection?: { contributionCalendar?: Calendar } } } };
    const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal?.weeks?.length) return null;
    return summarise(cal);
  } catch {
    return null;
  }
}
