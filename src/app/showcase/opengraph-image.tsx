import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Student showcase: data projects by students, mentored by Hozaifa Moustafa.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Student showcase", title: "Projects by my students, from messy data to a clear answer.", subtitle: "Excel, Power BI, SQL and Python, in six business domains." });
}
