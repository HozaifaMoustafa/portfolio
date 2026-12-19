import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Notes by Hozaifa Moustafa on data and teaching.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Notes", title: "What I learn while building and teaching." });
}
