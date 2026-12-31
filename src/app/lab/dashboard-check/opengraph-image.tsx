import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Dashboard checker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "What should you fix before you hand in your dashboard?", subtitle: "Open your Power BI file or answer 15 questions." });
}
