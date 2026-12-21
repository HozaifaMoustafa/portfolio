import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Data roadmaps by Hozaifa Moustafa: a map of data analysis, data engineering and data science.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Roadmaps", title: "The data world, and where you fit in it.", subtitle: "Data analysis, data engineering, data science." });
}
