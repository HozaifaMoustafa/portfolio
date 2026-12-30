import type { Metadata } from "next";
import Link from "next/link";
import FileCleaner from "@/components/lab/FileCleaner";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "نظّف ملفي",
  description: "أداة مجانية لتنظيف ملفات Excel وCSV: تواريخ وأرقام حقيقية، وكتابة واحدة لكل قيمة، بدون صفوف مكررة. حمّل الملف النظيف. ملفك يبقى على جهازك.",
  alternates: { canonical: "/ar/lab/clean-file", languages: { en: "/lab/clean-file", ar: "/ar/lab/clean-file" } },
  openGraph: { type: "website", locale: "ar_EG", siteName: SITE.name },
};

export default function CleanFileArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <Link href="/lab" className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-starlight">
            المختبر
          </Link>
          <LangSwitch to="/lab/clean-file" />
        </div>
        <h1 className="mt-6 max-w-3xl text-balance font-serif text-[clamp(36px,4.8vw,60px)] font-semibold">ملف فوضوي يدخل، وملف نظيف يخرج.</h1>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
          افتح ملف Excel أو CSV كما وصلك، وخذ ملفًا يقرؤه Power BI وExcel وpandas قراءة صحيحة، ومعه قائمة بكل تغيير.
        </p>
        <FileCleaner />
        <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">
          لا تغيّر الأداة إلا ما هو مؤكد، وتسألك أو تنبهك في الباقي. إن بنيت لوحة على الملف النظيف،{" "}
          <Link href="/ar/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">
            أضفها إلى مشاريع الطلاب
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
