/* Who the data comes from, in words: the city's logo is a registered trademark, so it isn't shown. */
export default function TaxiSource() {
  return (
    <section aria-label="Where the data comes from" className="px-[max(5vw,16px)] pt-[clamp(40px,5vw,64px)]">
      <div className="mx-auto max-w-6xl border-t border-line pt-8">
        <p className="max-w-[68ch] text-sm leading-relaxed text-muted">
          The trips are{" "}
          <a href="https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page" target="_blank" rel="noopener noreferrer" className="text-feather-soft underline underline-offset-4">
            public records from the New York City Taxi and Limousine Commission
          </a>
          . This is an independent project: the city didn&apos;t make, review or endorse it.
        </p>
      </div>
    </section>
  );
}
