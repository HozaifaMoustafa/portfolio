"use client";

import { useState } from "react";
import ContactForm from "@/components/ContactForm";
import { DOMAINS, STARTERS, type Domain } from "@/content/showcase";

/* The way in for a student with no project yet: pick a domain, tell Hozaifa the idea. Arrives at /admin/messages. */
export default function JoinProject() {
  const [domain, setDomain] = useState<Domain | null>(null);
  return (
    <section id="join" aria-labelledby="join-title" className="mt-20 scroll-mt-28 border-t border-line pt-12">
      <h2 id="join-title" className="font-serif text-[clamp(26px,3vw,36px)] font-semibold leading-tight tracking-tight">
        Build a project with me
      </h2>
      <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
        Pick the domain you want to work in. Each comes with a question to start from, and you can bring your own.
      </p>
      <div role="group" aria-label="Domain" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DOMAINS.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={domain === d}
            onClick={() => setDomain(d)}
            className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-colors ${
              domain === d ? "border-feather bg-feather/15" : "border-line hover:border-feather"
            }`}
          >
            <span className="block font-serif text-xl font-semibold tracking-tight text-starlight">{d}</span>
            <span className="mt-2 block text-sm leading-relaxed text-muted">{STARTERS[d]}</span>
          </button>
        ))}
      </div>
      {domain && (
        <div className="mt-8 rounded-3xl border border-line bg-night-raised/40 p-6 md:p-10">
          <p className="mb-6 max-w-[60ch] text-base leading-relaxed text-muted">
            Tell me about your {domain} project: the question you want to answer, the tool you know best, and any data you
            have in mind. Arabic is fine.
          </p>
          <ContactForm context={`Student project\nDomain: ${domain}`} placeholder={`For example: ${STARTERS[domain]}`} />
        </div>
      )}
    </section>
  );
}
