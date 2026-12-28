import {
  siApacheairflow,
  siApachekafka, siApachespark, siDatabricks, siDocker, siExpress, siFastapi, siGithubactions, siKeras,
  siLatex, siNodedotjs, siPandas, siPostgresql, siPython, siReact, siRedis, siScikitlearn, siSupabase,
} from "simple-icons";

/* Tool logos (Simple Icons, CC0) in the text colour. A tool that isn't here, like dbt, shows its name only: never draw a logo by hand. */
const ICONS: Record<string, { path: string }> = {
  Airflow: siApacheairflow,
  Kafka: siApachekafka,
  PySpark: siApachespark,
  Spark: siApachespark,
  Databricks: siDatabricks,
  Docker: siDocker,
  Express: siExpress,
  FastAPI: siFastapi,
  "GitHub Actions": siGithubactions,
  Keras: siKeras,
  LaTeX: siLatex,
  "Node.js": siNodedotjs,
  pandas: siPandas,
  PostgreSQL: siPostgresql,
  "PostgreSQL + pgvector": siPostgresql,
  Python: siPython,
  React: siReact,
  "Redis/RQ": siRedis,
  "scikit-learn": siScikitlearn,
  Supabase: siSupabase,
};

export default function ToolIcon({ name, className = "size-3.5" }: { name: string; className?: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 fill-current ${className}`}>
      <path d={icon.path} />
    </svg>
  );
}
