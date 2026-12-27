import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LivePainting } from "@/components/halcyon/Painting";
import { WORKS } from "@/content/words";

export function generateStaticParams() {
  return WORKS.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/halcyon/words/[id]">): Promise<Metadata> {
  const { id } = await params;
  const work = WORKS.find((w) => w.id === id);
  if (!work) return {};
  return { title: work.title, description: `By Hozaifa Moustafa, in Arabic. ${work.alt}`, alternates: { canonical: `/halcyon/words/${work.id}` } };
}

export default async function WorkPage({ params }: PageProps<"/halcyon/words/[id]">) {
  const { id } = await params;
  const at = WORKS.findIndex((w) => w.id === id);
  if (at < 0) notFound();
  const w = WORKS[at];
  const next = WORKS[(at + 1) % WORKS.length];
  let step = w.titled ? 1 : 0;
  return (
    <main id="main" tabIndex={-1} className="hc-tale" style={{ "--g": w.bg, "--i": w.ink } as React.CSSProperties}>
      <div className="hc-scene">
        <LivePainting id={w.id} alt={w.alt} />
      </div>
      <article lang={w.original} dir={w.original === "ar" ? "rtl" : "ltr"}>
        <h1 className={w.titled ? undefined : "sr-only"} data-step={w.titled ? 0 : undefined}>
          {w.title}
        </h1>
        {w.stanzas.map((s, i) => (
          <p key={i}>
            {s.map((part, k) => (
              <span key={k} data-step={step++}>
                {part}
              </span>
            ))}
          </p>
        ))}
      </article>
      <nav aria-label="More words" className="hc-onward">
        <Link href={`/halcyon/words/${next.id}`}>
          Next: <span lang="ar">{next.title}</span>
        </Link>
        <Link href="/halcyon/words">All the words</Link>
        <Link href="/halcyon">Back to the map</Link>
      </nav>
    </main>
  );
}
