import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { unsubscribe } from "@/app/subscribe/actions";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default function UnsubscribePage({ searchParams }: PageProps<"/subscribe/unsubscribe">) {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="min-h-[70vh] bg-night px-[max(5vw,16px)] pt-36 pb-24 outline-none">
        <div className="mx-auto max-w-xl">
          <Suspense fallback={null}>
            <Body searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Body({ searchParams }: Pick<PageProps<"/subscribe/unsubscribe">, "searchParams">) {
  const sp = await searchParams;
  const t = typeof sp.t === "string" ? sp.t : "";
  if (sp.r === "done") {
    return (
      <>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">You&apos;re unsubscribed.</h1>
        <p className="mt-4 text-lg text-muted">
          Your address is deleted. The <Link href="/notes" className="text-feather-soft hover:underline">notes</Link> stay
          open to read any time.
        </p>
      </>
    );
  }
  if (!t) {
    return (
      <>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">That link doesn&apos;t work.</h1>
        <p className="mt-4 text-lg text-muted">Use the unsubscribe link at the bottom of any email from me.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Unsubscribe from new notes?</h1>
      <p className="mt-4 text-lg text-muted">Your email address will be deleted.</p>
      <form action={unsubscribe} className="mt-8">
        <input type="hidden" name="t" value={t} />
        <button className="rounded-full border border-line px-6 py-3 text-base font-medium text-starlight transition-colors hover:border-feather">
          Unsubscribe
        </button>
      </form>
    </>
  );
}
