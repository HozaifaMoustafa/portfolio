import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { PROJECTS, type Project, type ProjectFacts } from "@/content/projects";

/*
 * Each project tells its own story: PORTFOLIO.md at the root of its repo (template: docs/portfolio-file.md).
 * The lines between the two --- replace the title, status, summary and tools written in projects.ts, about an hour
 * after they are pushed. A missing file, a field with a mistake or GitHub being down keeps the text from projects.ts.
 *
 * Only public repos in Hozaifa's own account are read: nobody else can change words on this site.
 * PORTFOLIO_FILES_URL is only for local tests against a mock.
 */

const OWNER = "HozaifaMoustafa/";
const RAW = process.env.PORTFOLIO_FILES_URL ?? "https://raw.githubusercontent.com";

const text = (max: number) => z.string().trim().min(2).max(max);
const FIELDS = {
  title: text(60),
  status: text(90),
  // The template's own example sentence is not a summary.
  summary: text(260).refine((s) => !s.startsWith("One or two sentences")),
  building: z.enum(["true", "false"]).transform((v) => v === "true"),
  stack: z.array(text(30)).min(1).max(14),
};

const unquote = (v: string) => v.trim().replace(/^(["'])(.*)\1$/, "$2").trim();

/** Reads the simple `key: value` lines at the top of the file; a list is `[a, b]` or one `- item` a line. */
export function readFacts(file: string): { facts: ProjectFacts; ignored: string[] } {
  const top = /^\uFEFF?\s*---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(file)?.[1];
  if (!top) return { facts: {}, ignored: ["no --- block at the top"] };
  const raw: Record<string, string | string[]> = {};
  let list = "";
  for (const line of top.split(/\r?\n/)) {
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (item && list) {
      raw[list] = [...(Array.isArray(raw[list]) ? raw[list] : []), unquote(item[1])];
      continue;
    }
    const pair = /^([a-z]+)\s*:\s*(.*)$/i.exec(line);
    if (!pair) continue;
    const key = pair[1].toLowerCase();
    const value = pair[2].trim();
    list = value ? "" : key;
    if (value) raw[key] = /^\[.*\]$/.test(value) ? value.slice(1, -1).split(",").map(unquote).filter(Boolean) : unquote(value);
  }
  const ignored: string[] = [];
  const read = <K extends keyof typeof FIELDS>(key: K): z.output<(typeof FIELDS)[K]> | undefined => {
    if (raw[key] === undefined) return undefined;
    const r = FIELDS[key].safeParse(raw[key]);
    if (r.success) return r.data as z.output<(typeof FIELDS)[K]>;
    ignored.push(key);
    return undefined;
  };
  const found = { title: read("title"), status: read("status"), building: read("building"), oneLiner: read("summary"), stack: read("stack") };
  return { facts: Object.fromEntries(Object.entries(found).filter(([, v]) => v !== undefined)), ignored };
}

async function factsOf(repo: string, branch: string): Promise<ProjectFacts> {
  "use cache";
  let file: string | null = null;
  try {
    const res = await fetch(`${RAW}/${repo}/${branch}/PORTFOLIO.md`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) file = (await res.text()).slice(0, 20_000);
    else if (res.status !== 404) throw new Error(`GitHub answered ${res.status}`);
    cacheLife("hours");
  } catch (err) {
    // Asked again soon, so a short outage doesn't bring the old text back for an hour.
    cacheLife("minutes");
    console.warn(`PORTFOLIO.md of ${repo} wasn't read:`, err instanceof Error ? err.message : err);
    return {};
  }
  if (file === null) return {};
  const { facts, ignored } = readFacts(file);
  if (ignored.length) console.warn(`PORTFOLIO.md of ${repo}: ignored ${ignored.join(", ")}`);
  return facts;
}

/** The branch the project links to, or the repo's default one. */
const branchOf = (p: Project) => /\/tree\/(.+)$/.exec(p.href ?? "")?.[1] ?? "HEAD";

/** What each project's own file says, by slug. */
export async function getProjectFacts(): Promise<Record<string, ProjectFacts>> {
  const own = PROJECTS.filter((p) => p.repo?.startsWith(OWNER));
  return Object.fromEntries(await Promise.all(own.map(async (p) => [p.slug, await factsOf(p.repo!, branchOf(p))] as const)));
}
