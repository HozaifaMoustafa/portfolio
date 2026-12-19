import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "About Hozaifa Moustafa: data engineer and instructor.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "About", title: "Data, from pipeline to production.", subtitle: "Data engineer and instructor in Alexandria, raised in KSA." });
}
