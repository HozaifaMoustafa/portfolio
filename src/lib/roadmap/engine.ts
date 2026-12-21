import { MODULE_BY_ID, MODULES, type Tool } from "@/content/roadmaps";

/*
 * Turns someone's answers into a personal data analysis roadmap. Pure and deterministic, so it runs in the
 * browser (instant, free, no data sent) and on the server. The rules follow Hozaifa's private-client roadmap
 * builder: start from what the person needs at the end, skip what they already know, and order modules as
 * get the data in → connect it → answer questions → show it → automate → present.
 * The optional AI step can only add or drop modules from the catalog and add short notes (see Overrides).
 */

export type Who = "student" | "switcher" | "professional" | "manager";
export type Goal = "job" | "faster" | "decide" | "next";
export type Level = 0 | 1 | 2;
export type DataSource = "files" | "pdfs" | "email" | "database" | "none";
export type Audience = "me" | "team" | "management";

export type Answers = {
  who: Who;
  goal: Goal;
  levels: { excel: Level; powerbi: Level; sql: Level; python: Level };
  hours: number; // per week
  deadline: 0 | 4 | 12 | 26; // weeks, 0 = no deadline
  computer: "windows" | "mac";
  data: DataSource[];
  audience: Audience;
};

export type Overrides = { intro?: string; add?: string[]; drop?: string[]; notes?: Record<string, string> };

export type Status = "learn" | "review" | "skip";

export type PlanItem = {
  id: string;
  status: Status;
  /** Self-study hours (guided × 2; halved for a review, 0 when skipped). */
  hours: number;
  weekFrom?: number;
  weekTo?: number;
  notes: string[];
};

export type Plan = {
  headline: string;
  why: string[];
  items: PlanItem[];
  later: PlanItem[];
  totalHours: number;
  weeks: number;
  warnings: string[];
  intro?: string;
};

const TOOL_LEVEL: Partial<Record<Tool, keyof Answers["levels"]>> = {
  excel: "excel",
  powerbi: "powerbi",
  sql: "sql",
  python: "python",
};

const byTool = (t: Tool) => MODULES.filter((m) => m.tool === t).map((m) => m.id);

/** Which modules, in which order, before skipping and cutting. */
function chooseModules(a: Answers): { core: string[]; later: string[]; why: string[]; essential: string[]; short: boolean } {
  const why: string[] = [];
  const knowsWork = a.who === "professional" || a.who === "manager";
  const shortPath = knowsWork && (a.goal === "faster" || a.goal === "decide");

  if (!shortPath) {
    // The full course path: foundations, Excel, Power BI, SQL, Python, then show your work.
    const core = ["foundations", ...byTool("excel"), ...byTool("powerbi"), ...byTool("sql"), ...byTool("python")];
    if (a.goal === "next") {
      core.push("ml-intro");
      why.push("You want to go further, so it ends with a first step into machine learning, the bridge to data science.");
    }
    if (knowsWork) core.push("ai-assist");
    core.push("present");
    if (a.goal === "job" || a.who === "student" || a.who === "switcher") {
      core.push("brand");
      why.push("You're aiming for a data job, so every tool ends with a capstone you can show, and the last step is your portfolio and LinkedIn.");
    } else {
      why.push("It follows the full course order: each tool builds on the one before.");
    }
    return { core, later: [], why, essential: [], short: false };
  }

  // The short path for people who already work with data: start from the output and work backwards.
  why.push("You already work with data, so this starts from the result you need and leaves out what doesn't serve it.");
  const core: string[] = [];
  const later: string[] = [];
  if (a.levels.excel === 0) core.push("excel-formulas");
  if (a.data.includes("files") || a.data.includes("email") || a.data.includes("none") || a.data.length === 0) core.push("excel-pq");
  if (a.data.includes("pdfs")) {
    if (!core.includes("excel-pq")) core.push("excel-pq");
    core.push("pdf-data");
    why.push("Your data arrives in PDFs, so you'll learn to pull tables out of them instead of copying by hand.");
  }
  if (a.data.includes("database")) {
    core.push("sql-one-table", "sql-combine");
    why.push("Your data lives in a database, so you'll read it with SQL (if IT gives you read access).");
  }
  core.push("excel-model");
  if (a.audience === "me") {
    core.push("excel-dashboard");
    later.push(...byTool("powerbi"));
  } else {
    // Power BI essentials, then sharing it (the builder's P1 + P2); DAX depth and design polish can wait.
    core.push("pbi-model", "pbi-share");
    later.push("pbi-dax", "pbi-design");
    why.push("Other people need to see your work, so you'll share it through Power BI rather than email attachments.");
  }
  if (a.data.includes("email")) {
    core.push("automate-inbox");
    why.push("Files reach you by email, so the last step makes them save themselves. It's often the biggest time saving.");
  }
  core.push("ai-assist");
  if (a.goal === "decide") core.push("forecast");
  if (a.audience === "management" || a.goal === "decide") core.push("present");
  for (const id of ["excel-formulas", "excel-dashboard", "sql-one-table", "sql-combine", "sql-analyst", "py-first", "py-clean"]) {
    if (!core.includes(id) && !later.includes(id)) later.push(id);
  }
  // With a deadline, these produce the result itself, so they're kept first.
  const firstIn = core.find((id) => ["excel-pq", "pdf-data", "sql-one-table"].includes(id));
  const essential = [firstIn, "excel-model", a.audience === "me" ? "excel-dashboard" : "pbi-model"].filter(Boolean) as string[];
  return { core, later, why, essential, short: true };
}

const firstOfTool = (id: string) => MODULES.find((x) => x.tool === MODULE_BY_ID[id].tool)?.id === id;

function statusFor(id: string, a: Answers): Status {
  const m = MODULE_BY_ID[id];
  const key = TOOL_LEVEL[m.tool];
  if (!key) return "learn";
  const level = a.levels[key];
  if (level === 2) return "skip";
  if (level === 1) {
    // Some experience: review the first module of the tool quickly, learn the rest.
    const first = MODULES.find((x) => x.tool === m.tool)?.id;
    return id === first ? "review" : "learn";
  }
  return "learn";
}

/*
 * Self-study hours: guided × 2 for practice. On the short path (people who already work with data) a module
 * is a 2–3 hour session applied straight to their own files, as in the private-client builder.
 */
function hoursFor(id: string, s: Status, short: boolean) {
  if (s === "skip") return 0;
  const g = short ? Math.min(MODULE_BY_ID[id].guided, 3) : MODULE_BY_ID[id].guided;
  return s === "review" ? g : g * 2;
}

export function buildPlan(a: Answers, o: Overrides = {}): Plan {
  const { core, later, why, essential, short } = chooseModules(a);
  const drop = new Set((o.drop ?? []).filter((id) => MODULE_BY_ID[id]));
  let ids = core.filter((id) => !drop.has(id));
  for (const id of o.add ?? []) if (MODULE_BY_ID[id] && !ids.includes(id)) ids.push(id);
  // Keep the course order for anything the AI added.
  const order = MODULES.map((m) => m.id);
  const extraIds = ids.filter((id) => !core.includes(id)).sort((x, y) => order.indexOf(x) - order.indexOf(y));
  ids = [...ids.filter((id) => core.includes(id)), ...extraIds];
  let laterIds = later.filter((id) => !ids.includes(id) && !drop.has(id));

  const warnings: string[] = [];
  const make = (id: string): PlanItem => {
    const status = statusFor(id, a);
    const notes: string[] = [];
    const m = MODULE_BY_ID[id];
    if (status === "skip" && firstOfTool(id)) notes.push(`You said you're confident with ${toolName(m.tool)}: skim this stage, and use its project to check yourself.`);
    if (status === "review") notes.push("A quick review, since you've used it before.");
    if (a.computer === "mac" && m.windowsOnly && status !== "skip") notes.push(`${m.windowsOnly} Use a Windows laptop or a virtual machine for this part.`);
    if (o.notes?.[id]) notes.push(o.notes[id]);
    return { id, status, hours: hoursFor(id, status, short), notes };
  };

  let items = ids.map(make);
  let total = items.reduce((s, i) => s + i.hours, 0);
  const perWeek = Math.max(1, a.hours);

  // A deadline shorter than the plan: keep the modules that matter most, move the rest to "later".
  if (a.deadline > 0 && Math.ceil(total / perWeek) > a.deadline) {
    const budget = a.deadline * perWeek;
    const keep: PlanItem[] = [];
    const cut: PlanItem[] = [];
    // The modules that produce the result come first; the short "show your work" steps always stay.
    const must = new Set([...essential, ...items.filter((i) => MODULE_BY_ID[i.id].tool === "career" || i.status === "skip" || i.id === "foundations").map((i) => i.id)]);
    let used = items.filter((i) => must.has(i.id)).reduce((n, i) => n + i.hours, 0);
    let cutting = false;
    // Then the rest, in order, until the time runs out (a later module needs the earlier ones).
    for (const it of items) {
      if (must.has(it.id)) keep.push(it);
      else if (!cutting && used + it.hours <= budget) {
        keep.push(it);
        used += it.hours;
      } else {
        cutting = true;
        cut.push(it);
      }
    }
    items = keep;
    laterIds = [...cut.map((c) => c.id), ...laterIds.filter((id) => !cut.some((c) => c.id === id))];
    total = used;
    warnings.push(
      `At ${a.hours} hours a week, the full plan doesn't fit in ${weeksLabel(a.deadline)}. This version keeps what fits, and the rest moves to "Later".`,
    );
  }

  let week = 1;
  let carry = 0;
  for (const it of items) {
    if (it.hours === 0) continue;
    it.weekFrom = week;
    const endHours = carry + it.hours;
    const span = Math.ceil(endHours / perWeek);
    it.weekTo = week + span - 1;
    carry = endHours % perWeek;
    week = carry === 0 ? it.weekTo + 1 : it.weekTo;
  }
  const weeks = Math.max(0, ...items.map((i) => i.weekTo ?? 0));

  if (a.computer === "mac" && items.some((i) => MODULE_BY_ID[i.id].windowsOnly && i.status !== "skip")) {
    warnings.push("Power BI Desktop, Excel's Data Model and PDF import need Windows. Those steps are marked below.");
  }
  if (a.deadline > 0 && a.deadline <= 4 && a.hours <= 5) {
    warnings.push("A month at a few hours a week is tight. Aim for one finished piece of work rather than every module.");
  }

  const learnCount = items.filter((i) => i.status !== "skip").length;
  const headline =
    a.goal === "job"
      ? "Your path to a first data analysis job"
      : a.goal === "faster"
        ? "Your path to doing your reports faster"
        : a.goal === "decide"
          ? "Your path to deciding with data"
          : "Your path into data, and beyond analysis";

  return {
    headline,
    why: [...why, `${learnCount} module${learnCount === 1 ? "" : "s"}, about ${total} hours at your pace${weeks ? `: around ${weeksLabel(weeks)} at ${a.hours} hours a week` : ""}.`],
    items,
    later: laterIds.map((id) => ({ ...make(id), weekFrom: undefined, weekTo: undefined })),
    totalHours: total,
    weeks,
    warnings,
    intro: o.intro,
  };
}

export function toolName(t: Tool) {
  return { foundations: "the foundations", excel: "Excel", powerbi: "Power BI", sql: "SQL", python: "Python", ml: "machine learning", extra: "these tools", career: "this" }[t];
}

export function weeksLabel(w: number) {
  if (w < 9) return `${w} week${w === 1 ? "" : "s"}`;
  const months = Math.round(w / 4.3);
  return `${months} month${months === 1 ? "" : "s"}`;
}

/* Answers travel in the URL so a roadmap can be bookmarked or shared. Short codes keep the link tidy. */

const WHO: Who[] = ["student", "switcher", "professional", "manager"];
const GOAL: Goal[] = ["job", "faster", "decide", "next"];
const DATA: DataSource[] = ["files", "pdfs", "email", "database", "none"];
const AUD: Audience[] = ["me", "team", "management"];
const DEAD = [0, 4, 12, 26] as const;

export function encodeAnswers(a: Answers): string {
  const lv = a.levels;
  return [
    WHO.indexOf(a.who),
    GOAL.indexOf(a.goal),
    `${lv.excel}${lv.powerbi}${lv.sql}${lv.python}`,
    a.hours,
    DEAD.indexOf(a.deadline),
    a.computer === "mac" ? 1 : 0,
    a.data.map((d) => DATA.indexOf(d)).join(""),
    AUD.indexOf(a.audience),
  ].join("-");
}

export function decodeAnswers(s: string | null | undefined): Answers | null {
  if (!s || s.length > 40) return null;
  const p = s.split("-");
  if (p.length !== 8) return null;
  const [w, g, lv, h, d, c, data, aud] = p;
  const lvl = (ch: string) => (["0", "1", "2"].includes(ch) ? (Number(ch) as Level) : null);
  const levels = lv.length === 4 ? lv.split("").map(lvl) : [];
  const hours = Number(h);
  const out: Answers = {
    who: WHO[Number(w)],
    goal: GOAL[Number(g)],
    levels: { excel: levels[0]!, powerbi: levels[1]!, sql: levels[2]!, python: levels[3]! },
    hours,
    deadline: DEAD[Number(d)],
    computer: c === "1" ? "mac" : "windows",
    data: [...new Set(data.split("").map((x) => DATA[Number(x)]))].filter(Boolean),
    audience: AUD[Number(aud)],
  };
  if (!out.who || !out.goal || levels.some((l) => l === null) || !(hours >= 1 && hours <= 40) || out.deadline === undefined || !out.audience)
    return null;
  return out;
}
