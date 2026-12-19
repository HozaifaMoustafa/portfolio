import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Markdown from "@/components/notes/Markdown";
import { getNow } from "@/lib/now-db";
import { formatDate } from "@/lib/notes-db";

/*
 * What Hozaifa is doing now. Text from /admin/now, or the approved fallback in src/content/now.ts.
 * 404 until one of them exists (see getNow).
 */

export const metadata: Metadata = {
  title: "Now",
  description: "What Hozaifa Moustafa is working on, teaching and building at the moment.",
  alternates: { canonical: "/now" },
};

export default async function NowPage() {
  const now = await getNow();
  if (!now) notFound();
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <article className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-dim">Now</p>
          <h1 className="mt-3 font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            What I&apos;m doing now.
          </h1>
          <p className="mt-5 text-sm text-dim">
            Updated <time dateTime={now.updated}>{formatDate(now.updated)}</time>
          </p>
          <div className="mt-10 border-t border-line pt-2 [&_.note-body>:first-child]:mt-8">
            <Markdown>{now.body}</Markdown>
          </div>
          <p className="mt-14 border-t border-line pt-6 text-sm leading-relaxed text-muted">
            A now page says what someone is focused on at the moment, rather than everything they&apos;ve done. For that, see{" "}
            <Link href="/about" className="text-feather-soft hover:underline">
              about
            </Link>{" "}
            and{" "}
            <Link href="/work" className="text-feather-soft hover:underline">
              work
            </Link>
            .
          </p>
        </article>
      </main>
    </>
  );
}
