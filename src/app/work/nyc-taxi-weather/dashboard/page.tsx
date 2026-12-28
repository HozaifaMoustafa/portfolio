import type { Metadata } from "next";
import LiveEmbed from "@/components/LiveEmbed";
import Nav from "@/components/Nav";
import ProjectTabs from "@/components/ProjectTabs";
import PlayTheDay from "@/components/taxi/PlayTheDay";
import TaxiNow from "@/components/taxi/TaxiNow";
import TaxiSource from "@/components/taxi/TaxiSource";

/* The taxi project's dashboard. The charts under "Explore the year" are the page built in the taxi repo (scripts/sync-taxi-dashboard.sh). */

const description = "A day of New York taxis in 24 seconds, the city's weather right now, and a year of 43.6 million rides to explore by month and borough.";

export const metadata: Metadata = {
  title: "NYC taxi dashboard",
  description,
  alternates: { canonical: "/work/nyc-taxi-weather/dashboard" },
  openGraph: { title: "NYC taxi dashboard", description },
};

export default function TaxiDashboardPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="taxi bg-night pt-20 pb-[clamp(72px,9vw,120px)] text-starlight outline-none">
        <header className="bg-(--cab) text-[#161204]">
          <div className="px-[max(5vw,16px)] pt-6 pb-10">
            <div className="mx-auto max-w-6xl">
              <ProjectTabs slug="nyc-taxi-weather" current="dashboard" />
              <h1 className="mt-8 max-w-4xl text-balance font-sans text-[clamp(34px,4.6vw,58px)] font-bold leading-[1.05] tracking-tight">
                Does rain change how New York takes taxis?
              </h1>
              <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">43.6 million yellow taxi rides, November 2025 to October 2026.</p>
            </div>
          </div>
          <div aria-hidden className="checker" />
        </header>
        <PlayTheDay />
        <section aria-labelledby="explore" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
          <div className="mx-auto max-w-6xl">
            <h2 id="explore" className="font-sans text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1] tracking-tight">
              The answer, and the year behind it
            </h2>
            <p className="mt-2 max-w-[58ch] leading-relaxed text-muted">Pick a month or a borough and the numbers change.</p>
            <div className="mt-8">
              <LiveEmbed src="/dashboards/nyc-taxi.html" title="NYC taxi rides: the effect of rain and snow, and charts by month and borough" />
            </div>
          </div>
        </section>
        <TaxiNow />
        <TaxiSource />
      </main>
    </>
  );
}
