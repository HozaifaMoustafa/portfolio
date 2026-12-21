"use client";

import Link from "next/link";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { MODULE_BY_ID, TOOL_INFO, type Tool } from "@/content/roadmaps";
import type { Plan, PlanItem } from "@/lib/roadmap/engine";
import { SITE } from "@/lib/site";

/*
 * A personal roadmap: modules grouped by tool, in order, with weeks and notes.
 * Visitors can tick modules off; ticks are kept in this browser (localStorage), keyed by the plan's code,
 * and light up a small constellation at the top.
 */

const CHANGED = "roadmap-progress";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGED, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGED, cb);
  };
}

/** The ids ticked for this plan, read from localStorage without a hydration mismatch. */
function useDone(code: string) {
  const key = `roadmap-done:${code}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
  const done = useMemo(() => new Set(raw ? raw.split(",") : []), [raw]);
  const toggle = useCallback(
    (id: string) => {
      const next = new Set(done);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        if (next.size) localStorage.setItem(key, [...next].join(","));
        else localStorage.removeItem(key);
        window.dispatchEvent(new Event(CHANGED));
      } catch {
        // storage blocked: nothing to keep
      }
    },
    [done, key],
  );
  return { done, toggle };
}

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

function Item({ it, later = false, done = false, onToggle }: { it: PlanItem; later?: boolean; done?: boolean; onToggle?: () => void }) {
  const m = MODULE_BY_ID[it.id];
  const w = weeks(it);
  const trackable = !later && it.status !== "skip" && onToggle;
  return (
    <li className="relative pl-8">
      <span
        aria-hidden
        className={`absolute left-0 top-1.5 h-3 w-3 rounded-full border transition-[background-color,box-shadow] ${
          done
            ? "border-starlight bg-starlight shadow-[0_0_10px_2px_rgba(244,239,226,0.45)]"
            : it.status === "skip" || later
              ? "border-dust bg-transparent"
              : it.status === "review"
                ? "border-feather bg-feather/40"
                : "border-feather bg-feather"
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
      {trackable ? (
        <label className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-dim hover:text-starlight print:hidden">
          <input type="checkbox" checked={done} onChange={onToggle} className="h-4 w-4 accent-feather" />
          {done ? "Done" : "Mark as done"}
        </label>
      ) : null}
    </li>
  );
}

/** One star per module to do, along the feather's gentle wave; finished ones light up and the line fills in. */
function Progress({ items, done }: { items: PlanItem[]; done: Set<string> }) {
  const n = items.length;
  if (n === 0) return null;
  const W = 640;
  const H = 72;
  const pts = items.map((it, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    // a little fixed jitter per module so it reads as a constellation, not a chart
    const h = [...it.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
    return { x: 24 + t * (W - 48), y: H / 2 + 16 * Math.sin(2 * Math.PI * (t - 0.15)) + ((h % 9) - 4), on: done.has(it.id) };
  });
  const finished = items.filter((it) => done.has(it.id));
  const hours = items.reduce((a, it) => a + it.hours, 0);
  const hoursDone = finished.reduce((a, it) => a + it.hours, 0);
  // the lit line runs up to the last finished star
  const lastOn = pts.reduce((a, p, i) => (p.on ? i : a), -1);
  const path = (ps: typeof pts) => ps.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const summary = `${finished.length} of ${n} modules done, ${hoursDone} of ${hours} hours`;
  return (
    <div className="mt-8 rounded-3xl border border-line bg-night-raised/40 p-5 print:hidden">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="h-auto w-full">
        <path d={path(pts)} fill="none" stroke="var(--line)" strokeWidth={1.5} />
        {lastOn > 0 ? <path d={path(pts.slice(0, lastOn + 1))} fill="none" stroke="var(--feather)" strokeOpacity={0.7} strokeWidth={2} /> : null}
        {pts.map((p, i) => (
          <circle
            key={items[i].id}
            cx={p.x}
            cy={p.y}
            r={p.on ? 5.5 : 3.5}
            fill={p.on ? "var(--starlight)" : "var(--dust)"}
            style={p.on ? { filter: "drop-shadow(0 0 4px rgba(244,239,226,.6))" } : undefined}
          />
        ))}
      </svg>
      <p className="mt-3 text-sm text-muted">
        <span className="font-medium text-starlight tabular-nums">
          {finished.length} of {n}
        </span>{" "}
        modules done · <span className="tabular-nums">{hoursDone}</span> of <span className="tabular-nums">{hours}</span> hours.{" "}
        {finished.length === 0
          ? "Tick a module when you finish it and its star lights up."
          : finished.length === n
            ? "Every star is lit. Time for the capstone."
            : "Saved in this browser."}
      </p>
    </div>
  );
}

export default function PlanView({ plan, code }: { plan: Plan; code: string }) {
  const gs = groups(plan.items);
  const { done, toggle } = useDone(code);
  const todo = plan.items.filter((it) => it.status !== "skip");
  const link = `${SITE.url}/roadmaps/data-analysis?r=${code}`;
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent("A question about my data roadmap")}&body=${encodeURIComponent(
    `Hi Hozaifa,\n\nThis is my roadmap: ${link}\n\nMy question:\n`,
  )}`;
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
        <ul className="mt-5 space-y-2 rounded-2xl border border-dune/40 bg-dune/5 p-4 text-sm leading-relaxed text-dune">
          {plan.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}

      <Progress items={todo} done={done} />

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
                  <Item key={it.id} it={it} done={done.has(it.id)} onToggle={() => toggle(it.id)} />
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

      <div className="mt-12 border-t border-line pt-8 print:hidden">
        <h3 className="font-serif text-xl font-semibold tracking-tight">When you get stuck</h3>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">
          Send me your question with this plan attached, or see what students built at the end of the same path.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={mail}
            className="inline-flex min-h-11 items-center rounded-full bg-feather-deep px-5 text-sm font-medium text-starlight transition-colors hover:bg-feather"
          >
            Ask me about this plan
          </a>
          <Link
            href="/showcase"
            className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-starlight transition-colors hover:border-feather"
          >
            See student projects
          </Link>
        </div>
      </div>
    </div>
  );
}
