"use client";

import { useActionState, useState } from "react";
import Markdown from "@/components/notes/Markdown";
import { saveNow, type NowState } from "@/app/admin/now/actions";

/* Editor for /now: Markdown on the left (or Write/Preview on phones), preview on the right. */

type Props = { body: string; live: boolean; liveAt?: string; fromDraft: boolean };

export default function NowEditor({ body: initialBody, live: initialLive, liveAt, fromDraft }: Props) {
  const [body, setBody] = useState(initialBody);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [state, action, pending] = useActionState<NowState, FormData>(saveNow, { status: "idle", live: initialLive });
  const live = state.live ?? initialLive;

  return (
    <form action={action} className="mt-8">
      <p className="max-w-[65ch] text-sm leading-relaxed text-muted">
        {live ? (
          <>
            Live at{" "}
            <a href="/now" className="text-feather-soft hover:underline">
              /now
            </a>
            {liveAt && !state.at ? `, published ${new Date(liveAt).toLocaleDateString("en-GB")}` : ""}. Saving a draft doesn&apos;t
            change the live page; Publish does.
          </>
        ) : fromDraft ? (
          <>Not published yet. This is the draft from <code className="font-mono text-feather-soft">src/content/now.ts</code>, built only from facts already on the site. Edit it, then Publish.</>
        ) : (
          <>Not published. Publish puts this on /now and adds it to the sitemap and footer.</>
        )}
      </p>

      <div className="mt-6 flex gap-2 md:hidden" role="tablist" aria-label="Editor view">
        {(["write", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${tab === t ? "bg-night-raised text-starlight" : "text-muted"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <label className={`${tab === "write" ? "block" : "hidden"} md:block`}>
          <span className="sr-only">Now page text (Markdown)</span>
          <textarea
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            dir="auto"
            rows={24}
            className="w-full resize-y rounded-xl border border-line bg-night-deep p-4 font-mono text-sm leading-relaxed text-starlight outline-none focus:border-feather"
          />
        </label>
        <div
          className={`${tab === "preview" ? "block" : "hidden"} min-h-40 rounded-xl border border-line p-5 md:block`}
          aria-label="Preview"
        >
          <Markdown>{body}</Markdown>
        </div>
      </div>

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-3 border-t border-line bg-night/95 py-4 backdrop-blur">
        <button
          name="intent"
          value="save"
          disabled={pending}
          className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:border-feather disabled:opacity-60"
        >
          Save draft
        </button>
        <button
          name="intent"
          value="publish"
          disabled={pending}
          className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather disabled:opacity-60"
        >
          {live ? "Update live" : "Publish"}
        </button>
        {live && (
          <button
            name="intent"
            value="unpublish"
            disabled={pending}
            className="text-sm text-dim underline-offset-4 hover:text-starlight hover:underline disabled:opacity-60"
          >
            Unpublish
          </button>
        )}
        <p aria-live="polite" className="text-sm text-dim">
          {pending ? "Saving…" : state.status === "ok" ? state.message : ""}
        </p>
      </div>
      {state.status === "error" && (
        <p role="alert" className="mt-2 rounded-xl border border-[#f3a8a8]/40 bg-[#f3a8a8]/10 px-4 py-3 text-sm text-[#f3c4c4]">
          {state.message}
        </p>
      )}
    </form>
  );
}
