/*
 * Resume bullet checker (/lab/resume-check). Pure functions, no DOM.
 * The rules are section 5 (writing) and section 10 (tailoring) of RESUME_GUIDE.md in
 * HozaifaMoustafa/hozaifamoustafa-resume-latex. It points at a problem and asks a question;
 * it never writes the bullet or guesses a number, the same promise the template makes.
 */

export type Flag = { rule: "pronoun" | "weak" | "passive" | "verb" | "number" | "long"; title: string; found?: string; fix: string };
export type Bullet = { text: string; flags: Flag[] };

const WEAK = /^(?:(?:was|am|were|is)\s+)?(responsible for|in charge of|tasked with|duties included|worked (?:on|with)|helped(?: to)?|assisted(?: with| in)?|participated in|involved in|contributed to)\b/i;
const PRONOUN = /(?:^|[\s(])(I(?:'(?:m|ve|d|ll))?|my|me|we|our|us|My|Me|We|Our)(?=[\s,.;)]|$)/;
const PASSIVE = /\b((?:was|were|been|being|is|are)\s+(?:\w+ly\s+)?(?:\w{2,}ed|built|made|written|done|given|led|run|sent|shown|taken|used|chosen))\b/i;
const NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|dozen|hundreds?|thousands?|millions?|zero|half|twice|double[ds]?|tripled?)\b/i;

const VERBS = new Set(
  ("architect automate build built cut deliver design drive drove driven engineer implement increase lead led launch migrate optimize optimise reduce refactor ship solve spearhead " +
    "own create develop write wrote teach taught train mentor manage run ran analyze analyse model test deploy maintain improve grow grew win won present publish research set found " +
    "save make made speak spoke organize organise coordinate plan support review document monitor clean collect extract integrate configure establish introduce negotiate sell sold hire " +
    "partner direct oversee oversaw produce generate turn turned bring brought rebuild rebuilt rewrite rewrote simplify scale secure host edit draw drew begin began hold held keep kept").split(" "),
);
/** "Automated", "Automates", "Automating" and "automate" all count as starting with a verb. */
const isVerb = (w: string) => VERBS.has(w) || /[a-z]{2}ed$/.test(w) || VERBS.has(w.replace(/s$/, "")) || VERBS.has(w.replace(/ing$/, "")) || VERBS.has(w.replace(/ing$/, "e"));

/** About two printed lines in the template. */
export const MAX_CHARS = 220;

export function splitBullets(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/^\s*\\resumeItem\{(.*)\}\s*$/, "$1")
        .replace(/\\textbf\{([^}]*)\}/g, "$1")
        .replace(/\\([%&$#_])/g, "$1")
        .replace(/^\s*(?:[-*•▪◦–]|\d+[.)])\s+/, "")
        .trim(),
    )
    .filter((l) => l.length > 2 && !/^[\p{L} &/]{0,30}(?:skills|tools|languages|technologies|frameworks|libraries)[\p{L} &/]{0,20}:/iu.test(l)) // a skills line isn't a bullet
    .slice(0, 60);
}

export function checkBullet(text: string): Bullet {
  const flags: Flag[] = [];
  const pronoun = text.match(PRONOUN);
  if (pronoun) flags.push({ rule: "pronoun", title: "Drop the pronoun", found: pronoun[1], fix: "On your own resume, “I” is already understood. Start with what you did." });
  const body = text.replace(/^(?:I|We)(?:'(?:m|ve|d))?\s+/, "");
  const weak = body.match(WEAK);
  const passive = weak ? null : body.match(PASSIVE);
  if (weak) flags.push({ rule: "weak", title: "It hides what you did", found: weak[0], fix: "Which part was yours? Lead with that action: built, automated, led, cut." });
  if (passive) flags.push({ rule: "passive", title: "Passive voice", found: passive[1], fix: "Who did it? If it was you, start with the verb: “Automated the reports”, not “Reports were automated”." });
  const first = body.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z-]/g, "") ?? "";
  if (!weak && !passive && first && !isVerb(first)) flags.push({ rule: "verb", title: "Start with the action", found: body.split(/\s+/)[0], fix: "Make the first word a verb, so a quick reader sees what you did." });
  if (!NUMBER.test(text)) flags.push({ rule: "number", title: "No number", fix: "What changed, and by how much? If you never measured it, use size: how many people, rows, or times a week." });
  if (text.length > MAX_CHARS) flags.push({ rule: "long", title: "Too long", fix: `It runs past two lines (${text.length} characters). Keep one action and one result, and split the rest.` });
  return { text, flags };
}

/* ---- Keywords from a job posting ---- */

// Spellings a posting may use. The first match in the posting is shown exactly as written there.
const SKILLS: string[][] = [
  ["Python"], ["SQL"], ["R"], ["Java"], ["JavaScript"], ["TypeScript"], ["C++"], ["C#"], ["Go", "Golang"], ["Scala"], ["Rust"], ["PHP"], ["Kotlin"], ["Swift"], ["Bash", "Shell scripting"],
  ["Excel"], ["Power BI", "PowerBI"], ["Tableau"], ["Looker"], ["DAX"], ["Power Query"], ["Google Sheets"], ["Google Analytics"], ["VBA"], ["SPSS"], ["SAS"],
  ["pandas"], ["NumPy"], ["scikit-learn", "sklearn"], ["PyTorch"], ["TensorFlow"], ["Keras"], ["XGBoost"], ["Hugging Face", "HuggingFace"], ["LangChain"], ["MLflow"], ["Jupyter"],
  ["Airflow"], ["dbt"], ["Spark", "PySpark"], ["Kafka"], ["Databricks"], ["Snowflake"], ["BigQuery"], ["Redshift"], ["Hadoop"], ["Hive"], ["Flink"], ["Fivetran"], ["SSIS"], ["Informatica"],
  ["PostgreSQL", "Postgres"], ["MySQL"], ["SQL Server", "MSSQL"], ["Oracle"], ["MongoDB"], ["Redis"], ["Elasticsearch"], ["Cassandra"], ["DynamoDB"], ["Pinecone"], ["pgvector"],
  ["AWS", "Amazon Web Services"], ["Azure"], ["GCP", "Google Cloud"], ["S3"], ["Lambda"], ["Docker"], ["Kubernetes", "K8s"], ["Terraform"], ["Linux"], ["Git"], ["GitHub Actions"], ["GitLab"], ["Jenkins"], ["CI/CD"], ["Grafana"], ["Prometheus"],
  ["React"], ["Next.js", "NextJS"], ["Vue"], ["Angular"], ["Node.js", "NodeJS"], ["Express"], ["Django"], ["Flask"], ["FastAPI"], ["Spring Boot", "Spring"], [".NET"], ["Laravel"], ["GraphQL"], ["REST API", "REST APIs", "RESTful"], ["HTML"], ["CSS"], ["Tailwind"], ["Flutter"], ["React Native"], ["Figma"],
  ["ETL"], ["ELT"], ["data modeling", "data modelling"], ["data warehouse", "data warehousing"], ["data pipeline", "data pipelines"], ["data quality"], ["data visualization", "data visualisation"], ["statistics", "statistical analysis"], ["A/B testing", "A/B tests"], ["forecasting"], ["machine learning"], ["deep learning"], ["NLP", "natural language processing"], ["computer vision"], ["LLM", "LLMs", "large language models"], ["RAG"], ["MLOps"], ["time series"], ["recommender systems", "recommendation systems"],
  ["Agile"], ["Scrum"], ["Jira"], ["stakeholder management", "stakeholders"], ["project management"], ["communication"], ["leadership"], ["teamwork", "team player"], ["presentation"], ["problem solving", "problem-solving"], ["mentoring"], ["teaching"], ["Arabic"], ["English"],
];
// Short names that are also ordinary words or letters: match them with their capitals only.
const STRICT = new Set(["R", "Go", "Swift", "Rust", "Express", "Spring", "Lambda", "Oracle", "Hive", "Looker", "Excel", "Spark", "Vue", "Flask", "Rag", "RAG", "React", "Git", "S3", "SAS"]);

function find(text: string, name: string): string | null {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
  // "R&D" is not R, "Go-to-market" is not Go, "R." at the end of a sentence is.
  return text.match(new RegExp(`(?<![\\w&/.#+-])${esc}(?![\\w&#+]|[-/.]\\w)`, STRICT.has(name) ? "" : "i"))?.[0] ?? null;
}
const findAny = (text: string, names: string[]) => names.map((n) => find(text, n)).find(Boolean) ?? null;

export type Coverage = { have: string[]; respell: { yours: string; theirs: string }[]; missing: string[] };

/** Which skills the posting names, and whether the resume text shows them, in the posting's own spelling. */
export function coverage(resume: string, posting: string): Coverage {
  const out: Coverage = { have: [], respell: [], missing: [] };
  for (const names of SKILLS) {
    const theirs = findAny(posting, names);
    if (!theirs) continue;
    if (find(resume, theirs)) out.have.push(theirs);
    else {
      const yours = findAny(resume, names);
      if (yours) out.respell.push({ yours, theirs });
      else out.missing.push(theirs);
    }
  }
  return out;
}

export const SAMPLE_BULLETS = `I was responsible for the weekly reports
Helped with the migration to the cloud
Reports were automated using Python
Built an internal dashboard used by 200+ employees daily
Automated weekly reports with Python, saving 6 hours per week
Skills: Python, SQL, Postgres, Git`;
export const SAMPLE_POSTING = `Junior Data Analyst. You will build dashboards in Power BI and answer questions with SQL and Python. Experience with PostgreSQL, data modeling and Git is a plus. Good communication with stakeholders.`;
