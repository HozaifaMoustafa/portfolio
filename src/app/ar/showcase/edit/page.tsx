import type { Metadata } from "next";
import EditProject from "@/components/showcase/EditProject";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "عدّل مشروعك · مشاريع الطلاب", robots: { index: false, follow: false } };

export default function EditPageArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold">عدّل مشروعك</h1>
          <LangSwitch to="/showcase/edit" />
        </div>
        <EditProject formUrl={SITE.showcaseForm} />
      </div>
    </main>
  );
}
