import type { Metadata } from "next";
import Nav from "@/components/Nav";
import TestimonialForm from "@/components/TestimonialForm";
import { LangSwitch } from "@/components/lang";

/* Reached only by the link Hozaifa sends (/recommend), so it is in no menu and stays out of search. */
export const metadata: Metadata = {
  title: "Write a few words about working with me",
  description: "Worked with Hozaifa Moustafa? Write two or three sentences. It takes about two minutes.",
  alternates: { canonical: "/testimonial", languages: { en: "/testimonial", ar: "/ar/testimonial" } },
  robots: { index: false },
};

export default function TestimonialPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-3xl">
          <div className="flex justify-end">
            <LangSwitch to="/ar/testimonial" />
          </div>
          <h1 className="mt-6 text-balance font-serif text-[clamp(34px,4.5vw,52px)] font-semibold leading-[1.05] tracking-tight">What was it like to work with me?</h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">
            If I sent you this link, your opinion matters to me. Write it in English or Arabic, the way you would say it. It goes on my site exactly as you wrote it, once I have read it.
          </p>
          <TestimonialForm />
        </div>
      </main>
    </>
  );
}
