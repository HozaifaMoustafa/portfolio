import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "The Lab: free data tools by Hozaifa Moustafa that run in your browser.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab", title: "Small tools for the boring part of data work.", subtitle: "Free, and they run in your browser." });
}
