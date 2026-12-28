"use client";

import { useEffect, useMemo, useState } from "react";
import { readReview, type ReviewModel } from "@/lib/review-model";

/* Type a review, see how the model reads it. Runs on this page; nothing is sent anywhere. */

const EXAMPLES = [
  "Arrived fast and works perfectly. The camera is amazing and I love the size.",
  "Stopped charging after two months and the seller refused a refund.",
  "Great, another phone that dies by lunch.",
];

export default function TryModel({ src }: { src: string }) {
  const [text, setText] = useState(EXAMPLES[1]);
  const [model, setModel] = useState<ReviewModel | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(src)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((m: ReviewModel) => live && setModel(m))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [src]);

  const r = useMemo(() => (model ? readReview(text, model) : null), [model, text]);
  const top = r?.pushes.slice(0, 8) ?? [];
  const max = Math.max(0.01, ...top.map((p) => Math.abs(p.push)));
  const verdict = !r ? null : !r.pushes.length ? "No words it knows yet" : Math.abs(r.score) < 0.25 ? "It can't tell" : r.score > 0 ? "Reads like an unhappy buyer" : "Reads like a happy buyer";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <label htmlFor="try" className="text-sm text-muted">
          Write a review, in English
        </label>
        <textarea
          id="try"
          rows={4}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-2 block w-full resize-y rounded-lg border border-line bg-night-raised px-3 py-2.5 text-base leading-relaxed text-starlight placeholder:text-dim"
        />
        <p className="mt-5 text-sm text-muted">Or try one of these</p>
        <ul className="mt-1">
          {EXAMPLES.map((e) => (
            <li key={e} className="border-b border-line">
              <button type="button" aria-pressed={text === e} onClick={() => setText(e)} className="flex min-h-11 w-full cursor-pointer items-start gap-3 py-3 text-left text-sm leading-snug text-muted hover:text-starlight aria-pressed:text-starlight">
                <span aria-hidden className={`mt-1 size-2.5 shrink-0 rounded-full border ${text === e ? "border-feather bg-feather" : "border-dust"}`} />
                {e}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        {failed ? (
          <p className="text-sm text-muted">The model didn&apos;t load. Refresh the page to try again.</p>
        ) : (
          <>
            <p aria-live="polite" className="min-h-9 text-balance font-sans text-2xl font-semibold tracking-tight">
              {verdict ?? "Loading the model…"}
            </p>
            {top.length > 0 && (
              <>
                <p className="mt-2 text-sm text-muted">The words that decided it, and which way each one pushed.</p>
                <ul className="mt-4 grid gap-2">
                  {top.map((p) => (
                    <li key={p.word} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-4 text-sm sm:grid-cols-[minmax(0,11rem)_1fr]">
                      <span className="truncate">{p.word}</span>
                      <span className="grid grid-cols-2">
                        <span className="flex justify-end border-r border-dust">
                          {p.push < 0 && <span aria-hidden className="h-3 rounded-l-[4px] bg-feather" style={{ width: `${(-p.push / max) * 100}%` }} />}
                        </span>
                        <span className="flex">{p.push > 0 && <span aria-hidden className="h-3 rounded-r-[4px] bg-(--bad)" style={{ width: `${(p.push / max) * 100}%` }} />}</span>
                      </span>
                      <span className="sr-only">{p.push > 0 ? "towards unhappy" : "towards happy"}</span>
                    </li>
                  ))}
                </ul>
                <p aria-hidden className="mt-3 grid grid-cols-[minmax(0,9rem)_1fr] gap-4 text-xs text-muted sm:grid-cols-[minmax(0,11rem)_1fr]">
                  <span />
                  <span className="flex justify-between">
                    <span>← happy</span>
                    <span>unhappy →</span>
                  </span>
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
