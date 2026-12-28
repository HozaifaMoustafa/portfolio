/*
 * Facts on the about page: experience, ventures, education, and the intro text.
 * The "Ask my work" AI reads this file too, so keep it the single source for these facts.
 */

import type { LogoFile } from "@/components/ThemeLogo";

export const ABOUT_INTRO = [
  "I'm Hozaifa, a full-stack data scientist. Full-stack means I don't stop at a notebook: I collect the data, build the pipeline, model it, and ship something people use. Right now that's AI-agent products at Arcay.",
  "I also teach. More than 400 graduates have learned data analysis with me, and I teach the same process I use at work, in Arabic and English.",
];

/** How Hozaifa's data analysis course is built: the same course across their classes, not one school. Shown in the home page's Teaching section. */
export const COURSE_DESIGN =
  "Four tools, and each one ends in a capstone. Every team picks a business domain and keeps it for the whole course. Each domain is a fictional company with a client question, a messy dataset we built so every technique has real work to do, and an exact answer key. Designed with a co-instructor.";


export type Role = { where: string; role: string; when: string; note?: string; href?: string;
  /** Official logos sent by Hozaifa, straight on the page. `dark` comes from scripts/make-seamless-logos.py. */
  logos?: LogoFile[];
  /** Sent by Hozaifa for this role. */
  photo?: { src: string; alt: string; caption: string; width: number; height: number };
};

export const EXPERIENCE: Role[] = [
  {
    where: "Arcay",
    logos: [{ src: "/logos/arcay-ink.webp", dark: "/logos/dark/arcay.webp", width: 100, height: 100 }],
    role: "Operation & automation engineer",
    when: "Jun 2026 – now",
    note: "Built the AI-agent booking system and ran operations for Arcay Studio, an AI agent for architectural engineering. Remote, KSA.",
  },
  {
    where: "EraaSoft",
    role: "Data analysis instructor",
    when: "Sep 2026 – now",
    note: "Excel, Power BI, SQL and Python, taught in Arabic and English.",
    logos: [{ src: "/logos/eraasoft.webp", dark: "/logos/dark/eraasoft.webp", width: 259, height: 189 }],
  },
  {
    where: "Arabian Academy",
    logos: [{ src: "/logos/arabian-academy.webp", dark: "/logos/dark/arabian-academy.webp", width: 621, height: 219 }],
    role: "Data analysis instructor",
    when: "Sep 2025 – Oct 2026",
    note: "400+ graduates, up to building automated daily, weekly and monthly data pipelines.",
  },
  {
    where: "Zewail City Computing Society",
    logos: [{ src: "/logos/zccs.webp", dark: "/logos/dark/zccs.webp", width: 425, height: 330 }],
    role: "Applied machine learning researcher, part-time",
    when: "Dec 2024 – Jul 2025",
  },
  {
    where: "STC TV",
    logos: [{ src: "/work/stc-logo.svg", dark: "/work/stc-logo-white.svg", width: 1000, height: 500 }],
    role: "Data analytics, virtual work experience through Misk Skills",
    when: "Aug 2024",
    note: "Viewing behaviour, watch-time forecasting and a hybrid recommender.",
    href: "/work/stc-tv",
  },
  {
    where: "Pharos University",
    logos: [{ src: "/logos/pharos-university.webp", dark: "/logos/dark/pharos-university.webp", width: 480, height: 480 }],
    role: "Volunteer programming instructor",
    when: "Summers 2023 – 2025",
    note: "Programming fundamentals, data structures and OOP, across three cohorts.",
  },
];

export const ALSO: Role[] = [
  {
    where: "Arcay and Paradox Academy",
    logos: [{ src: "/logos/arcay-ink.webp", dark: "/logos/dark/arcay.webp", width: 100, height: 100 }, { src: "/logos/paradox-academy.webp", dark: "/logos/dark/paradox-academy.webp", width: 480, height: 400 }],
    role: "Co-founder",
    when: "Now",
    note: "I put my time and network into early-stage startups and help them grow.",
  },
  {
    where: "IEEE PUA Student Branch",
    logos: [{ src: "/logos/ieee-pharos.webp", dark: "/logos/dark/ieee-pharos.webp", width: 243, height: 243 }],
    role: "Chairman",
    when: "May 2024 – Dec 2025",
    note: "Grew the branch from 0 to 170+ members with 50+ core members, and ran 5 large events with 300+ attendees.",
    photo: {
      src: "/about/ieee-orientation-day.webp",
      alt: "Hozaifa on stage with a microphone, in front of a red curtain.",
      caption: "Orientation day: telling new students about IEEE, at the end of my year as chairman.",
      width: 800,
      height: 600,
    },
  },
  {
    where: "Pharos Foresight Magazine",
    role: "Founder",
    when: "Jan 2024 – Jul 2025",
    note: "A student magazine on AI, data science, computer science and cyber security, made with a team of writers, designers and reviewers. I presented its first issue, Recap, on stage at orientation day.",
    photo: {
      src: "/about/pharos-foresight-launch.webp",
      alt: "Hozaifa on the university stage with a microphone, in front of a red curtain.",
      caption: "Orientation day, a year earlier: presenting the first issue to new students.",
      width: 364,
      height: 273,
    },
  },
  {
    where: "Google Developer Student Clubs, Pharos University",
    logos: [{ src: "/logos/gdsc.webp", dark: "/logos/dark/gdsc.webp", width: 480, height: 232 }],
    role: "Core team member",
    when: "2023 – 2024",
  },
  {
    where: "Digital Egypt Pioneers Initiative (DEPI)",
    logos: [{ src: "/logos/depi.webp", dark: "/logos/dark/depi.webp", width: 255, height: 235 }],
    role: "Data analytics specialist, Google track",
    when: "Apr – Oct 2024",
  },
  {
    where: "Pharos University",
    logos: [{ src: "/logos/pharos-university.webp", dark: "/logos/dark/pharos-university.webp", width: 480, height: 480 }],
    role: "B.Sc. Computer Science & AI, data science major",
    when: "2022 – 2026",
  },
];

