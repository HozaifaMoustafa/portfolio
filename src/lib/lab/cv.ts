/*
 * The CV checker's rules (/lab/resume-check). Pure functions, no DOM.
 * They follow RESUME_GUIDE.md in HozaifaMoustafa/hozaifamoustafa-resume-latex: 2 length, 3 contact, 5 bullets, 7 skills, 9 ATS, 10 tailoring.
 * No score out of 100: hiring software differs, and a made-up number would say more than we know.
 */
import { en, type T } from "@/lib/i18n";
import { checkBullet, coverage, type Bullet, type Coverage } from "./resume";

export type CvLine = { text: string; bullet: boolean };
export type Cv = {
  source: "pdf" | "docx" | "text";
  fileName?: string;
  pages?: number;
  /** The words in the order the file stores them. */
  text: string;
  lines: CvLine[];
  /** Addresses behind clickable words. */
  links: string[];
  columns: boolean;
};

export type Check = {
  id: string;
  ok: boolean;
  /** What it is about, as a fact: "Email" or "Two columns". */
  title: string;
  detail: string;
  /** Higher is more urgent. Only matters when it failed. */
  weight: number;
};

type Kind = "experience" | "education" | "skills" | "projects" | "other";
const HEADINGS: [Kind, RegExp][] = [
  ["experience", /^(?:(?:work|professional|relevant|teaching|technical|industry|internship|employment|practical) )*(?:experiences?|employment|internships?|work history|career history|employment history)(?: (?:and|&) (?:internships?|training|leadership|teaching))?$/],
  ["education", /^(?:(?:education|academic (?:background|qualifications?)|qualifications?)(?: (?:and|&) [a-z ]+)?|courses?|coursework|certifications?|certificates?|licenses? (?:and|&) certifications?|training(?: courses)?|courses (?:and|&) certifications?|certifications? (?:and|&) (?:training|courses))$/],
  ["skills", /^(?:(?:technical|core|key|soft|professional|personal|transferable|computer|relevant) )*(?:skills?|competenc(?:y|ies)|tools|technologies)(?: (?:and|&) [a-z ]+)?$|^languages?$/],
  ["projects", /^(?:(?:personal|academic|selected|key|graduation|data|side|technical|relevant|featured) )*(?:projects?|portfolio)(?: (?:and|&) [a-z ]+)?$/],
  ["other", /^(?:(?:professional |career |executive )?(?:summary|profile|objective)|about(?: me)?|contact(?: (?:me|info|information|details))?|personal (?:information|details|data)|awards?(?: (?:and|&) [a-z ]+)?|hono(?:u)?rs?(?: (?:and|&) [a-z ]+)?|achievements?|publications?|interests|hobbies|references?|volunteer(?:ing)?(?: (?:work|experience))?|leadership(?: (?:and|&) [a-z ]+)?|activities|extracurricular activities)$/],
];

/** "E D U C A T I O N" is one word to a person and nine to a program. */
const spaced = (s: string) => /^(?:\p{L} ){3,}\p{L}(?: {1,}(?:\p{L} ?)+)?$/u.test(s.trim());

function heading(text: string): Kind | null {
  if (text.length > 60) return null;
  const t = (spaced(text) ? text.replace(/ (?=\p{L}(?: |$))/gu, "") : text).toLowerCase().replace(/[^a-z& ]/g, " ").replace(/\s+/g, " ").trim();
  return HEADINGS.find(([, re]) => re.test(t))?.[0] ?? null;
}

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const PHONE = /(?:\+|00)?\(?\d[\d\s().-]{7,17}\d/g;
const isPhone = (s: string) => {
  const digits = s.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 && !/^(?:19|20)\d\d\D+(?:19|20)\d\d$/.test(s.trim());
};

const GENERIC = new Set("my new final updated update last latest copy resume cv version document untitled curriculum vitae draft pdf doc english ar en".split(" "));

export type Report = {
  checks: Check[];
  /** The most urgent failed checks, at most three. */
  first: Check[];
  bullets: Bullet[];
  posting: (Coverage & { /** Named in the CV, but in no bullet that shows it used. */ unproven: string[] }) | null;
  /** Pasted lines without a heading or contact line: only the bullets are checked. */
  bulletsOnly: boolean;
  /** Mostly Arabic: the writing rules are for English, so bullets are skipped. */
  arabic: boolean;
};

export function reviewCv(cv: Cv, posting: string, t: T = en): Report {
  const checks: Check[] = [];
  const add = (id: string, ok: boolean, weight: number, title: string, good: string, bad: string) => checks.push({ id, ok, weight, title, detail: ok ? good : bad });
  const text = cv.text;
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const arabic = letters > 0 && (text.match(/\p{Script=Arabic}/gu)?.length ?? 0) / letters > 0.4;

  // Sections, and the bullets that describe work (a certificate needs no number).
  const found = new Set<Kind>();
  let where: Kind | null = null;
  const work: string[] = [];
  for (const l of cv.lines) {
    const h = l.bullet ? null : heading(l.text);
    if (h) {
      found.add(h);
      where = h;
    } else if (l.bullet && where !== "skills" && where !== "education" && l.text.split(/\s+/).length > 2) work.push(l.text);
  }
  const email = text.match(EMAIL)?.[0];
  const bulletsOnly = cv.source === "text" && !found.size && !email;
  const NOT_A_BULLET = /^[\p{L} &/]{0,30}(?:skills|tools|languages|technologies|frameworks|libraries)[\p{L} &/]{0,20}:/iu;
  const lines = arabic ? [] : bulletsOnly ? cv.lines.map((l) => l.text).filter((t) => t.length > 2 && !NOT_A_BULLET.test(t)) : work.filter((t) => !NOT_A_BULLET.test(t));
  const bullets = lines.slice(0, 80).map((l) => checkBullet(l, t));

  const empty = letters < 150 && cv.source !== "text";
  if (empty) {
    add("readable", false, 100, t("No text to read"), "", t("The file looks like a picture. Software and search see an empty page. Export it as a PDF from Word, Google Docs or LaTeX, not from a scan or an image."));
    return { checks, first: checks, bullets: [], posting: null, bulletsOnly: false, arabic };
  }

  if (!bulletsOnly) {
    if (cv.source !== "text") {
      const broken = (text.match(/[\ufffd\ue000-\uf0a6\uf0a8-\uf0b6\uf0b8-\uf8ff]|\(cid:\d+\)/g)?.length ?? 0) / Math.max(1, letters);
      add("readable", broken < 0.03, 95, broken < 0.03 ? t("Readable text") : t("Some letters turn into symbols"), t("Every word can be read from the file."), t("A font in your file hides its letters from software. Change the font to a common one, like Calibri or Arial, and export again."));
      add("columns", !cv.columns, 80, cv.columns ? t("Two columns") : t("One column"), t("Read from top to bottom, in order."), t("Some hiring software reads straight across and mixes the two sides. Move everything into one column, without tables or text boxes."));
    }
    const mail = cv.links.some((l) => l.startsWith("mailto:"));
    add("email", !!email, 90, email ? t("Email") : t("No email in the text"), email ?? "", mail ? t("Your email is hidden behind a clickable word. Write the address itself.") : t("Write your email address at the top, as text and not inside a picture or a page header."));
    const phone = [...text.matchAll(PHONE)].map((m) => m[0]).find(isPhone);
    add("phone", !!phone, 50, phone ? t("Phone number") : t("No phone number"), phone ? (/^\s*(?:\+|00)/.test(phone) ? phone.trim() : t("{0}. Add the country code if you apply abroad.", phone.trim())) : "", t("Add it at the top, with the country code if you apply abroad."));
    const inText = /linkedin\.com\/in\/[^\s|,]+/i.test(text);
    const behind = cv.links.some((l) => /linkedin\.com\/in\//i.test(l));
    add("linkedin", inText || behind, 45, inText || behind ? t("LinkedIn") : t("No LinkedIn address"), inText ? t("The address is written out.") : t("The link works when clicked. On paper or in plain text only the word is left, so write the short address too."), t("Add linkedin.com/in/your-name at the top."));
    const proof = /github\.com|gitlab\.com|kaggle\.com|public\.tableau\.com|behance\.net|\.vercel\.app|\.github\.io|app\.powerbi\.com/i;
    const shown = proof.test(text) || cv.links.some((l) => proof.test(l));
    add("proof", shown, 30, shown ? t("A link to your work") : t("No link to your work"), t("A reader can open something you built."), t("For data and software jobs, link one thing they can open: a dashboard, GitHub or Kaggle."));

    // The headings below are English words.
    if (!arabic) {
      const work_ = found.has("experience") || found.has("projects");
      add("work", work_, 72, work_ ? t("Experience or Projects section") : t("No Experience or Projects heading"), found.has("experience") && found.has("projects") ? t("Experience and Projects found.") : t("Found."), t("Software looks for these exact words. No job yet? Projects count: name each one and say what it does."));
      add("skills", found.has("skills"), 55, found.has("skills") ? t("Skills section") : t("No Skills heading"), t("Found."), t("Add a heading that says Skills, with two or three short groups."));
      add("education", found.has("education"), 42, found.has("education") ? t("Education section") : t("No Education heading"), t("Found."), t("Add a heading that says Education, with your degree, university and year."));
    }
    const wide = cv.lines.filter((l) => !l.bullet && l.text.length < 60 && spaced(l.text));
    if (wide.length) add("spaced", false, 68, t("Headings with spaces between letters"), "", t("Software reads “{0}” as single letters. Write the word normally.", wide[0].text));
    if (cv.pages) add("pages", cv.pages <= 2, 40, cv.pages === 1 ? t("One page") : t("{0} pages", cv.pages), cv.pages === 1 ? t("Right for up to three years of experience.") : t("Fine after three years of experience. Before that, cut it to one."), t("Two pages is the most anyone needs. One is right for the first three years."));
    const personal = text.match(/\b(date of birth|birth ?date|marital status|religion|military status|national id|nationality|gender)\b/i)?.[0];
    if (personal) add("private", false, 48, t("Personal detail: {0}", personal.toLowerCase()), "", t("Leave out birth date, marital status, religion and ID, unless the posting asks. They can only count against you."));
    const rated = /(?:[●○★☆⬤◯■□]\s?){4,}|\b(?:python|sql|excel|power ?bi|tableau|english|arabic|word|java)\b[^\n]{0,12}\b\d{2,3}\s?%/i.test(text);
    if (rated) add("rated", false, 38, t("Skills with stars, dots or percentages"), "", t("Nobody knows what 80% of Python means. List the skill, and show it in a project."));
    if (/references? (?:are )?(?:available )?(?:up)?on request/i.test(text)) add("references", false, 20, t("“References available on request”"), "", t("Everyone assumes it. Use the line for a result."));
    if (cv.fileName) {
      const words = cv.fileName.replace(/\.\w+$/, "").replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^\p{L}]+/u).filter((w) => w.length > 1 && !GENERIC.has(w.toLowerCase()));
      const plain = words.length < 2;
      add("name", !plain, 12, plain ? t("The file is called “{0}”", cv.fileName) : t("File name"), t("It says whose CV it is."), t("In a folder of two hundred files, yours should say your name: Mona-Ali-Data-Analyst.pdf."));
    }
  }

  if (bullets.length) {
    const count = (rule: string) => bullets.filter((b) => b.flags.some((f) => f.rule === rule)).length;
    const numbers = bullets.length - count("number");
    const half = numbers * 2 >= bullets.length;
    add("numbers", half, 76, half ? t("Numbers in your bullets") : t("Few bullets have a number"), t("{0} of {1} have one.", numbers, bullets.length), t("{0} of {1} do. A number is what a quick reader remembers: rows, people, hours, percent. Start with your best three bullets.", numbers, bullets.length));
    const hidden = count("weak") + count("passive");
    const few = hidden * 6 <= bullets.length;
    add("verbs", few, 66, few ? t("Active bullets") : t("Bullets that hide what you did"), hidden ? t("Only {0} of {1} to fix.", hidden, bullets.length) : t("None starts with “responsible for” or “helped with”."), t("{0} of {1} say “responsible for”, “helped with” or “was done”. Say what you did yourself.", hidden, bullets.length));
    const me = count("pronoun");
    if (me) add("pronoun", false, 28, t("“I” and “my”"), "", t("In {0} of {1} bullets. On your own CV they are understood, so start with the verb.", me, bullets.length));
    const long = count("long");
    if (long * 4 > bullets.length) add("long", false, 36, t("Long bullets"), "", t("{0} of {1} run past two lines. Keep one action and one result in each.", long, bullets.length));
  } else if (!arabic && !bulletsOnly && (found.has("experience") || found.has("projects")))
    add("bullets", false, 64, t("No bullets found"), "", t("Describe each job or project in two to four bullets, not in a paragraph. If yours has bullets, the software may not see them either."));

  let match: Report["posting"] = null;
  if (posting.trim()) {
    const c = coverage(text, posting);
    const inBullets = coverage(lines.join("\n"), posting);
    const proven = new Set([...inBullets.have, ...inBullets.respell.map((r) => r.theirs)]);
    match = { ...c, unproven: lines.length ? c.have.filter((s) => !proven.has(s)) : [] };
    const named = c.have.length + c.respell.length + c.missing.length;
    if (named && c.missing.length)
      add("missing", c.missing.length * 2 <= named, 78, c.missing.length * 2 <= named ? t("Skills in the posting") : t("Many skills from the posting are missing"), t("You show {0} of the {1} it names.", c.have.length + c.respell.length, named), t("The posting names {0} and your CV shows {1}. Add the ones you really have: {2}.", named, c.have.length + c.respell.length, c.missing.slice(0, 5).join(", ")));
    if (c.respell.length) add("spelling", false, 62, t("A skill spelled differently from the posting"), "", c.respell.map((r) => t("Write “{0}”, not “{1}”.", r.theirs, r.yours)).slice(0, 3).join(" ") + " " + t("Some software only matches the exact word."));
  }

  const first = checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight).slice(0, 3);
  return { checks, first, bullets, posting: match, bulletsOnly, arabic };
}

/** The whole list as text, to paste into notes or send to a friend. */
export function asList(r: Report, t: T = en): string {
  const todo = r.checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight);
  const lines = r.bullets.filter((b) => b.flags.length);
  return [
    t("What to fix in my CV"),
    ...todo.map((c, i) => `${i + 1}. ${c.title}. ${c.detail}`),
    ...(lines.length ? ["", t("Bullets"), ...lines.map((b) => `- ${b.text}\n  ${b.flags.map((f) => `${f.title}. ${f.fix}`).join("\n  ")}`)] : []),
    ...(r.posting?.missing.length ? ["", t("In the posting, not in my CV: {0}", r.posting.missing.join(", "))] : []),
  ].join("\n");
}
