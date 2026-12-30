import Link from "next/link";
import { reviewCv } from "@/lib/lab/cv";
import { readText } from "@/lib/lab/read-cv";
import { SAMPLE_CV, SAMPLE_POSTING } from "@/lib/lab/resume";

/* The Lab on the home page: the CV checker, with the real result for its made-up example. */

export default function LabTeaser() {
  const { first } = reviewCv(readText(SAMPLE_CV), SAMPLE_POSTING);
  return (
    <section id="lab" aria-labelledby="lab-title" className="border-t border-line bg-night-deep px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div>
          <h2 id="lab-title" className="font-serif text-[clamp(32px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
            Know what to fix in your CV first.
          </h2>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted">
            Open your PDF or Word file and get the three fixes that matter most, what hiring software can read, and the skills a job posting asks for that you don&rsquo;t show yet. It is free, and your CV never leaves your device.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/lab/resume-check" className="inline-flex min-h-11 items-center rounded-full bg-feather-deep px-6 text-base font-medium text-on-accent transition-colors hover:bg-feather">
              Check your CV
            </Link>
            <Link href="/lab" className="inline-flex min-h-11 items-center text-base font-medium text-feather-soft hover:underline">
              All Lab tools
            </Link>
          </div>
        </div>
        <Link href="/lab/resume-check" className="group block rounded-3xl border border-line bg-night p-6 transition-colors hover:border-feather md:p-8">
          <p className="text-base text-muted">For a made-up student</p>
          <ol className="mt-6 grid gap-6">
            {first.map((c, i) => (
              <li key={c.id} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
                <span aria-hidden className="font-serif text-4xl font-semibold leading-none text-feather-soft tabular-nums">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-lg font-semibold">{c.title}</span>
                  <span className="mt-1 block text-base leading-relaxed text-muted">{c.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </Link>
      </div>
    </section>
  );
}
