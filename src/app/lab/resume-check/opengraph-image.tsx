import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Resume bullet checker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "Does each bullet earn its line?", subtitle: "Paste your bullets and a job posting. Runs in your browser." });
}
