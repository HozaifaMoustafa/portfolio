"use client";

import { useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EMAIL } from "@/components/Nav";
import ContactForm from "@/components/ContactForm";
import ContribStars from "@/components/ContribStars";
import type { Contributions } from "@/lib/github";

gsap.registerPlugin(useGSAP, ScrollTrigger);


/*
 * Contact: the email front and centre, with a copy button, plus GitHub.
 * The form shows only when the database is set up (formEnabled); the email link always stays.
 */

export default function Contact({
  formEnabled = false,
  contributions = null,
  children,
}: {
  formEnabled?: boolean;
  contributions?: Contributions | null;
  /** Extra blocks after the contributions, rendered on the server (the GitHub ranks). */
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rise]", {
          opacity: 0,
          y: 28,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the mailto link still works.
    }
  };

  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-title"
      className="bg-night px-[max(5vw,16px)] pt-[clamp(96px,12vw,160px)] pb-[clamp(48px,6vw,80px)]"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          data-rise
          id="contact-title"
          className="max-w-3xl font-serif text-[clamp(38px,5.4vw,72px)] font-semibold leading-[1.05] tracking-tight"
        >
          Have data that should be doing more? Let&apos;s talk.
        </h2>

        <div data-rise className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${EMAIL}`}
            className="rounded-full bg-feather-deep px-6 py-3.5 text-base font-medium text-on-accent transition-colors hover:bg-feather"
          >
            {EMAIL}
          </a>
          <button
            type="button"
            onClick={copy}
            className="rounded-full border border-line px-5 py-3.5 text-sm font-medium text-muted transition-colors hover:border-feather hover:text-feather-soft"
          >
            <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
          </button>
        </div>

        {formEnabled && (
          <div data-rise className="mt-14 max-w-3xl border-t border-line pt-10">
            <h3 className="font-serif text-2xl font-semibold tracking-tight">Or write here</h3>
            <p className="mt-2 text-base text-muted">It reaches the same inbox.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        )}

        {contributions && <ContribStars data={contributions} />}
        {children}
      </div>
    </section>
  );
}
