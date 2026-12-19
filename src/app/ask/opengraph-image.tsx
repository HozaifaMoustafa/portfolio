import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Ask my work: questions about Hozaifa Moustafa's projects, answered from the site.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Ask my work", title: "Ask about a project, a skill, or my teaching.", subtitle: "An AI model answers from this site's pages and links to them." });
}
