import { SITE } from "@/lib/site";
import { getPublishedNotes } from "@/lib/notes-db";

/* RSS feed of published notes (summaries only, linking to the full note). Refreshes with the notes cache. */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const notes = await getPublishedNotes();
  const items = notes
    .slice(0, 30)
    .map((n) => {
      const url = `${SITE.url}/notes/${n.slug}`;
      return `<item><title>${esc(n.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(n.publishedAt).toUTCString()}</pubDate><description>${esc(n.summary)}</description>${n.tags.map((t) => `<category>${esc(t)}</category>`).join("")}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(SITE.name)} · Notes</title><link>${SITE.url}/notes</link><description>Notes on data pipelines, analysis, machine learning and teaching.</description><language>en</language><atom:link href="${SITE.url}/notes/rss.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
