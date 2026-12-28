"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Mark from "@/components/Mark";
import ContactForm from "@/components/ContactForm";
import { DOMAINS, NEEDS, matchDomain, suggest, type NeedId } from "@/content/services";
import { SITE } from "@/lib/site";

/*
 * /start: two questions, then the closest projects and a message that already says what the visitor picked.
 * The matching runs here in the browser (src/content/services.ts). Nothing is sent until the form is.
 */

const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-4 text-sm transition-colors ${
    on ? "border-feather bg-feather-deep/20 text-starlight" : "border-line text-muted hover:border-feather hover:text-starlight"
  }`;

export default function StartProject({ formEnabled }: { formEnabled: boolean }) {
  const first = useSearchParams().get("domain")?.slice(0, 120) ?? "";
  const [text, setText] = useState(() => DOMAINS.find((d) => d.id === first)?.label ?? first);
  const [needs, setNeeds] = useState<NeedId[]>([]);
  const [idea, setIdea] = useState("");

  const field = text.trim();
  const domain = matchDomain(field);
  const picks = suggest(domain, needs);
  const toggle = (id: NeedId) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]));
  const pickField = (label: string) => {
    setText(label);
    setIdea("");
  };

  const summary = [
    field && `Field: ${field}`,
    needs.length && `It should: ${NEEDS.filter((n) => needs.includes(n.id)).map((n) => n.label.toLowerCase()).join(", ")}`,
    idea && `Idea: ${idea}`,
  ].filter(Boolean) as string[];
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent(`A project${field ? `: ${field}` : ""}`)}&body=${encodeURIComponent(`${summary.join("\n")}\n\n`)}`;

  return (
    <div className="mt-14 grid gap-16">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="q-field">
          <h2 id="q-field" className="font-serif text-2xl font-semibold tracking-tight">
            What field are you in?
          </h2>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setIdea("");
            }}
            maxLength={120}
            dir="auto"
            aria-labelledby="q-field"
            placeholder="Say it your way: a pharmacy in Alexandria"
            className="mt-5 w-full rounded-xl border border-line bg-night-deep px-4 py-3 text-base text-starlight outline-none transition-colors placeholder:text-dim focus:border-feather"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {DOMAINS.map((d) => (
              <button key={d.id} type="button" aria-pressed={domain?.id === d.id} onClick={() => pickField(d.label)} className={chip(domain?.id === d.id)}>
                {d.label}
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="q-need">
          <h2 id="q-need" className="font-serif text-2xl font-semibold tracking-tight">
            What should it do?
          </h2>
          <p className="mt-2 text-base text-muted">Pick as many as you like, or none if you&apos;re not sure yet.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <button key={n.id} type="button" aria-pressed={needs.includes(n.id)} onClick={() => toggle(n.id)} className={chip(needs.includes(n.id))}>
                {n.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="close-title" className="border-t border-line pt-12">
        <h2 id="close-title" className="font-serif text-[clamp(28px,3.2vw,40px)] font-semibold tracking-tight">
          {picks.length ? "What I’ve built that is closest" : "Your closest projects will show here"}
        </h2>
        <p aria-live="polite" className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">
          {picks.length === 0
            ? field
              ? "I haven’t worked in that field yet. Pick what it should do, and I’ll show you the closest work by what it does."
              : "Answer one of the questions above."
            : !field
              ? "Matched by what it should do."
              : !domain
                ? "I haven’t worked in that field yet. These are close by what they do."
                : domain.direct
                  ? `Matched to ${domain.label.toLowerCase()}${needs.length ? " and what it should do" : ""}.`
                  : `I haven’t built for ${domain.label.toLowerCase()} yet. These solve the same kind of question elsewhere.`}
        </p>
        {picks.length > 0 && (
          <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {picks.map((p) => (
              <li key={p.id}>
                <Link
                  href={p.href}
                  target="_blank"
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-night-raised transition-colors hover:border-feather"
                >
                  <span className="cover-stage relative grid aspect-[16/10] place-items-center border-b border-line">
                    {p.image ? (
                      <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 370px, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                    ) : p.logo ? (
                      <Image src={p.logo} alt="" width={100} height={100} unoptimized className="size-36" />
                    ) : (
                      <Mark size={88} />
                    )}
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <span className="font-serif text-xl font-semibold leading-snug tracking-tight">{p.title}</span>
                    <span className="mt-2 text-base leading-relaxed text-muted">{p.why}</span>
                    <span className="mt-auto pt-5 text-sm font-medium text-feather-soft group-hover:underline">
                      See it<span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {domain && (
          <div className="mt-10">
            <h3 className="text-base font-medium">Ideas to start from</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {domain.ideas.map((i) => (
                <button key={i} type="button" aria-pressed={idea === i} onClick={() => setIdea(idea === i ? "" : i)} className={`${chip(idea === i)} py-2 text-left`}>
                  {i}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="send-title" className="max-w-3xl border-t border-line pt-12">
        <h2 id="send-title" className="font-serif text-[clamp(28px,3.2vw,40px)] font-semibold tracking-tight">
          Tell me about it
        </h2>
        {summary.length > 0 && (
          <div className="mt-5 rounded-2xl border border-line bg-night-raised/40 p-5">
            <p className="text-sm text-dim">Your answers go with the message</p>
            <ul className="mt-2 grid gap-1 text-base text-starlight" dir="auto">
              {summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {formEnabled && (
          <div className="mt-8">
            <ContactForm context={summary.join("\n")} placeholder="What do you have now, and what would make this worth it for you?" />
          </div>
        )}
        <p className="mt-8 text-base text-muted">
          {formEnabled ? "Prefer email? " : "Send it by email: "}
          <a href={mail} className="text-feather-soft underline underline-offset-[3px]">
            {SITE.email}
          </a>
        </p>
      </section>
    </div>
  );
}
