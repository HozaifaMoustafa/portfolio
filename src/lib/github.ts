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
