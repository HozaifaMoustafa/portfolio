"use client";

import { useState } from "react";
import { MAX_CHARS, SAMPLE_BULLETS, SAMPLE_POSTING, checkBullet, coverage, splitBullets } from "@/lib/lab/resume";

/* The resume bullet checker on /lab/resume-check. Checks as you type; nothing is sent or saved. Rules: src/lib/lab/resume.ts. */

const area =
  "mt-3 w-full resize-y rounded-xl border border-line bg-night-deep px-4 py-3 text-base leading-relaxed text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather";

export default function ResumeChecker() {
  const [text, setText] = useState("");
  const [posting, setPosting] = useState("");
  const bullets = splitBullets(text).map(checkBullet);
  const ready = bullets.filter((b) => !b.flags.length).length;
  const cover = posting.trim() ? coverage(text, posting) : null;
  const named = cover ? cover.have.length + cover.respell.length + cover.missing.length : 0;

  return (
    <div className="mt-12">
      <div className="grid gap-8 md:grid-cols-2">
        <label className="block font-serif text-xl font-semibold tracking-tight">
          Your bullets, one per line
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            maxLength={12000}
            placeholder={"Automated weekly reports with Python, saving 6 hours per week"}
            className={`${area} font-sans font-normal tracking-normal`}
          />
        </label>
        <label className="block font-serif text-xl font-semibold tracking-tight">
          The job posting, if you have one
          <textarea
            value={posting}
            onChange={(e) => setPosting(e.target.value)}
            rows={9}
            maxLength={20000}
            placeholder="Paste the whole posting to compare its keywords with your bullets and skills."
            className={`${area} font-sans font-normal tracking-normal`}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <p className="text-muted">Runs in your browser. Your text is never sent or saved. A line that starts with “Skills:” counts for the posting only.</p>
        {text || posting ? (
          <button type="button" onClick={() => (setText(""), setPosting(""))} className="min-h-11 font-medium text-feather-soft hover:underline">
            Clear both
          </button>
        ) : (
          <button type="button" onClick={() => (setText(SAMPLE_BULLETS), setPosting(SAMPLE_POSTING))} className="min-h-11 font-medium text-feather-soft hover:underline">
            Try an example
          </button>
        )}
      </div>

      {bullets.length > 0 && (
        <section aria-labelledby="bullets-title" className="mt-14">
          <h2 id="bullets-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight" aria-live="polite">
            {ready === bullets.length ? (bullets.length === 1 ? "That one is ready" : `All ${bullets.length} are ready`) : `${ready} of ${bullets.length} ready`}
          </h2>
          <p className="mt-2 max-w-[62ch] text-base text-muted">
            Ready means it starts with an action, has a number, and fits in about two lines ({MAX_CHARS} characters). It can&apos;t tell
            whether the number is a good one. You can.
          </p>
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {bullets.map((b, i) => (
              <li key={i} className="grid gap-x-10 gap-y-3 py-6 md:grid-cols-[1fr_1.1fr]">
                <p className="break-words text-base leading-relaxed text-starlight" dir="auto">
                  {b.text}
                </p>
                {b.flags.length ? (
                  <ul className="grid gap-3">
                    {b.flags.map((f) => (
                      <li key={f.rule} className="text-base leading-relaxed text-muted">
                        <span className="font-medium text-dune">
                          {f.title}
                          {f.found && <> (“{f.found}”)</>}.
                        </span>{" "}
                        {f.fix}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-base text-feather-soft">Ready.</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {cover && (
        <section aria-labelledby="cover-title" className="mt-14">
          <h2 id="cover-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold tracking-tight">
            {named ? `You show ${cover.have.length} of the ${named} skills it names` : "No skills I know in that posting"}
          </h2>
          {named === 0 ? (
            <p className="mt-2 max-w-[62ch] text-base text-muted">
              The checker knows about 120 tools and skills, mostly for data and software work. Read this posting by hand.
            </p>
          ) : (
            <dl className="mt-6 grid gap-6">
              <Row name="Already there" items={cover.have} />
              <Row
                name="Use the posting’s spelling"
                note="Some screening software only matches the exact word."
                items={cover.respell.map((r) => `${r.yours} → ${r.theirs}`)}
              />
              <Row name="Not in your text" note="Add a skill only if you really have it. If you don’t, that is your gap to close." items={cover.missing} />
            </dl>
          )}
        </section>
      )}
    </div>
  );
}

function Row({ name, note, items }: { name: string; note?: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="grid gap-x-10 gap-y-2 border-t border-line pt-5 md:grid-cols-[1fr_2fr]">
      <dt>
        <span className="font-medium">{name}</span>
        {note && <span className="mt-1 block text-sm leading-relaxed text-muted">{note}</span>}
      </dt>
      <dd>
        <ul className="flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-starlight">
              {i}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}
