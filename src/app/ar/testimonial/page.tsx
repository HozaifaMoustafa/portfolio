import type { Metadata } from "next";
import TestimonialForm from "@/components/TestimonialForm";
import { LangSwitch } from "@/components/lang";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "اكتب كلمة عن العمل معي",
  description: "عملت مع حذيفة مصطفى؟ اكتب جملتين أو ثلاثًا. يستغرق ذلك نحو دقيقتين.",
  alternates: { canonical: "/ar/testimonial", languages: { en: "/testimonial", ar: "/ar/testimonial" } },
  openGraph: { type: "website", locale: "ar_EG", siteName: SITE.name },
  robots: { index: false },
};

export default function TestimonialArabic() {
  return (
    <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
      <div className="mx-auto max-w-3xl">
        <div className="flex justify-end">
          <LangSwitch to="/testimonial" />
        </div>
        <h1 className="mt-6 text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold">كيف كانت تجربتك معي؟</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
          إن وصلك هذا الرابط مني، فرأيك يهمني. اكتبه بالعربية أو بالإنجليزية كما تقوله. أقرؤه أولًا، ثم يظهر على موقعي كما كتبته تمامًا.
        </p>
        <TestimonialForm />
      </div>
    </main>
  );
}
