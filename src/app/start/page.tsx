import type { Metadata } from "next";
import { Suspense } from "react";
import Nav from "@/components/Nav";
import StartProject from "@/components/start/StartProject";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "Need a data project built end to end? Tell Hozaifa Moustafa your field and what it should do, and see the closest projects already built.",
  alternates: { canonical: "/start" },
};

export default function StartPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Let&apos;s build yours, end to end.
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">
            I collect the data, build the pipeline, model it, and ship something people use. Answer two questions and
            I&apos;ll show you the work closest to yours.
          </p>
          <Suspense fallback={<div className="min-h-screen" />}>
            <StartProject formEnabled={hasDb()} />
          </Suspense>
        </div>
      </main>
    </>
  );
}
