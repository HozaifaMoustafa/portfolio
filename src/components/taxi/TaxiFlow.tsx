import ToolIcon from "@/components/ToolIcon";

/* How a month of rides moves through the project. Facts from the taxi repo's README and docs/architecture.svg. */
const STAGES: { title: string; tools: string[]; text: string }[] = [
  { title: "Collect", tools: ["Python"], text: "City trip files and Open-Meteo's hourly weather. Raw files are never edited." },
  { title: "Check and load", tools: ["Airflow", "Docker"], text: "Every month. Bad data stops here, before it reaches the tables." },
  { title: "Model", tools: ["dbt", "PostgreSQL", "Databricks"], text: "One star schema, built the same way on two databases." },
  { title: "Measure", tools: ["PySpark"], text: "Wet hours against dry hours of the same month, weekday and hour." },
  { title: "Show", tools: ["GitHub Actions"], text: "Tests run on every push, and a public dashboard shows the answer." },
];

export default function TaxiFlow() {
  return (
    <section aria-labelledby="flow-title" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-6xl">
        <h2 id="flow-title" className="text-balance font-serif text-[clamp(30px,3.6vw,44px)] font-semibold leading-[1.1] tracking-tight">
          46.4 million rows in, one answer out
        </h2>
        <ol className="taxi-flow relative mt-10 grid gap-9 lg:grid-cols-5 lg:gap-6">
          {STAGES.map((s) => (
            <li key={s.title} className="relative grid grid-cols-[3rem_1fr] gap-x-5 lg:block">
              <span aria-hidden className="relative z-10 grid size-12 place-items-center rounded-full border border-feather bg-night">
                <span className="size-3 rounded-full bg-feather" />
              </span>
              <div>
                <h3 className="font-serif text-xl font-semibold tracking-tight lg:mt-5">{s.title}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  {s.tools.map((t) => (
                    <li key={t} className="flex items-center gap-2 text-sm">
                      <ToolIcon name={t} className="size-5 text-feather-soft" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
