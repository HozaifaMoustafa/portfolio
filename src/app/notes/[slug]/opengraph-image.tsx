import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";
import { getNoteBySlug, getPublishedNotes } from "@/lib/notes-db";

export const alt = "A note by Hozaifa Moustafa.";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export async function generateStaticParams() {
  const notes = await getPublishedNotes();
  return notes.length ? notes.map((n) => ({ slug: n.slug })) : [{ slug: "_" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = await getNoteBySlug(slug);
  return ogCard({ eyebrow: n ? `Note · ${n.minutes} min read` : "Notes", title: n?.title ?? "Notes", subtitle: n?.summary });
}
