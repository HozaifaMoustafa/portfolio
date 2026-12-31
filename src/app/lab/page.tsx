import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { INSTALL_TOOLS, LAB_TOOLS } from "@/content/lab";

export const metadata: Metadata = {
  title: "Lab",
  description: "Free tools by Hozaifa Moustafa that run in your browser: a CV checker, a dashboard checker, a cleaner for messy Excel and CSV files, and an inbox triage.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="bg-night px-[max(5vw,16px)] pt-36 pb-[clamp(96px,12vw,160px)] outline-none">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl font-serif text-[clamp(38px,5vw,64px)] font-semibold leading-[1.05] tracking-tight">
            Small tools for the boring parts.
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">
            Things I kept doing by hand, turned into tools you can use. They run in your browser, so what you put in stays on
            your device.
          </p>
          <ul className="mt-14 grid gap-5 md:grid-cols-2">
            {LAB_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/lab/${t.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-night-raised/40 p-7 transition-colors hover:border-feather"
                >
                  <span className="text-xs font-medium text-feather-soft">Free · runs in your browser</span>
                  <span className="mt-3 font-serif text-[clamp(24px,2.6vw,32px)] font-semibold leading-tight tracking-tight">{t.title}</span>
                  <span className="mt-3 text-base leading-relaxed text-muted">{t.summary}</span>
                  <span className="mt-3 text-sm text-dim">{t.forWho}</span>
                  <span className="mt-6 text-sm font-medium text-feather-soft">
                    Open the tool <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
            <li className="flex flex-col justify-center rounded-3xl border border-dashed border-line p-7 text-muted">
              <span className="font-serif text-xl font-semibold text-starlight">More on the way</span>
              <span className="mt-2 text-base leading-relaxed">
                Have a chore you repeat every week?{" "}
                <Link href="/#contact" className="text-feather-soft underline underline-offset-[3px]">
                  Tell me
                </Link>
                , and it might become the next tool.
              </span>
            </li>
          </ul>

          <section aria-labelledby="install-title" className="mt-24">
            <h2 id="install-title" className="font-serif text-[clamp(28px,3.4vw,42px)] font-semibold tracking-tight">
              Tools you run yourself
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
              These work on your own files with a coding agent, so they live on GitHub. Free and open source.
            </p>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {INSTALL_TOOLS.map((t) => (
                <li key={t.repo} className="grid items-baseline gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_2fr_auto]">
                  <h3 className="font-serif text-xl font-semibold tracking-tight">{t.title}</h3>
                  <p className="max-w-[62ch] text-base leading-relaxed text-muted">{t.summary}</p>
                  <a
                    href={`https://github.com/${t.repo}`}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-feather-soft hover:underline"
                    aria-label={`Get ${t.title} on GitHub`}
                  >
                    Get it on GitHub
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
