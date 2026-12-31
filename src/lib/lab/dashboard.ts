import type { T } from "../i18n";
import type { Page, Report } from "./pbix";

/*
 * The dashboard checker's rules (/lab/dashboard-check). Pure functions, no DOM. Fifteen questions in three groups; the
 * `weight` decides what to fix first. A Power BI file answers four of them, the rest only the person who built it can.
 */

export type Group = "story" | "numbers" | "page";
export type Item = { id: string; group: Group; weight: number; ask: string; /** The same thing as an instruction. */ todo: string; fix: string };
/** What the file says about a question. `ok` is null when it helps but can't decide. */
export type Finding = { ok: boolean | null; note: string };

export function questions(t: T): Item[] {
  return [
    { id: "question", group: "story", weight: 100, ask: t("Can you say the question it answers in one sentence?"), todo: t("Write the question in one sentence"), fix: t("Write it before anything else, then remove every visual that doesn't help answer it.") },
    { id: "answer", group: "story", weight: 90, ask: t("Is the answer written on the first page, with its number?"), todo: t("Write the answer on the first page"), fix: t("One sentence at the top, like “Returns cost 18% of revenue, mostly from two suppliers”. A title like “Sales Dashboard” tells the reader nothing.") },
    { id: "compare", group: "story", weight: 60, ask: t("Do the main numbers have something to compare with?"), todo: t("Give the main numbers a comparison"), fix: t("“2.4M” alone is neither good nor bad. Put last year, the target or the average next to it.") },
    { id: "next", group: "story", weight: 52, ask: t("Does it say what the client should do next?"), todo: t("Say what to do next"), fix: t("End with one or two actions that follow from the numbers, like “Review the contract with supplier B”.") },
    { id: "stranger", group: "story", weight: 55, ask: t("Did someone outside the team find the main point in ten seconds?"), todo: t("Test it on someone outside the team"), fix: t("Show the first page for ten seconds, close it, and ask what it said. If they can't tell you, make the answer bigger and the rest quieter.") },

    { id: "totals", group: "numbers", weight: 95, ask: t("Did you compare two or three totals with the source data?"), todo: t("Check your totals against the source"), fix: t("Add up the same column in the original file with Excel, using the same filters. If the two totals differ, look for repeated rows or a wrong relationship.") },
    { id: "private", group: "numbers", weight: 85, ask: t("If anyone can open it, is the data free to share?"), todo: t("Take out data you can't share"), fix: t("Publish to web lets anyone read the rows behind your charts. Remove names, phones and emails, and rebuild private or course data on a public dataset.") },
    { id: "slicers", group: "numbers", weight: 80, ask: t("Did you click every slicer and button?"), todo: t("Click every slicer and button"), fix: t("Look for empty charts and the word (Blank). It usually means a value in one table has no match in the other.") },
    { id: "units", group: "numbers", weight: 65, ask: t("Does every number say its unit and period?"), todo: t("Add the unit and the period"), fix: t("Is it pounds, dollars or orders? One month or all years? Write it in the title or under the number.") },
    { id: "zero", group: "numbers", weight: 58, ask: t("Do all bar and column charts start at zero?"), todo: t("Start your bars at zero"), fix: t("A bar that starts at 90 makes a small difference look huge. In Power BI: Format → Visual → the values axis → Range → Minimum, and type 0.") },

    { id: "crowded", group: "page", weight: 75, ask: t("Does each page have six charts and tables or fewer?"), todo: t("Take charts off the crowded pages"), fix: t("Keep the ones that answer the question and move the rest to a second page. Six is a rule of thumb, not a law. Cards and slicers don't count.") },
    { id: "titles", group: "page", weight: 70, ask: t("Did you write the title of every chart yourself?"), todo: t("Write your own chart titles"), fix: t("“Sum of Sales by Month” is Power BI talking. Select the chart, then Format → General → Title, and say what it shows: “Sales fell after March”.") },
    { id: "colour", group: "page", weight: 50, ask: t("Does each colour mean one thing on every page?"), todo: t("Give each colour one meaning"), fix: t("If a product is blue on page one, keep it blue. Use one strong colour for what matters and grey for the rest.") },
    { id: "pie", group: "page", weight: 45, ask: t("Does every pie or donut have five slices or fewer?"), todo: t("Turn the busy pies into bars"), fix: t("People compare lengths better than slices. For more than five parts, use a bar chart sorted from largest to smallest.") },
    { id: "names", group: "page", weight: 40, ask: t("Does every page have a real name?"), todo: t("Rename your pages"), fix: t("Double-click the tab and write what the page is about, like “Returns”. “Page 1” looks unfinished.") },
  ];
}

const NOT_CONTENT = /^(textbox|image|shape|basicShape|actionButton|pageNavigator|bookmarkNavigator)$|slicer|filter/i;
const CARD = /^(card|cardVisual|multiRowCard|kpi)$/i;
const CHART = /chart|map|funnel|gauge|histogram|ribbon/i;
const PIE = /^(pie|donut)Chart$/i;
const DEFAULT_NAME = /^(page|صفحة|الصفحة)\s*[\d٠-٩]*$|^duplicate of /i;
export const MOST = 6;

const content = (p: Page) => p.visuals.filter((v) => !NOT_CONTENT.test(v.type));
export const charts = (p: Page) => content(p).filter((v) => !CARD.test(v.type));
/** Keeps an English page name whole inside an Arabic line, and the other way round. */
const whole = (s: string) => `\u2068${s}\u2069`;
const perPage = (pages: Page[], count: (p: Page) => number) => pages.map((p) => `${whole(p.name)} (${count(p)})`).join(", ");

/** What the file can answer. */
export function findings(report: Report, t: T): Record<string, Finding> {
  const { pages } = report;
  const join = (s: string) => (t.ar ? s.replaceAll(", ", "، ") : s);
  const out: Record<string, Finding> = {};

  const crowded = pages.filter((p) => charts(p).length > MOST);
  out.crowded = crowded.length ? { ok: false, note: t("Charts and tables on a page: {0}.", join(perPage(crowded, (p) => charts(p).length))) } : { ok: true, note: t("No page has more than six.") };

  const titled = (p: Page, kind: "auto" | "off") => charts(p).filter((v) => CHART.test(v.type) && v.title === kind).length;
  const auto = pages.filter((p) => titled(p, "auto"));
  const off = pages.filter((p) => titled(p, "off"));
  out.titles = auto.length
    ? { ok: false, note: t("Charts with Power BI's own title: {0}.", join(perPage(auto, (p) => titled(p, "auto")))) }
    : off.length
      ? { ok: null, note: t("Charts with the title turned off: {0}. That is fine if a text box names them.", join(perPage(off, (p) => titled(p, "off")))) }
      : { ok: true, note: t("No chart has an automatic title.") };

  const pies = (p: Page) => p.visuals.filter((v) => PIE.test(v.type)).length;
  const withPies = pages.filter(pies);
  out.pie = withPies.length ? { ok: null, note: t("Pies and donuts: {0}. Count their slices.", join(perPage(withPies, pies))) } : { ok: true, note: t("There are no pies or donuts.") };

  const unnamed = pages.filter((p) => DEFAULT_NAME.test(p.name.trim()));
  out.names = unnamed.length ? { ok: false, note: t("Still to name: {0}.", join(unnamed.map((p) => whole(p.name)).join(", "))) } : { ok: true, note: t("Every page has its own name.") };
  return out;
}

export type Result = { /** At most three, the most important first. */ first: Item[]; later: Item[]; ready: number; answered: number };

export function result(items: Item[], answers: Record<string, boolean | undefined>): Result {
  const open = items.filter((i) => answers[i.id] === false).sort((a, b) => b.weight - a.weight);
  const ready = items.filter((i) => answers[i.id] === true).length;
  return { first: open.slice(0, 3), later: open.slice(3), ready, answered: ready + open.length };
}

/** The list as text, to send to the team. */
export function asText(r: Result, found: Record<string, Finding>, t: T) {
  const line = (i: Item, n: number) => `${n + 1}. ${i.todo}. ${[found[i.id]?.ok === false && found[i.id].note, i.fix].filter(Boolean).join(" ")}`;
  return [t("Dashboard: what to fix"), "", ...[...r.first, ...r.later].map(line)].join("\n").replace(/[\u2068\u2069]/g, "");
}
