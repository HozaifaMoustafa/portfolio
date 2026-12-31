import type { Metadata } from "next";
import Link from "next/link";
import SubmitForm from "@/components/showcase/SubmitForm";
import { LangSwitch } from "@/components/lang";
import { hasDb } from "@/lib/db";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "أضف مشروعك · مشاريع الطلاب",
  description: "أرسل مشروع البيانات الخاص بفريقك ليظهر في معرض مشاريع الطلاب، مع أسماء الفريق وسيرهم الذاتية. متاح لأي طالب.",
  alternates: { canonical: "/ar/showcase/submit", languages: { en: "/showcase/submit", ar: "/ar/showcase/submit" } },
  openGraph: { type: "website", locale: "ar_EG", siteName: SITE.name },
};

export default function SubmitPageArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <Link href="/showcase" className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-starlight">
            مشاريع الطلاب
          </Link>
          <LangSwitch to="/showcase/submit" />
        </div>
        <h1 className="mt-6 text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold">أضف مشروعك</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
          متاح لأي طالب، من كورساتي أو من خارجها. إرسال واحد لكل فريق. أراجع كل مشروع قبل النشر، ثم تصبح له صفحة خاصة فيها لوحتكم وأسماؤكم وسيركم الذاتية. وتحصلون على رابط خاص للتعديل في أي وقت دون حساب.
        </p>
        <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-muted">اكتبوا بالعربية أو بالإنجليزية. ما تكتبونه يظهر على الموقع كما هو.</p>
        <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-muted">
          قبل الإرسال،{" "}
          <Link href="/ar/lab/dashboard-check" className="text-feather-soft underline underline-offset-[3px]">
            راجعوا لوحتكم
          </Link>{" "}
          واعرفوا ما تصلحونه أولًا.
        </p>
        {hasDb() ? (
          <SubmitForm formUrl={SITE.showcaseForm} />
        ) : (
          <p className="mt-10 rounded-3xl border border-line bg-night-raised/40 p-8 text-base leading-relaxed text-muted">
            النموذج غير متاح هنا حاليًا. استخدموا{" "}
            <a href={SITE.showcaseForm} target="_blank" rel="noreferrer" className="font-medium text-feather-soft hover:underline">
              نموذج Google
            </a>{" "}
            مؤقتًا.
          </p>
        )}
      </div>
    </main>
  );
}
