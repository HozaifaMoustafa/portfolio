import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { MovingGrid, ScrollPanels, SideGallery } from "@/components/gallery/Galleries";

/* Three examples of the home gallery for Hozaifa to choose from. Staging only: on the live site this is a 404. Delete it once one is chosen. */

const EXAMPLES = [
  { n: "1", name: "Scroll panels", Shape: ScrollPanels },
  { n: "2", name: "Moving grid", Shape: MovingGrid },
  { n: "3", name: "Side gallery", Shape: SideGallery },
];

export const metadata: Metadata = { title: "Gallery examples", robots: { index: false } };

export function generateStaticParams() {
  return EXAMPLES.map(({ n }) => ({ n }));
}

export default async function GalleryExample({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const example = EXAMPLES.find((e) => e.n === n);
  if (!example || process.env.VERCEL_ENV === "production") notFound();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night pb-28 outline-none">
        <header className="px-[max(5vw,16px)] pt-36 pb-12">
          <div className="mx-auto max-w-6xl">
            <h1 className="sr-only">
              Gallery example {n}: {example.name}
            </h1>
            <h2 className="max-w-3xl text-balance font-serif text-[clamp(34px,4.4vw,56px)] font-semibold leading-[1.05] tracking-tight">Five questions, answered with data.</h2>
          </div>
        </header>
        <example.Shape />
      </main>
      <nav aria-label="Gallery examples" className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit gap-1 rounded-full border border-line bg-night-raised p-1 text-sm shadow-lg">
        {EXAMPLES.map((e) => (
          <Link key={e.n} href={`/gallery-examples/${e.n}`} aria-current={e.n === n ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full px-5 font-medium ${e.n === n ? "bg-feather-deep text-on-accent" : "text-muted hover:text-starlight"}`}>
            {e.n}<span className="max-sm:sr-only">. {e.name}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
