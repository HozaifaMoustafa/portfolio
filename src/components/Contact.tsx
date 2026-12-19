"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { EMAIL } from "@/components/Nav";
import { SITE } from "@/lib/site";
import ContactForm from "@/components/ContactForm";
import ContribStars from "@/components/ContribStars";
import type { Contributions } from "@/lib/github";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const GITHUB = "https://github.com/HozaifaMoustafa";

/*
 * Contact: the email front and centre, with a copy button, plus GitHub.
 * The form shows only when the database is set up (formEnabled); the email link always stays.
 */

export default function Contact({
  showNow = false,
  formEnabled = false,
  contributions = null,
}: {
  showNow?: boolean;
  formEnabled?: boolean;
  contributions?: Contributions | null;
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
      className="bg-[linear-gradient(to_bottom,var(--night),var(--night-deep))] px-[max(5vw,16px)] pt-[clamp(96px,12vw,160px)] pb-10"
    >
      <div className="mx-auto max-w-6xl">
        <p data-rise className="text-sm font-medium text-dim">
          Contact
        </p>
        <h2
          data-rise
          id="contact-title"
          className="mt-3 max-w-3xl font-serif text-[clamp(38px,5.4vw,72px)] font-semibold leading-[1.05] tracking-tight"
        >
          Have data that should be doing more? Let&apos;s talk.
        </h2>

        <div data-rise className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${EMAIL}`}
            className="rounded-full bg-feather-deep px-6 py-3.5 text-base font-medium text-starlight transition-colors hover:bg-feather"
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

        <footer className="mt-[clamp(96px,12vw,160px)] flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm text-dim">
          <p>Hozaifa Moustafa · Alexandria, Egypt</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/about#resume" className="transition-colors hover:text-feather-soft">
              Resume
            </Link>
            {showNow && (
              <Link href="/now" className="transition-colors hover:text-feather-soft">
                Now
              </Link>
            )}
            <Link href="/notes" className="transition-colors hover:text-feather-soft">
              Notes
            </Link>
            <Link href="/lab" className="transition-colors hover:text-feather-soft">
              Lab
            </Link>
            <Link href="/showcase" className="transition-colors hover:text-feather-soft">
              Student showcase
            </Link>
            <a href={SITE.linkedin} className="transition-colors hover:text-feather-soft" target="_blank" rel="noreferrer">
              LinkedIn <span aria-hidden>↗</span>
            </a>
            <a href={GITHUB} className="transition-colors hover:text-feather-soft" target="_blank" rel="noreferrer">
              GitHub <span aria-hidden>↗</span>
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
