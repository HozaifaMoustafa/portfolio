import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "CV checker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "What should you fix in your CV first?", subtitle: "Open your PDF or Word CV. It stays on your device." });
}
