"use client";

import Link from "next/link";
import { useRef, useState } from "react";

/*
 * The heart of personal-os, playable: five things arrive, each gets one of four answers, and the cap of five commitments
 * asks what to pause before a sixth. Items and the three starting commitments are from the project's fictional demo.
 * The colours are the app's own, light in both themes, because this is a piece of the app and not of the site.
 */

const ITEMS = [
  { name: "Student society committee elections", due: "Closes in 2 days" },
  { name: "Open-source documentation sprint", due: "This weekend" },
  { name: "Regional hackathon sign-up, teams of 3", due: "Closes in 4 days" },
  { name: "Guest lecture on causal inference", due: "In 6 days" },
  { name: "Learn a second plotting library", due: "No deadline" },
];
const START = ["Book the exam seat", "Statistics 2 problem sheet", "Databases coursework"];
const CAP = 5;
const CHOICES = [
  { key: "do", label: "Do", hint: "Take it on now", look: "bg-[#14794f] text-[#ffffff] hover:bg-[#0f6341]" },
  { key: "schedule", label: "Schedule", hint: "Put it in this week", look: "bg-[#2a60d6] text-[#ffffff] hover:bg-[#214fb4]" },
  { key: "park", label: "Park", hint: "Look again later", look: "bg-[#f5bd12] text-[#15323a] hover:bg-[#ffd84a]" },
  { key: "drop", label: "Drop", hint: "Not doing it, on purpose", look: "bg-[#d5e1e1] text-[#15323a] hover:bg-[#c3d4d4]" },
] as const;
const LANES = ["#bcd6ff", "#dfcbff", "#b6e8c6", "#ffcdb8", "#f3dd9a", "#b2e5ea", "#ffc9dc"];

type Board = { at: number; on: string[]; parked: string[]; dropped: string[] };
const FRESH: Board = { at: 0, on: START, parked: [], dropped: [] };

export default function DecideFive() {
  const [board, setBoard] = useState(FRESH);
  const [full, setFull] = useState(false);
  const ask = useRef<HTMLHeadingElement>(null);
  const item = ITEMS[board.at];
  const colour = (name: string) => LANES[[...START, ...ITEMS.map((i) => i.name)].indexOf(name) % LANES.length];

  const choose = (key: (typeof CHOICES)[number]["key"]) => {
    if ((key === "do" || key === "schedule") && board.on.length >= CAP) {
      setFull(true);
      requestAnimationFrame(() => ask.current?.focus());
      return;
    }
    const next = { ...board, at: board.at + 1 };
    if (key === "park") next.parked = [...board.parked, item.name];
    else if (key === "drop") next.dropped = [...board.dropped, item.name];
    else next.on = [...board.on, item.name];
    setBoard(next);
    if (next.at === ITEMS.length) requestAnimationFrame(() => ask.current?.focus());
  };
  const pause = (name: string) => {
    setBoard({ ...board, at: board.at + 1, on: [...board.on.filter((x) => x !== name), item.name], parked: [...board.parked, name] });
    setFull(false);
    requestAnimationFrame(() => ask.current?.focus());
  };
  const letGo = () => {
    setBoard({ ...board, at: board.at + 1, dropped: [...board.dropped, item.name] });
    setFull(false);
    requestAnimationFrame(() => ask.current?.focus());
  };
  const again = () => {
    setBoard(FRESH);
    setFull(false);
    requestAnimationFrame(() => ask.current?.focus());
  };
  const list = (names: string[]) => (names.length ? names.join(", ") : "nothing yet");

  return (
    <section aria-labelledby="five-title" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-6xl">
        <h2 id="five-title" className="max-w-3xl text-balance font-serif text-[clamp(30px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
          Five things just arrived. Decide.
        </h2>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">This student already has three commitments, and the limit is five. Try saying yes to everything.</p>

        <div className="mt-10 grid overflow-hidden rounded-3xl border border-line bg-[#f4f8f7] text-[#15323a] lg:grid-cols-[1.05fr_1fr]">
          <div className="flex min-h-[27rem] flex-col p-6 sm:p-9">
            {full ? (
              <div key="full" className="os-in">
                <h3 ref={ask} tabIndex={-1} className="text-balance text-2xl font-semibold leading-tight tracking-tight outline-none! sm:text-3xl">
                  That would be six. What do you pause to make room?
                </h3>
                <p className="mt-3 text-[#4b666d]">For: {item.name}</p>
                <ul className="mt-5 grid gap-2">
                  {board.on.map((name) => (
                    <li key={name}>
                      <button type="button" onClick={() => pause(name)} style={{ background: colour(name) }} className="min-h-12 w-full cursor-pointer rounded-full px-5 text-left font-medium transition-opacity hover:opacity-80">
                        Pause: {name}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={letGo} className="mt-3 min-h-11 cursor-pointer px-1 font-medium underline underline-offset-4">
                  Keep all five and drop the new one
                </button>
              </div>
            ) : item ? (
              <>
                <p className="tabular-nums text-[#4b666d]">
                  {board.at + 1} of {ITEMS.length} for now
                </p>
                <div key={board.at} className="os-in mt-4 pb-7">
                  <h3 ref={ask} tabIndex={-1} className="text-balance text-2xl font-semibold leading-tight tracking-tight outline-none! sm:text-3xl">
                    {item.name}
                  </h3>
                  <p className="mt-2 font-medium">{item.due}</p>
                  <p className="mt-5 max-w-[40ch] leading-relaxed text-[#4b666d]">Would you still do it if nobody else were doing it? What would you drop to make time for it?</p>
                </div>
                <div className="mt-auto grid grid-cols-2 overflow-hidden rounded-3xl">
                  {CHOICES.map((c) => (
                    <button key={c.key} type="button" onClick={() => choose(c.key)} className={`min-h-24 cursor-pointer p-4 text-left transition-colors focus-visible:relative focus-visible:-outline-offset-4 focus-visible:outline-current sm:p-5 ${c.look}`}>
                      <span className="block text-xl font-semibold">{c.label}</span>
                      <span className="mt-1 block leading-snug">{c.hint}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="os-in my-auto">
                <h3 ref={ask} tabIndex={-1} className="text-balance text-3xl font-semibold leading-tight tracking-tight outline-none! sm:text-4xl">
                  Done. That is enough for now.
                </h3>
                <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-[#4b666d]">
                  Nothing is waiting in the back of your mind: each thing is taken on, parked with a reason to look again, or dropped on purpose.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href="/lab/inbox-triage" className="inline-flex min-h-12 items-center rounded-full bg-[#0c5c63] px-6 font-medium text-[#ffffff] transition-colors hover:bg-[#084a50]">
                    Try it on your own list
                  </Link>
                  <button type="button" onClick={again} className="min-h-11 cursor-pointer font-medium underline underline-offset-4">
                    Start again
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#e6efed] p-6 sm:p-9" aria-live="polite">
            <p className="text-lg font-semibold">
              Taken on{" "}
              <span className="ml-1 font-normal tabular-nums text-[#4b666d]">
                {board.on.length} of {CAP}
              </span>
            </p>
            <ul className="mt-4 grid gap-2">
              {Array.from({ length: CAP }, (_, i) => board.on[i]).map((name, i) =>
                name ? (
                  <li key={name} className="os-bar flex min-h-11 items-center rounded-full px-5 py-1.5 font-medium leading-tight" style={{ background: colour(name) }}>
                    {name}
                  </li>
                ) : (
                  <li key={`free-${i}`} className="flex min-h-11 items-center rounded-full border-2 border-dashed border-[#a9bfc0] px-5 text-[#4b666d]">
                    Free
                  </li>
                ),
              )}
            </ul>
            <dl className="mt-7 grid gap-4 leading-snug">
              <div>
                <dt className="font-semibold">Parked</dt>
                <dd className="mt-0.5 text-[#4b666d]">{list(board.parked)}</dd>
              </div>
              <div>
                <dt className="font-semibold">Let go</dt>
                <dd className="mt-0.5 text-[#4b666d]">{list(board.dropped)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
