import Link from "next/link";
import Nav from "@/components/Nav";
import { RestoreTheme } from "@/lib/theme";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <RestoreTheme />
      <Nav />
      <main
        id="main"
        tabIndex={-1}
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-[radial-gradient(120%_90%_at_70%_40%,var(--night)_0%,var(--night-deep)_75%)] outline-none"
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {[
            [12, 22], [24, 70], [38, 14], [55, 82], [68, 30], [81, 64], [90, 18], [47, 48], [8, 88], [73, 91],
          ].map(([x, y], i) => (
            <circle key={i} cx={`${x}%`} cy={`${y}%`} r={i % 3 === 0 ? 2 : 1.2} fill="var(--dust)" />
          ))}
        </svg>
        <div className="relative mx-auto w-full max-w-7xl px-[max(5vw,16px)]">
          <p className="text-sm text-dim">Error 404</p>
          <h1 className="mt-4 max-w-[14ch] font-serif text-[clamp(2.5rem,7vw,5.5rem)] font-semibold leading-[1.05] tracking-tight">
            This star isn&apos;t on the map.
          </h1>
          <p className="mt-6 max-w-[48ch] text-lg text-muted">
            The page you&apos;re looking for doesn&apos;t exist, or it moved. Head back and find your way from the start.
          </p>
          <Link
            href="/"
            className="mt-10 inline-block rounded-full bg-feather-deep px-7 py-3.5 text-base font-medium text-on-accent transition-colors hover:bg-feather"
          >
            Back to the sky
          </Link>
        </div>
      </main>
    </>
  );
}
