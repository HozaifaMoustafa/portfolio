import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Hozaifa Moustafa, Full-Stack Data Scientist";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Full-Stack Data Scientist", title: "Daten, von der Pipeline bis zum Produkt.", subtitle: "Sechs Projekte, Erfahrung und Kontakt auf einer Seite." });
}
