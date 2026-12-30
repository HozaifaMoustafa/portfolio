import type { Metadata } from "next";
import Image from "next/image";
import Nav from "@/components/Nav";
import { SITE } from "@/lib/site";

/* For the classroom screen: students scan it and the form opens. The code is made by scripts/make-student-qr.py. */
export const metadata: Metadata = { title: "Scan to add your project", description: "Students: scan the code to add your data project and your CV.", robots: { index: false } };

const STEPS = [
  { en: "Publish your Power BI report to the web", ar: "انشر تقرير Power BI على الويب" },
  { en: "Paste the link and add your team with their CVs", ar: "الصق الرابط وأضف فريقك مع سيرهم الذاتية" },
  { en: "Save your private link to change it later", ar: "احفظ رابطك الخاص لتعدّل لاحقًا" },
];

export default function QrPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="flex min-h-svh items-center bg-night px-[max(5vw,16px)] pt-28 pb-16 outline-none">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_auto]">
          <div>
            <h1 className="text-balance font-serif text-[clamp(38px,5.4vw,76px)] font-semibold leading-[1.05] tracking-tight">Scan it. Put your project on the site.</h1>
            <ol className="mt-8 grid gap-5">
              {STEPS.map((s, i) => (
                <li key={s.en} className="flex gap-4 text-[clamp(18px,1.7vw,24px)] leading-snug">
                  <span className="font-semibold tabular-nums text-feather-soft">{i + 1}</span>
                  <span className="max-w-xl flex-1">
                    {s.en}
                    <span className="mt-1 block text-muted" lang="ar" dir="rtl">
                      {s.ar}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="justify-self-center">
            <Image src="/showcase/students-qr.svg" alt={`QR code that opens ${SITE.url}/students`} width={480} height={480} unoptimized priority className="w-[min(78vw,30rem)] rounded-3xl" />
            <p className="mt-5 text-center text-[clamp(17px,1.6vw,24px)] font-semibold">{SITE.url.replace("https://", "")}/students</p>
          </div>
        </div>
      </main>
    </>
  );
}
