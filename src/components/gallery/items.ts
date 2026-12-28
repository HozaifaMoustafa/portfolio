import { PROJECTS, projectHome, projectLink } from "@/content/projects";
import type { SceneKind } from "./scenes";

/* The projects in the gallery, in order: the question, one number, and the project's own colours. */

const PICKS: { slug: string; name: string; scene: SceneKind; question: string; value: string; label: string; look: string; button: string }[] = [
  { slug: "nyc-taxi-weather", name: "NYC taxi × weather", scene: "taxi", question: "Does rain change how New York takes taxis?", value: "43.6M", label: "taxi rides, a full year", look: "bg-[#f7b500] text-[#161204]", button: "bg-[#161204] text-[#fffbe9]" },
  { slug: "samsung-reviews", name: "Samsung reviews on Amazon", scene: "samsung", question: "What makes Samsung phone buyers unhappy?", value: "17%", label: "of buyers gave 1 or 2 stars", look: "bg-[#034ea2] text-[#ffffff]", button: "bg-[#ff9900] text-[#0f1111]" },
  { slug: "stc-tv", name: "STC TV viewing", scene: "stc", question: "What did STC TV viewers watch?", value: "7 of 8", label: "top titles were animation by April 2018", look: "bg-[#4f008c] text-[#ffffff]", button: "bg-[#ffffff] text-[#4f008c]" },
  { slug: "live-wiki-edits", name: "Live Wikipedia edits", scene: "wiki", question: "Wikipedia: who is editing it right now?", value: "0", label: "of 1,860 edits lost in a crash test", look: "bg-[#f8f9fa] text-[#202122]", button: "bg-[#3366cc] text-[#ffffff]" },
  { slug: "upheal-rag", name: "UpHeal", scene: "upheal", question: "Can 16 answers become a 90‑day care plan?", value: "26,538", label: "clinical passages behind the plan", look: "bg-[#1a1e3d] text-[#f4efe2]", button: "bg-[#f4efe2] text-[#13162e]" },
];

export const GALLERY = PICKS.map((x) => {
  const p = PROJECTS.find((q) => q.slug === x.slug);
  if (!p) throw new Error(`The gallery names a project that doesn't exist: ${x.slug}`);
  return { ...x, title: p.title, href: projectHome(p), open: p.live ? "Open the dashboard" : "Read the case study", code: projectLink(p) };
});
export type GalleryItem = (typeof GALLERY)[number];
