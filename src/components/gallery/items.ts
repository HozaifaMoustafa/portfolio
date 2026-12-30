import { PROJECTS, projectHome, projectLink } from "@/content/projects";
import type { LogoFile } from "@/components/ThemeLogo";
import type { SceneKind } from "./scenes";

/* The projects in the gallery, in the order of the data path (FIELDS): the question, one number, and the project's own colours. */

const PICKS: { slug: string; scene: SceneKind; question: string; value: string; label: string; look: string; button: string; /** What the logo says, when it carries the name. */ logo?: string; /** Small words next to the logo. They never repeat a name the logo or the question already says. */ name: string; mark?: LogoFile }[] = [
  { slug: "nyc-taxi-weather", name: "NYC taxi × weather", scene: "taxi", question: "Does rain change how New York takes taxis?", value: "43.6M", label: "taxi rides, a full year", look: "bg-[#f7b500] text-[#161204]", button: "bg-[#161204] text-[#fffbe9]", mark: { src: "/marks/nyc-taxi-drop.svg", width: 46, height: 62 } },
  { slug: "live-wiki-edits", name: "Live edits", scene: "wiki", question: "Wikipedia: who edits it now?", value: "0", label: "of 1,860 edits lost in a crash test", look: "bg-[#f8f9fa] text-[#202122]", button: "bg-[#3366cc] text-[#ffffff]" },
  { slug: "stc-tv", name: "TV programs", scene: "stc", question: "What did viewers watch?", value: "7 of 8", label: "top titles were animation by April 2018", look: "bg-[#4f008c] text-[#ffffff]", button: "bg-[#ffffff] text-[#4f008c]", logo: "stc", mark: { src: "/work/stc-logo-white.svg", width: 1000, height: 500 } },
  { slug: "samsung-reviews", name: "Amazon reviews", scene: "samsung", question: "What makes phone buyers unhappy?", value: "17%", label: "of buyers gave 1 or 2 stars", look: "bg-[#034ea2] text-[#ffffff]", button: "bg-[#ff9900] text-[#0f1111]", logo: "Samsung", mark: { src: "/logos/dark/samsung-letters.webp", width: 523, height: 80 } },
  { slug: "eden-iss", name: "Greenhouse sensors", scene: "eden", question: "Can a fault detector work where it has never been?", value: "12,000 km", label: "from Antarctica to the nearest greenhouse it learned in", look: "bg-[#123524] text-[#f4faf1]", button: "bg-[#ff9d5c] text-[#123524]", mark: { src: "/marks/eden-iss.svg", width: 96, height: 96 } },
  { slug: "upheal-rag", name: "UpHeal", scene: "upheal", question: "Can 16 answers become a 90‑day care plan?", value: "26,538", label: "clinical passages behind the plan", look: "bg-[#d3ebe9] text-[#224252]", button: "bg-[#1a7478] text-[#ffffff]", mark: { src: "/work/upheal-mark.svg", width: 980, height: 1010 } },
];

export const GALLERY = PICKS.map((x) => {
  const p = PROJECTS.find((q) => q.slug === x.slug);
  if (!p) throw new Error(`The gallery names a project that doesn't exist: ${x.slug}`);
  return { ...x, title: p.title, fields: p.fields ?? [], href: projectHome(p), live: !!p.live, open: p.live ? "Open the dashboard" : "Read the case study", code: projectLink(p) };
});
export type GalleryItem = (typeof GALLERY)[number];
