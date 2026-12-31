import type { Metadata } from "next";
import Link from "next/link";
import DashboardChecker from "@/components/lab/DashboardChecker";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "راجع لوحتي",
  description: "راجع لوحة Power BI أو Tableau أو Excel قبل تسليمها. افتح ملف ‎.pbix أو أجب عن 15 سؤالًا، واعرف ما تصلحه أولًا. ملفك يبقى على جهازك.",
  alternates: { canonical: "/ar/lab/dashboard-check", languages: { en: "/lab/dashboard-check", ar: "/ar/lab/dashboard-check" } },
  openGraph: { type: "website", locale: "ar_EG", siteName: SITE.name },
};

export default function DashboardCheckArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <Link href="/lab" className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-starlight">
            المختبر
          </Link>
          <LangSwitch to="/lab/dashboard-check" />
        </div>
        <h1 className="mt-6 max-w-3xl text-balance font-serif text-[clamp(36px,4.8vw,60px)] font-semibold">ما أول شيء تصلحه في لوحتك قبل تسليمها؟</h1>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
          خمسة عشر سؤالًا تدور في ذهن العميل أو المدرّس. أجب عنها، أو اترك ملف Power BI يجيب عن بعضها، وخذ أهم ما تصلحه.
        </p>
        <DashboardChecker />
        <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">
          لا تستطيع الأداة أن تعرف إن كان تحليلك صحيحًا، فهذا تعرفه أنت من بياناتك. ملف البيانات فوضوي؟{" "}
          <Link href="/ar/lab/clean-file" className="text-feather-soft underline underline-offset-[3px]">
            نظّفه أولًا
          </Link>
          . اللوحة جاهزة؟{" "}
          <Link href="/ar/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">
            أضفها إلى مشاريع الطلاب
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
