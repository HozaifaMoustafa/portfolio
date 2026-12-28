import Image from "next/image";

/* Who the data comes from. The logo is here only to name the source, so the independence line stays with it. */
export default function TaxiSource() {
  return (
    <section aria-label="Where the data comes from" className="px-[max(5vw,16px)] pt-[clamp(40px,5vw,64px)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-5 border-t border-line pt-8">
        <a href="https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#ffffff] px-5 py-4">
          <Image src="/work/nyc-tlc-logo.svg" alt="New York City Taxi and Limousine Commission trip data (opens in a new tab)" width={289} height={96} unoptimized className="h-14 w-auto" />
        </a>
        <p className="max-w-[60ch] flex-1 basis-72 text-sm leading-relaxed text-muted">
          The trips are public records from the New York City Taxi and Limousine Commission. This is an independent project: the city didn&apos;t make, review or endorse it.
        </p>
      </div>
    </section>
  );
}
