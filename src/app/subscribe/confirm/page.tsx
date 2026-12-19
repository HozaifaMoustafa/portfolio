import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { confirmSubscription } from "@/app/subscribe/actions";

export const metadata: Metadata = { title: "Confirm your subscription", robots: { index: false, follow: false } };

export default function ConfirmPage({ searchParams }: PageProps<"/subscribe/confirm">) {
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

async function Body({ searchParams }: Pick<PageProps<"/subscribe/confirm">, "searchParams">) {
  const sp = await searchParams;
  const t = typeof sp.t === "string" ? sp.t : "";
  if (sp.r === "done") {
    return (
      <>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">You&apos;re subscribed.</h1>
        <p className="mt-4 text-lg text-muted">
          New notes will arrive by email. Meanwhile, the{" "}
          <Link href="/notes" className="text-feather-soft hover:underline">notes</Link> are all here.
        </p>
      </>
    );
  }
  if (sp.r === "invalid" || !t) {
    return (
      <>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">That link doesn&apos;t work.</h1>
        <p className="mt-4 text-lg text-muted">
          It may be old or incomplete. You can sign up again on the{" "}
          <Link href="/notes" className="text-feather-soft hover:underline">notes page</Link>.
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Confirm your subscription</h1>
      <p className="mt-4 text-lg text-muted">One email per new note. You can unsubscribe from any of them.</p>
      <form action={confirmSubscription} className="mt-8">
        <input type="hidden" name="t" value={t} />
        <button className="rounded-full bg-feather-deep px-6 py-3 text-base font-medium text-starlight transition-colors hover:bg-feather">
          Yes, send me new notes
        </button>
      </form>
    </>
  );
}
