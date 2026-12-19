import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Work by Hozaifa Moustafa: case studies and side projects.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Work", title: "Everything, sorted by what it shows.", subtitle: "Case studies and side projects, from raw data to something people use." });
}
