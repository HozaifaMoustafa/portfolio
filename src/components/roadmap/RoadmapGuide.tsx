"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import PlanView from "@/components/roadmap/PlanView";
import {
  buildPlan,
  decodeAnswers,
  encodeAnswers,
  type Answers,
  type Audience,
  type DataSource,
  type Goal,
  type Level,
  type Overrides,
  type Who,
} from "@/lib/roadmap/engine";

/*
 * "Make it yours": a short guided chat that asks about the visitor, then shows their roadmap.
 * The roadmap is built in the browser from fixed rules (instant, works without AI). If the visitor adds a
 * note and the AI is on, the note goes to /api/roadmap, which can add a short intro and small changes.
 * Answers go in the URL (?r=...) so a roadmap can be bookmarked or shared.
 */

type Step = "who" | "goal" | "skills" | "data" | "audience" | "hours" | "deadline" | "computer" | "note" | "done";
type Msg = { from: "guide" | "you"; text: string };
type Draft = Partial<Omit<Answers, "levels">> & { levels: Answers["levels"] };
/** What the chat looked like before an answer, so "Back" can return to it. */
type Snap = { msgs: Msg[]; step: Step; draft: Draft; data: DataSource[] };
type Saved = Snap & { note: string; history: Snap[] };

/** The unfinished chat survives a refresh, for this tab only. */
const SAVE_KEY = "roadmap-chat-v1";

const WHO: { v: Who; label: string }[] = [
  { v: "student", label: "Student or new graduate" },
  { v: "switcher", label: "Switching careers into data" },
  { v: "professional", label: "I already work with data (reports, Excel)" },
  { v: "manager", label: "I manage a team or make decisions" },
];
const GOAL: { v: Goal; label: string }[] = [
  { v: "job", label: "A first job in data analysis" },
  { v: "faster", label: "Do my reports faster" },
  { v: "decide", label: "Make better decisions with data" },
  { v: "next", label: "Start here, then go further (data science or engineering)" },
];
const TOOLS: { k: keyof Answers["levels"]; label: string }[] = [
  { k: "excel", label: "Excel" },
  { k: "powerbi", label: "Power BI" },
  { k: "sql", label: "SQL" },
  { k: "python", label: "Python" },
];
const LEVELS: { v: Level; label: string }[] = [
  { v: 0, label: "New" },
  { v: 1, label: "Some" },
  { v: 2, label: "Confident" },
];
const DATA: { v: DataSource; label: string }[] = [
  { v: "files", label: "Excel or CSV files" },
  { v: "pdfs", label: "PDF reports" },
  { v: "email", label: "Files that arrive by email, every day or week" },
  { v: "database", label: "A company database or ERP" },
  { v: "none", label: "I don't have data yet" },
];
const AUDIENCE: { v: Audience; label: string }[] = [
  { v: "me", label: "Just me" },
  { v: "team", label: "My team" },
  { v: "management", label: "Management or a board" },
];
const HOURS = [
  { v: 3, label: "About 3" },
  { v: 5, label: "About 5" },
  { v: 10, label: "About 10" },
  { v: 15, label: "15 or more" },
];
const DEADLINE: { v: Answers["deadline"]; label: string }[] = [
  { v: 0, label: "No deadline" },
  { v: 4, label: "About a month" },
  { v: 12, label: "About 3 months" },
  { v: 26, label: "About 6 months" },
];

const COMPUTERS: { v: Answers["computer"]; label: string }[] = [
  { v: "windows", label: "Windows" },
  { v: "mac", label: "Mac" },
];

const QUESTION: Record<Exclude<Step, "done">, string> = {
  who: "Which of these sounds most like you?",
  goal: "What do you want to be able to do at the end?",
  skills: "How comfortable are you with each tool today?",
  data: "Where does your data come from? Pick all that apply.",
  audience: "Who sees the results of your work?",
  hours: "How many hours a week can you give it?",
  deadline: "Is there a deadline?",
  computer: "Which computer will you use?",
  note: "Anything else I should know? Your field, a project you have in mind, what you've tried. Optional.",
};

const INTRO = "Hi! I'll ask a few quick questions and reshape the course roadmap around you. It takes about a minute.";

const btn =
  "inline-flex min-h-11 items-center rounded-full border border-line px-4 py-2 text-sm text-starlight transition-colors hover:border-feather focus-visible:border-feather disabled:opacity-40";
const btnOn = "inline-flex min-h-11 items-center rounded-full border border-feather bg-feather/20 px-4 py-2 text-sm text-starlight";
const primary =
  "inline-flex min-h-11 items-center rounded-full bg-feather-deep px-5 text-sm font-medium text-starlight transition-colors hover:bg-feather disabled:opacity-40";

export default function RoadmapGuide({ aiEnabled, saveEnabled }: { aiEnabled: boolean; saveEnabled: boolean }) {
  const params = useSearchParams();
  const shared = useMemo(() => decodeAnswers(params.get("r")), [params]);

  const [msgs, setMsgs] = useState<Msg[]>([{ from: "guide", text: INTRO }, { from: "guide", text: QUESTION.who }]);
  const [step, setStep] = useState<Step>("who");
  const [draft, setDraft] = useState<Draft>({ levels: { excel: 0, powerbi: 0, sql: 0, python: 0 } });
  const [data, setData] = useState<DataSource[]>([]);
  const [note, setNote] = useState("");
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [tailoring, setTailoring] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Snap[]>([]);
  const [mine, setMine] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  // A shared link opens straight on the roadmap.
  const shown = answers ?? shared;
  const plan = useMemo(() => (shown ? buildPlan(shown, answers ? overrides : {}) : null), [shown, answers, overrides]);

  useEffect(() => {
    if (step !== "done" && msgs.length > 2) bottom.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs, step]);

  // Pick up an unfinished chat after a refresh (not when a shared link is open).
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    if (shared) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read from browser storage after mount
        if (localStorage.getItem(`roadmap-mine:${encodeAnswers(shared)}`)) setMine(true);
      } catch {
        // ignore
      }
      return;
    }
    try {
      const raw = sessionStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Saved;
      if (!s || !Array.isArray(s.msgs) || typeof s.step !== "string" || s.step === "done" || !s.draft?.levels) return;
      setMsgs(s.msgs);
      setStep(s.step);
      setDraft(s.draft);
      setData(Array.isArray(s.data) ? s.data : []);
      setNote(typeof s.note === "string" ? s.note : "");
      setHistory(Array.isArray(s.history) ? s.history : []);
    } catch {
      // ignore broken or blocked storage
    }
  }, [shared]);

  // Save the chat as it goes; clear it once the roadmap is built.
  useEffect(() => {
    if (!restored.current) return;
    try {
      if (step === "done" || msgs.length <= 2) sessionStorage.removeItem(SAVE_KEY);
      else sessionStorage.setItem(SAVE_KEY, JSON.stringify({ msgs, step, draft, data, note, history } satisfies Saved));
    } catch {
      // ignore
    }
  }, [msgs, step, draft, data, note, history]);

  const knowsWork = draft.who === "professional" || draft.who === "manager";
  const shortPath = knowsWork && (draft.goal === "faster" || draft.goal === "decide");
  const sequence: Exclude<Step, "done">[] = [
    "who",
    "goal",
    "skills",
    ...(shortPath ? (["data", "audience"] as const) : []),
    "hours",
    "deadline",
    "computer",
    ...(aiEnabled && saveEnabled ? (["note"] as const) : []),
  ];
  const position = step === "done" ? sequence.length : sequence.indexOf(step) + 1;

  function say(you: string, next: Step) {
    setHistory((h) => [...h, { msgs, step, draft, data }]);
    setMsgs((m) => [...m, { from: "you", text: you }, ...(next === "done" ? [] : [{ from: "guide" as const, text: QUESTION[next as Exclude<Step, "done">] }])]);
    setStep(next);
  }

  function back() {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setMsgs(prev.msgs);
    setStep(prev.step);
    setDraft(prev.draft);
    setData(prev.data);
  }

  function finish(final: Draft & { computer: Answers["computer"] }, withNote: string) {
    const a: Answers = {
      who: final.who!,
      goal: final.goal!,
      levels: final.levels,
      hours: final.hours!,
      deadline: final.deadline!,
      computer: final.computer,
      data: shortPath ? data : [],
      audience: shortPath ? (final.audience ?? "me") : "me",
    };
    setAnswers(a);
    setStep("done");
    const code = encodeAnswers(a);
    try {
      window.history.replaceState(null, "", `?r=${code}`);
      localStorage.setItem(`roadmap-mine:${code}`, "1");
    } catch {
      // ignore
    }
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      top.current?.focus({ preventScroll: true });
    });
    if (!saveEnabled) return;
    const wantsAi = aiEnabled && withNote.trim().length > 0;
    if (wantsAi) setTailoring("busy");
    fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: code, note: withNote.trim() || undefined }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { overrides?: Overrides; tailored?: string }) => {
        if (!wantsAi) return;
        if (j.tailored === "ok" && j.overrides) {
          setOverrides(j.overrides);
          setTailoring("done");
        } else setTailoring("failed");
      })
      .catch(() => wantsAi && setTailoring("failed"));
  }

  function restart() {
    setMsgs([{ from: "guide", text: INTRO }, { from: "guide", text: QUESTION.who }]);
    setStep("who");
    setDraft({ levels: { excel: 0, powerbi: 0, sql: 0, python: 0 } });
    setData([]);
    setNote("");
    setAnswers(null);
    setOverrides({});
    setTailoring("idle");
    setHistory([]);
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch {
      // ignore
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (plan && (step === "done" || (shared && !answers && step === "who" && msgs.length === 2))) {
    return (
      <div ref={top} tabIndex={-1} aria-label="Your roadmap" className="scroll-mt-28 outline-none">
        <div className="mb-8 flex flex-wrap items-center gap-3 print:hidden">
          <button type="button" onClick={restart} className={btn}>
            {answers ? "Change my answers" : "Make my own"}
          </button>
          <button type="button" onClick={copyLink} className={btn}>
            {copied ? "Link copied" : "Copy link"}
          </button>
          <button
            type="button"
            onClick={() => {
              document.querySelectorAll("main details").forEach((d) => d.setAttribute("open", ""));
              window.print();
            }}
            className={btn}
          >
            Print or save as PDF
          </button>
        </div>
        {!answers ? (
          <p className="mb-6 text-sm text-dim print:hidden">{mine ? "Your saved roadmap. Your ticks are kept in this browser." : "Someone shared this roadmap with you."}</p>
        ) : null}
        {tailoring === "busy" ? (
          <p role="status" className="mb-6 text-sm text-feather-soft">
            Reading your note and tailoring the plan…
          </p>
        ) : tailoring === "failed" ? (
          <p role="status" className="mb-6 text-sm text-dim">
            I couldn&apos;t tailor it to your note this time, so this is the standard version for your answers.
          </p>
        ) : null}
        <PlanView plan={plan} code={encodeAnswers(shown!)} />
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-line bg-night-raised/40 p-5 sm:p-7">
      <div className="mb-5 flex min-h-11 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex items-center gap-1.5">
            {sequence.map((s, i) => (
              <span
                key={s}
                className={`h-1.5 w-1.5 rounded-full transition-colors ${i < position - 1 ? "bg-starlight" : i === position - 1 ? "bg-feather-soft" : "bg-dust"}`}
              />
            ))}
          </span>
          <span className="text-sm text-dim tabular-nums">
            Question {position} of {sequence.length}
          </span>
        </div>
        {history.length > 0 ? (
          <button
            type="button"
            onClick={back}
            aria-label="Back to the previous question"
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-muted transition-colors hover:text-starlight"
          >
            ← Back
          </button>
        ) : null}
      </div>
      <ol aria-live="polite" className="space-y-3">
        {msgs.map((m, i) => (
          <li key={i} className={m.from === "you" ? "flex justify-end" : "flex gap-3"}>
            {m.from === "guide" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/brand/mark-small-night.svg" alt="" width={28} height={28} className="mt-0.5 h-7 w-7 shrink-0 rounded-full" />
            ) : null}
            <p
              className={
                m.from === "you"
                  ? "max-w-[85%] rounded-2xl rounded-br-md bg-feather/20 px-4 py-2 text-sm text-starlight"
                  : "max-w-[85%] text-base leading-relaxed text-starlight"
              }
            >
              <span className="sr-only">{m.from === "you" ? "You: " : "Guide: "}</span>
              {m.text}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-5 pl-0 sm:pl-10">
        {step === "who" ? (
          <Options
            list={WHO}
            onPick={(v, label) => {
              setDraft((d) => ({ ...d, who: v }));
              say(label, "goal");
            }}
          />
        ) : null}
        {step === "goal" ? (
          <Options
            list={GOAL}
            onPick={(v, label) => {
              setDraft((d) => ({ ...d, goal: v }));
              say(label, "skills");
            }}
          />
        ) : null}
        {step === "skills" ? (
          <div className="space-y-3">
            {TOOLS.map((t) => (
              <div key={t.k} role="group" aria-label={t.label} className="flex flex-wrap items-center gap-2">
                <span className="w-full text-sm text-muted sm:w-20">{t.label}</span>
                {LEVELS.map((l) => (
                  <button
                    key={l.v}
                    type="button"
                    aria-pressed={draft.levels[t.k] === l.v}
                    className={draft.levels[t.k] === l.v ? btnOn : btn}
                    onClick={() => setDraft((d) => ({ ...d, levels: { ...d.levels, [t.k]: l.v } }))}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            ))}
            <button
              type="button"
              className={`${primary} mt-2`}
              onClick={() => {
                const summary = TOOLS.map((t) => `${t.label}: ${LEVELS[draft.levels[t.k]].label.toLowerCase()}`).join(", ");
                say(summary, shortPath ? "data" : "hours");
              }}
            >
              Continue
            </button>
          </div>
        ) : null}
        {step === "data" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {DATA.map((o) => {
                const on = data.includes(o.v);
                return (
                  <button
                    key={o.v}
                    type="button"
                    aria-pressed={on}
                    className={on ? btnOn : btn}
                    onClick={() => setData((d) => (on ? d.filter((x) => x !== o.v) : [...d, o.v]))}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className={primary}
              disabled={data.length === 0}
              onClick={() => say(DATA.filter((o) => data.includes(o.v)).map((o) => o.label).join("; "), "audience")}
            >
              Continue
            </button>
          </div>
        ) : null}
        {step === "audience" ? (
          <Options
            list={AUDIENCE}
            onPick={(v, label) => {
              setDraft((d) => ({ ...d, audience: v }));
              say(label, "hours");
            }}
          />
        ) : null}
        {step === "hours" ? (
          <Options
            list={HOURS}
            onPick={(v, label) => {
              setDraft((d) => ({ ...d, hours: v }));
              say(`${label} hours a week`, "deadline");
            }}
          />
        ) : null}
        {step === "deadline" ? (
          <Options
            list={DEADLINE}
            onPick={(v, label) => {
              setDraft((d) => ({ ...d, deadline: v }));
              say(label, "computer");
            }}
          />
        ) : null}
        {step === "computer" ? (
          <Options
            list={COMPUTERS}
            onPick={(v, label) => {
              const next = { ...draft, computer: v };
              setDraft(next);
              if (aiEnabled && saveEnabled) say(label, "note");
              else {
                say(label, "done");
                finish(next, "");
              }
            }}
          />
        ) : null}
        {step === "note" ? (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) setMsgs((m) => [...m, { from: "you", text: note.trim() }]);
              finish({ ...draft, computer: draft.computer ?? "windows" }, note);
            }}
          >
            <label htmlFor="roadmap-note" className="sr-only">
              Anything else (optional)
            </label>
            <textarea
              id="roadmap-note"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 500))}
              rows={3}
              dir="auto"
              placeholder="For example: I'm an accountant, I want to automate our monthly closing report."
              className="w-full rounded-2xl border border-line bg-night px-4 py-3 text-sm text-starlight placeholder:text-dim focus:border-feather focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className={primary}>
                Build my roadmap
              </button>
              <span className="text-xs text-dim">If you write something, an AI reads it to tailor the plan. Don&apos;t include personal details.</span>
            </div>
          </form>
        ) : null}
        <div ref={bottom} />
      </div>
    </div>
  );
}

function Options<T extends string | number>({ list, onPick }: { list: { v: T; label: string }[]; onPick: (v: T, label: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((o) => (
        <button key={String(o.v)} type="button" className={btn} onClick={() => onPick(o.v, o.label)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
