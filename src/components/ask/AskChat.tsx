"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Markdown from "@/components/notes/Markdown";

/* The /ask conversation: questions go to /api/ask, answers stream in as Markdown. */

type Turn = { q: string; a: string; error?: boolean; done: boolean };

const SUGGESTIONS = [
  "What did Hozaifa find in the STC TV data?",
  "How is the UpHeal RAG system built?",
  "What does Hozaifa teach, and where?",
  "Which projects use Docker?",
];

export default function AskChat() {
  const params = useSearchParams();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef(false);
  const abort = useRef<AbortController | null>(null);

  async function ask(question: string) {
    const q = question.trim();
    if (q.length < 3 || busy) return;
    setBusy(true);
    setDraft("");
    const history = turns.filter((t) => t.done && !t.error).slice(-2).map((t) => ({ q: t.q, a: t.a }));
    setTurns((ts) => [...ts, { q, a: "", done: false }]);
    const update = (patch: Partial<Turn>) => setTurns((ts) => ts.map((t, i) => (i === ts.length - 1 ? { ...t, ...patch } : t)));
    abort.current = new AbortController();
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history }),
        signal: abort.current.signal,
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "Something went wrong. Please try again." }));
        update({ a: err.error, error: true, done: true });
        setDraft((d) => d || q); // keep the question, so nothing typed is lost
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        update({ a: text });
      }
      update({ a: text, done: true });
    } catch {
      update({ a: "The connection dropped. Please try again.", error: true, done: true });
      setDraft((d) => d || q);
    } finally {
      setBusy(false);
    }
  }

  // /ask?q=… (from the home page box and the case studies) asks straight away, once.
  useEffect(() => {
    const q = params.get("q");
    if (q && !asked.current) {
      asked.current = true;
      void ask(q.slice(0, 500));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => () => abort.current?.abort(), []);

  return (
    <div className="mt-10">
      {turns.length === 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Example questions">
          {SUGGESTIONS.map((s) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => void ask(s)}
                className="min-h-11 rounded-full border border-line px-4 py-2 text-left text-sm text-muted transition-colors hover:border-feather hover:text-starlight"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}

      <ol className="space-y-8" aria-live="polite" aria-busy={busy}>
        {turns.map((t, i) => (
          <li key={i} className="border-t border-line pt-6">
            <p className="font-serif text-xl font-semibold tracking-tight text-starlight" dir="auto">
              {t.q}
            </p>
            <div className={`mt-3 ${t.error ? "text-alert-soft" : ""}`}>
              {t.a ? <Markdown>{t.a}</Markdown> : <p className="text-muted">Reading the site…</p>}
            </div>
            {t.error && i === turns.length - 1 && !busy && (
              <button
                type="button"
                onClick={() => {
                  setTurns((ts) => ts.slice(0, -1));
                  setDraft("");
                  void ask(t.q);
                }}
                className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium text-starlight transition-colors hover:border-feather hover:text-feather-soft"
              >
                Try again
              </button>
            )}
          </li>
        ))}
      </ol>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(draft);
        }}
        className="mt-10 flex flex-wrap gap-3"
      >
        <label className="min-w-0 flex-1 basis-64">
          <span className="sr-only">Your question</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
            dir="auto"
            placeholder={turns.length ? "Ask a follow-up" : "Ask about a project, a skill, or teaching"}
            className="w-full rounded-full border border-line bg-night-deep px-5 py-3 text-base text-starlight outline-none placeholder:text-dim focus:border-feather"
          />
        </label>
        <button
          disabled={busy || draft.trim().length < 3}
          className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-starlight transition-colors hover:bg-feather disabled:opacity-50"
        >
          {busy ? "Answering…" : "Ask"}
        </button>
      </form>
    </div>
  );
}
