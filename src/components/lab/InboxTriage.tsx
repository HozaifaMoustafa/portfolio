"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SAMPLE_INBOX, addDays, capture, daysBetween, iso, localToday } from "@/lib/lab/capture";

/*
 * Inbox triage on /lab/inbox-triage: the front door of personal-os (capture → do / schedule / park / drop,
 * never more than five commitments), in the browser. Saved in this browser only (localStorage). The download
 * uses personal-os's own line format, so its tools can read the lines back.
 */

const KEY = "inbox-triage-v1";
const CAP = 5;

type State = "inbox" | "do" | "week" | "parked" | "dropped" | "done";
type Item = { id: string; text: string; on: string; due: string | null; link: string | null; state: State; at?: string; revisit?: string; reason?: string };

const STATES: State[] = ["inbox", "do", "week", "parked", "dropped", "done"];
function load(): Item[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw)
      ? raw.filter((i) => typeof i?.id === "string" && typeof i.text === "string" && STATES.includes(i.state) && (!i.link || /^https?:\/\//i.test(i.link)))
      : [];
  } catch {
    return [];
  }
}

const day = (s: string) => Date.parse(s);
const nice = (s: string) => new Date(day(s)).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
function when(due: string, today: number) {
  const n = daysBetween(today, day(due));
  if (n < 0) return `Passed ${nice(due)}`;
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `${nice(due)}, in ${n} days`;
}
const byDue = (a: Item, b: Item) => (a.due ?? "9999").localeCompare(b.due ?? "9999");
const active = (i: Item) => i.state === "do" || i.state === "week";

function toMarkdown(items: Item[], today: string): string {
  const line = (i: Item) =>
    [
      `- [${active(i) || i.state === "done" ? (i.at ?? i.on) : i.on} . from ${active(i) || i.state === "done" ? "triage" : "user"}] ${i.text}`,
      i.due && `[due ${i.due}]`,
      i.link && `[link ${i.link}]`,
      `[id ${i.id}]`,
      i.state === "week" && "[this-week]",
      i.state === "parked" && `[revisit ${i.revisit}] [parked ${i.at}]`,
      i.state === "dropped" && `[dropped ${i.at}: ${i.reason}]`,
      i.state === "done" && `[done ${i.at}]`,
    ]
      .filter(Boolean)
      .join(" ");
  const part = (title: string, keep: (i: Item) => boolean) => {
    const rows = items.filter(keep).sort(byDue);
    return rows.length ? `\n## ${title}\n\n${rows.map(line).join("\n")}\n` : "";
  };
  return (
    `# Triage, ${today}\n` +
    part("Commitments", active) +
    part("Not decided yet (inboxes/_capture/inbox.md)", (i) => i.state === "inbox") +
    part("Parked (triage/parked.md)", (i) => i.state === "parked") +
    part("Dropped (triage/dropped.md)", (i) => i.state === "dropped") +
    part("Done", (i) => i.state === "done") +
    "\nThe lines use the format of personal-os: https://github.com/HozaifaMoustafa/personal-os\n"
  );
}

const noop = () => () => {};
export default function InboxTriage() {
  // The list and today's date belong to the visitor's browser, so the server draws only the space for them.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return ready ? <Board /> : <div className="mt-12 min-h-[60vh]" />;
}

const small = "min-h-11 rounded-full border border-line px-3 sm:px-4 text-sm font-medium text-muted transition-colors hover:border-feather hover:text-starlight";
const main = "min-h-11 rounded-full bg-feather-deep px-5 text-sm font-medium text-on-accent transition-colors hover:bg-feather disabled:opacity-60";
const box = "w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather";

type Open = { id: string; ask: "park" | "drop" | "room"; want?: "do" | "week" } | null;

function Board() {
  const [items, setItems] = useState<Item[]>(load);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<Open>(null);
  const [said, setSaid] = useState("");
  const [saved, setSaved] = useState(true);
  const [today] = useState(() => localToday());
  const heading = useRef<HTMLHeadingElement>(null);
  const now = iso(today);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      queueMicrotask(() => setSaved(false)); // private mode or full storage: the list still works until the tab closes
    }
  }, [items]);

  const add = (text: string) => {
    const lines = text.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "")).filter((l) => l.trim()).slice(0, 100);
    const fresh = lines
      .map((l) => capture(l.slice(0, 500), today))
      .filter((c) => c.text || c.link)
      .map((c): Item => ({ id: crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0").slice(0, 6), text: c.text || c.link!, link: c.link, due: c.due === null ? null : iso(c.due), on: now, state: "inbox" }));
    if (!fresh.length) return;
    setItems((l) => [...l, ...fresh]);
    setDraft("");
    setSaid(`Added ${fresh.length}`);
  };
  const move = (id: string, to: Partial<Item>, message: string) => {
    setItems((l) => l.map((i) => (i.id === id ? { ...i, revisit: undefined, reason: undefined, ...to, at: now } : i)));
    setOpen(null);
    setSaid(message);
    // The row that had the focus is gone; keep keyboard users in the list.
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const commit = (i: Item, to: "do" | "week") => {
    if (items.filter(active).length >= CAP) setOpen({ id: i.id, ask: "room", want: to });
    else move(i.id, { state: to }, `Committed: ${i.text}`);
  };
  const swap = (out: Item, id: string, want: "do" | "week") => {
    setItems((l) => l.map((i) => (i.id === out.id ? { ...i, state: "parked", revisit: iso(addDays(today, 14)), at: now } : i)));
    move(id, { state: want }, `Paused “${out.text}” for two weeks to make room`);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(items, now)], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `triage-${now}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const second = items.filter((i) => i.state === "parked" && i.revisit! <= now);
  const undecided = [...items.filter((i) => i.state === "inbox"), ...second].sort(byDue);
  const mine = items.filter(active).sort(byDue);
  const parked = items.filter((i) => i.state === "parked" && i.revisit! > now).sort((a, b) => a.revisit!.localeCompare(b.revisit!));
  const dropped = items.filter((i) => i.state === "dropped");
  const done = items.filter((i) => i.state === "done");

  const ask = (i: Item) => {
    if (open?.id !== i.id) return null;
    if (open.ask === "park")
      return (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={`When to look at ${i.text} again`}>
          <span className="mr-1 text-sm text-muted">Look again in</span>
          {([["a week", 7], ["two weeks", 14], ["a month", 30]] as const).map(([label, n], k) => (
            <button key={n} type="button" autoFocus={k === 0} onClick={() => move(i.id, { state: "parked", revisit: iso(addDays(today, n)) }, `Parked: ${i.text}`)} className={small}>
              {label}
            </button>
          ))}
        </div>
      );
    if (open.ask === "drop")
      return (
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const reason = String(new FormData(e.currentTarget).get("reason") ?? "").replace(/[[\]\s]+/g, " ").trim();
            if (reason) move(i.id, { state: "dropped", reason }, `Dropped: ${i.text}`);
          }}
        >
          <input name="reason" required maxLength={160} autoFocus dir="auto" aria-label={`Why you are dropping ${i.text}`} placeholder="Why not? One line for future you" className={`${box} min-w-0 flex-1 basis-56`} />
          <button className={main}>Drop it</button>
        </form>
      );
    return (
      <div className="mt-4 rounded-xl border border-dune/40 p-4">
        <p className="text-base">You already have {CAP} commitments. Which one do you pause for two weeks?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {mine.map((m, k) => (
            <button key={m.id} type="button" autoFocus={k === 0} dir="auto" onClick={() => swap(m, i.id, open.want!)} className={`${small} py-2 text-left`}>
              {m.text}
            </button>
          ))}
        </div>
      </div>
    );
  };
  const toggle = (id: string, to: "park" | "drop") => setOpen((o) => (o?.id === id && o.ask === to ? null : { id, ask: to }));

  return (
    <div className="mt-12">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add(draft);
        }}
      >
        <label htmlFor="capture" className="font-serif text-2xl font-semibold tracking-tight">
          What is on your mind?
        </label>
        <p id="capture-help" className="mt-2 max-w-[62ch] text-base text-muted">
          One thing per line, typed or dictated. Dates in English are picked out: “due Friday”, “in 2 weeks”, “14 January”. So are links.
        </p>
        <textarea
          id="capture"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-describedby="capture-help"
          rows={4}
          maxLength={20000}
          dir="auto"
          placeholder="Scholarship form, due Friday"
          className={`${box} mt-4 resize-y`}
        />
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button className={main} disabled={!draft.trim()}>
            Add to the list
          </button>
          {items.length === 0 && (
            <button type="button" onClick={() => add(SAMPLE_INBOX)} className="min-h-11 text-sm font-medium text-feather-soft hover:underline">
              Try an example
            </button>
          )}
          <p className="text-sm text-muted">{saved ? "Saved in this browser only. Nothing is sent." : "This browser won’t save the list. Download it before you close the tab."}</p>
        </div>
      </form>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      {items.length > 0 && (
        <div className="mt-16 grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <section aria-labelledby="decide-title">
            <h2 id="decide-title" ref={heading} tabIndex={-1} className="font-serif text-2xl font-semibold tracking-tight outline-none">
              {undecided.length ? `${undecided.length} to decide` : "Everything is decided"}
            </h2>
            {undecided.length === 0 && <p className="mt-2 text-base text-muted">Add more above, or get on with your {mine.length === 1 ? "commitment" : "commitments"}.</p>}
            <ul className="mt-5 divide-y divide-line border-y border-line empty:hidden">
              {undecided.map((i) => (
                <li key={i.id} className="py-5">
                  <ItemText i={i} today={today} extra={i.state === "parked" ? "Parked earlier, time for a second look" : undefined} />
                  <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Decide: ${i.text}`}>
                    <button type="button" onClick={() => commit(i, "week")} className={small}>
                      This week
                    </button>
                    <button type="button" onClick={() => commit(i, "do")} className={small}>
                      I&apos;ll do it
                    </button>
                    <button type="button" aria-expanded={open?.id === i.id && open.ask === "park"} onClick={() => toggle(i.id, "park")} className={small}>
                      Not now
                    </button>
                    <button type="button" aria-expanded={open?.id === i.id && open.ask === "drop"} onClick={() => toggle(i.id, "drop")} className={small}>
                      Drop
                    </button>
                  </div>
                  {ask(i)}
                </li>
              ))}
            </ul>
          </section>

          <div className="grid content-start gap-12">
            <section aria-labelledby="mine-title">
              <h2 id="mine-title" className="font-serif text-2xl font-semibold tracking-tight">
                {mine.length} of {CAP} commitments
              </h2>
              <div className="mt-4 flex gap-2" aria-hidden>
                {Array.from({ length: CAP }, (_, n) => (
                  <span key={n} className={`h-1.5 flex-1 rounded-full ${n < mine.length ? "bg-feather" : "bg-line"}`} />
                ))}
              </div>
              {mine.length === 0 ? (
                <p className="mt-4 text-base text-muted">Nothing yet. Five at most, so the ones you pick get done.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {mine.map((i) => (
                    <li key={i.id} className="py-4">
                      <ItemText i={i} today={today} extra={i.state === "week" ? "This week" : undefined} />
                      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={i.text}>
                        <button type="button" onClick={() => move(i.id, { state: "done" }, `Done: ${i.text}`)} className={small}>
                          Done
                        </button>
                        <button type="button" aria-expanded={open?.id === i.id && open.ask === "park"} onClick={() => toggle(i.id, "park")} className={small}>
                          Pause
                        </button>
                        <button type="button" aria-expanded={open?.id === i.id && open.ask === "drop"} onClick={() => toggle(i.id, "drop")} className={small}>
                          Drop
                        </button>
                      </div>
                      {ask(i)}
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {[
              { title: "Parked", list: parked, note: (i: Item) => `Back on ${nice(i.revisit!)}` },
              { title: "Dropped on purpose", list: dropped, note: (i: Item) => i.reason! },
              { title: "Done", list: done, note: (i: Item) => nice(i.at!) },
            ].map(
              (g) =>
                g.list.length > 0 && (
                  <details key={g.title} open={g.title === "Parked"}>
                    <summary className="flex min-h-11 cursor-pointer items-center text-base font-medium hover:text-feather-soft">
                      {g.title}: {g.list.length}
                    </summary>
                    <ul className="mt-1 grid gap-3">
                      {g.list.map((i) => (
                        <li key={i.id} className="flex items-start justify-between gap-4 text-base">
                          <span className="min-w-0 break-words" dir="auto">
                            {i.text}
                            <span className="block text-sm text-muted">{g.note(i)}</span>
                          </span>
                          <button type="button" onClick={() => move(i.id, { state: "inbox" }, `Back on the list: ${i.text}`)} className="min-h-11 shrink-0 text-sm font-medium text-feather-soft hover:underline" aria-label={`Decide again: ${i.text}`}>
                            Decide again
                          </button>
                        </li>
                      ))}
                    </ul>
                  </details>
                ),
            )}
            <div className="flex flex-wrap gap-2 border-t border-line pt-6">
              <button type="button" onClick={download} className={small}>
                Download as Markdown
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Clear the whole list from this browser? This can't be undone.")) setItems([]);
                }}
                className={small}
              >
                Clear everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ItemText({ i, today, extra }: { i: Item; today: number; extra?: string }) {
  const late = i.due !== null && day(i.due) < today;
  return (
    <div className="min-w-0">
      <p className="break-words text-lg leading-snug text-starlight" dir="auto">
        {i.text}
      </p>
      {(i.due || i.link || extra) && (
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
          {i.due && <span className={late ? "text-alert-soft" : "text-dune"}>{when(i.due, today)}</span>}
          {extra && <span>{extra}</span>}
          {i.link && (
            <a href={i.link} target="_blank" rel="noopener noreferrer nofollow" className="text-feather-soft underline underline-offset-[3px]">
              Open link<span className="sr-only"> for {i.text} (new tab)</span>
            </a>
          )}
        </p>
      )}
    </div>
  );
}
