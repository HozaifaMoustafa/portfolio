import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "What Hozaifa Moustafa is doing now.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Now", title: "What I'm doing now.", subtitle: "Work, teaching and what I'm building at the moment." });
}
