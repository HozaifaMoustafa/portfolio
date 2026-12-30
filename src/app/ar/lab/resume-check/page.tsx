import type { Metadata } from "next";
import Link from "next/link";
import ResumeChecker from "@/components/lab/ResumeChecker";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "فاحص السيرة الذاتية",
  description: "فاحص مجاني للسيرة الذاتية: افتح ملف PDF أو Word واعرف أول ما تصلحه، وما تقرؤه برامج التوظيف، والمهارات التي يطلبها إعلان الوظيفة. ملفك يبقى على جهازك.",
  alternates: { canonical: "/ar/lab/resume-check", languages: { en: "/lab/resume-check", ar: "/ar/lab/resume-check" } },
  openGraph: { type: "website", locale: "ar_EG", siteName: SITE.name },
};

export default function ResumeCheckArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <Link href="/lab" className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-starlight">
            المختبر
          </Link>
          <LangSwitch to="/lab/resume-check" />
        </div>
        <h1 className="mt-6 max-w-3xl text-balance font-serif text-[clamp(36px,4.8vw,60px)] font-semibold">ما أول شيء تصلحه في سيرتك؟</h1>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">
          افتح سيرتك الذاتية واعرف أهم ثلاثة إصلاحات، ثم بقية الملاحظات. وأضف إعلان وظيفة لترى أي مهاراته تظهر في سيرتك. القواعد موضوعة للسير المكتوبة بالإنجليزية.
        </p>
        <ResumeChecker />
        <p className="mt-20 max-w-[62ch] border-t border-line pt-8 text-base leading-relaxed text-muted">
          القواعد من الدليل المرفق مع{" "}
          <a href="https://github.com/HozaifaMoustafa/hozaifamoustafa-resume-latex" className="text-feather-soft underline underline-offset-[3px]">
            قالب السيرة المفتوح
          </a>{" "}
          الذي أعددته. وإن كان لديك مشروع بيانات،{" "}
          <Link href="/ar/showcase/submit" className="text-feather-soft underline underline-offset-[3px]">
            أضفه إلى مشاريع الطلاب
          </Link>{" "}
          وتحته سيرتك.
        </p>
      </div>
    </main>
  );
}
