import { MODULE_BY_ID, TOOL_INFO, type Tool } from "@/content/roadmaps";
import type { Plan, PlanItem } from "@/lib/roadmap/engine";

/* A personal roadmap: modules grouped by tool, in order, with weeks and notes. */

const STATUS_LABEL = { learn: "Learn", review: "Review", skip: "Skip or skim" } as const;

function groups(items: PlanItem[]) {
  const out: { tool: Tool; items: PlanItem[] }[] = [];
  for (const it of items) {
    const tool = MODULE_BY_ID[it.id].tool;
    const last = out[out.length - 1];
    if (last && last.tool === tool) last.items.push(it);
    else out.push({ tool, items: [it] });
  }
  return out;
}

function weeks(it: PlanItem) {
  if (it.weekFrom === undefined || it.weekTo === undefined) return null;
  return it.weekFrom === it.weekTo ? `Week ${it.weekFrom}` : `Weeks ${it.weekFrom}–${it.weekTo}`;
}

function Item({ it, later = false }: { it: PlanItem; later?: boolean }) {
  const m = MODULE_BY_ID[it.id];
  const w = weeks(it);
  return (
    <li className="relative pl-8">
      <span
        aria-hidden
        className={`absolute left-0 top-1.5 h-3 w-3 rounded-full border ${
          it.status === "skip" || later ? "border-dust bg-transparent" : it.status === "review" ? "border-feather bg-feather/40" : "border-feather bg-feather"
        }`}
      />
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className={`font-serif text-lg font-semibold leading-snug tracking-tight ${it.status === "skip" ? "text-muted" : ""}`}>{m.title}</h4>
        {!later ? (
          <span className={`text-xs font-medium ${it.status === "skip" ? "text-dim" : "text-feather-soft"}`}>{STATUS_LABEL[it.status]}</span>
        ) : null}
        {w ? <span className="font-mono text-xs text-dim">{w}</span> : null}
        {it.hours > 0 ? <span className="font-mono text-xs text-dim">~{it.hours} h</span> : null}
      </div>
      <p className="mt-1 text-sm leading-relaxed text-muted">{m.outcome}</p>
      {it.notes.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {it.notes.map((n) => (
            <li key={n} className="text-sm leading-relaxed text-dune">
              {n}
            </li>
          ))}
        </ul>
      ) : null}
      {it.status !== "skip" && !later ? (
        <details className="group mt-2 text-sm">
          <summary className="cursor-pointer list-none text-dim hover:text-starlight print:hidden [&::-webkit-details-marker]:hidden">
            <span className="underline decoration-line underline-offset-4 group-open:hidden">What it covers</span>
            <span className="hidden underline decoration-line underline-offset-4 group-open:inline">Hide topics</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted marker:text-dust">
            {m.topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {m.link ? (
            <a href={m.link.href} className="mt-2 inline-block text-feather-soft underline underline-offset-[3px]">
              {m.link.label}
            </a>
          ) : null}
        </details>
      ) : null}
    </li>
  );
}

export default function PlanView({ plan }: { plan: Plan }) {
  const gs = groups(plan.items);
  return (
    <div>
      <h3 className="font-serif text-[clamp(26px,3vw,36px)] font-semibold leading-tight tracking-tight">{plan.headline}</h3>
      {plan.intro ? <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-starlight">{plan.intro}</p> : null}
      <ul className="mt-4 max-w-[62ch] space-y-2 text-base leading-relaxed text-muted">
        {plan.why.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      {plan.warnings.length > 0 ? (
        <ul className="mt-5 space-y-2 border-l-2 border-dune pl-4 text-sm leading-relaxed text-dune">
          {plan.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}

      <ol className="mt-10 space-y-10">
        {gs.map((g, i) => {
          const info = TOOL_INFO[g.tool];
          const doing = g.items.some((x) => x.status !== "skip");
          const fullTool = info.project && g.items.length >= 3 && doing;
          return (
            <li key={`${g.tool}-${i}`}>
              <p className="text-sm font-medium text-dim">
                Stage {i + 1} · {info.name}
              </p>
              <ul className="mt-4 space-y-6 border-l border-line pl-0 [&>li]:-ml-[6px]">
                {g.items.map((it) => (
                  <Item key={it.id} it={it} />
                ))}
              </ul>
              {fullTool ? (
                <p className="mt-5 rounded-2xl border border-line bg-night-raised/40 p-4 text-sm leading-relaxed text-muted">
                  <span className="font-medium text-starlight">Finish the stage with a project. </span>
                  {info.project}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {plan.later.length > 0 ? (
        <div className="mt-12 border-t border-line pt-8">
          <h3 className="font-serif text-xl font-semibold tracking-tight">Later, when you need it</h3>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">Not needed for your goal right now. Come back to these after the plan above.</p>
          <ul className="mt-5 space-y-5 border-l border-line [&>li]:-ml-[6px]">
            {plan.later.map((it) => (
              <Item key={it.id} it={it} later />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
