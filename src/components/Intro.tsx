"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const LINE = "I take data from a raw source all the way to production, and I teach others to do the same.";

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-word]",
        { opacity: 0.4 }, // 0.4 keeps unread words at 3.5:1 contrast (readable large text)
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 60%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="intro" ref={root} className="bg-night px-[max(5vw,16px)] py-[clamp(96px,16vw,200px)]">
      <p className="mx-auto max-w-5xl font-serif text-[clamp(30px,4.6vw,60px)] font-medium leading-[1.12] tracking-tight">
        {LINE.split(" ").map((w, i) => (
          <span key={i} data-word className="inline-block whitespace-pre">
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
