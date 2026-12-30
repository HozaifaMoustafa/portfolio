import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Hozaifa Moustafa asks: what was it like to work with me?";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "A favour to ask", title: "What was it like to work with me?", subtitle: "Two or three sentences, in English or Arabic. It takes about two minutes." });
}
