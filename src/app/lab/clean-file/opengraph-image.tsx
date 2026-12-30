import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Clean my file: messy file in, clean file out";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "Messy file in, clean file out.", subtitle: "Free, for Excel and CSV. You see every change, and the file stays on your device." });
}
