/*
 * The German page (/de): one page for companies in Germany. Facts come from about.ts and gallery/items.ts; when one
 * changes there, change its German here. Numbers use German format (43,6 Mio.).
 */
import type { GalleryWords } from "@/components/gallery/Gallery";
import { ALSO, EXPERIENCE, type Role } from "@/content/about";

export const GALLERY_DE: GalleryWords = {
  open: { live: "Dashboard öffnen (Englisch)", study: "Fallstudie lesen (Englisch)" },
  fields: {
    "Data engineering": ["Data Engineering", "Engineering"],
    "Data analysis": ["Datenanalyse", "Analyse"],
    "Data science": ["Data Science", "Science"],
    AI: ["KI", "KI"],
  },
  controls: { play: "Abspielen", pause: "Pause", replay: "Noch einmal" },
  items: {
    "nyc-taxi-weather": { name: "NYC-Taxis × Wetter", question: "Fährt New York bei Regen anders Taxi?", value: "43,6 Mio.", label: "Taxifahrten, ein ganzes Jahr", caption: "Ein Werktag von 4 Uhr morgens bis 19 Uhr", describe: "Gelbe Taxis füllen eine Straße, während die Uhr vom frühen Morgen zum Abend läuft." },
    "live-wiki-edits": { name: "Live-Bearbeitungen", question: "Wikipedia: Wer bearbeitet sie gerade?", value: "0", label: "von 1.860 Bearbeitungen gingen im Absturztest verloren", caption: "Eine aufgezeichnete Minute, fünfmal schneller. Grau ist ein Bot", describe: "Punkte, einer pro Bearbeitung, erscheinen rechts in der Zeile ihrer Sprache und wandern nach links." },
    "stc-tv": { name: "TV-Programme", question: "Was haben die Zuschauer gesehen?", value: "7 von 8", label: "der meistgesehenen Titel waren im April 2018 Animation", caption: "Die fünf meistgesehenen Titel. Koralle ist Animation", describe: "Balken für die fünf meistgesehenen Titel tauschen über vierzehn Monate die Plätze, und immer mehr davon sind Animation." },
    "samsung-reviews": { name: "Amazon-Rezensionen", question: "Was macht Handykäufer unzufrieden?", value: "17 %", label: "der Käufer gaben 1 oder 2 Sterne", caption: "2.626 Rezensionen, je ein Punkt. Orange ist ein unzufriedener Käufer", describe: "Gemischte Punkte ordnen sich zu einem großen hellen und einem kleinen orangefarbenen Block." },
    "eden-iss": { name: "Gewächshaus-Sensoren", question: "Findet ein Modell Fehler an einem Ort, den es nicht kennt?", value: "12.000 km", label: "von der Antarktis bis zum nächsten Gewächshaus, aus dem es gelernt hat", caption: "Gelernt in vier Gewächshäusern, getestet im fünften", describe: "Ein Globus. Vier Punkte starten bei Gewächshäusern in Europa und landen bei einem in der Antarktis." },
    "upheal-rag": { name: "UpHeal", question: "Wird aus 16 Antworten ein 90-Tage-Plan?", value: "26.538", label: "klinische Textabschnitte stehen hinter dem Plan", caption: "16 Antworten hinein, ein Plan für 90 Tage heraus", describe: "Sechzehn Punkte, einer pro Antwort, werden zu neunzig Quadraten, einem pro Tag des Plans." },
  },
};

const ROLES: Record<string, { role: string; when: string; note?: string }> = {
  Arcay: {
    role: "Operations- und Automation-Engineer",
    when: "Juni 2026 – heute",
    note: "Buchungssystem mit KI-Agenten gebaut und den Betrieb von Arcay Studio geführt, einem KI-Agenten für Architektur und Bauplanung. Remote, Saudi-Arabien.",
  },
  EraaSoft: { role: "Dozent für Datenanalyse", when: "Sept. 2026 – heute", note: "Excel, Power BI, SQL und Python, auf Arabisch und Englisch." },
  "Arabian Academy": {
    role: "Dozent für Datenanalyse",
    when: "Sept. 2025 – Okt. 2026",
    note: "Mehr als 400 Absolventen, bis hin zu automatisierten Datenpipelines, die täglich, wöchentlich und monatlich laufen.",
  },
  "Zewail City Computing Society": { role: "Forschung zu angewandtem maschinellem Lernen, Teilzeit", when: "Dez. 2024 – Juli 2025" },
  "STC TV": { role: "Datenanalyse, virtuelles Übungsprojekt über Misk Skills", when: "Aug. 2024", note: "Sehverhalten, Prognose der Sehdauer und ein hybrides Empfehlungssystem." },
  "Pharos University": { role: "Ehrenamtlicher Programmierdozent", when: "Sommer 2023 – 2025", note: "Grundlagen der Programmierung, Datenstrukturen und OOP, in drei Jahrgängen." },
};

export const EXPERIENCE_DE: Role[] = EXPERIENCE.map((r) => {
  const de = ROLES[r.where];
  if (!de) throw new Error(`/de has no German for the role at ${r.where} (src/content/de.ts)`);
  return { where: r.where, logos: r.logos, href: r.href, ...de };
});

const degree = ALSO.find((r) => r.role.startsWith("B.Sc."));
export const EDUCATION_DE: Role[] = degree ? [{ where: degree.where, logos: degree.logos, when: degree.when, role: "B.Sc. Informatik und KI, Schwerpunkt Data Science" }] : [];
