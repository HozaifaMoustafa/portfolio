import type { Metadata } from "next";
import Nav from "@/components/Nav";
import EditProject from "@/components/showcase/EditProject";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

/* A team's way back to its project. The secret is after the # in the address (see EditLink). */
export const metadata: Metadata = { title: "Change your project · Student showcase", robots: { index: false, follow: false } };

export default function EditPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold leading-[1.05] tracking-tight">Change your project</h1>
            <LangSwitch to="/ar/showcase/edit" />
          </div>
          <EditProject formUrl={SITE.showcaseForm} />
        </div>
      </main>
    </>
  );
}
