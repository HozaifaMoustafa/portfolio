import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "CSV data-quality checker: is this CSV ready for analysis?";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "Is this CSV ready for analysis?", subtitle: "A score and what to fix first, for Excel, Power Query and pandas. Runs in your browser." });
}
