import { DA_AUTHORS } from "@/content/roadmaps";
import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "A personal data analysis roadmap: Excel, Power BI, SQL and Python, reshaped around your answers.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Roadmap", title: "Your data analysis roadmap.", subtitle: `Excel, Power BI, SQL, Python. By ${DA_AUTHORS}.` });
}
