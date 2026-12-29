import Image from "next/image";

/* The real app, from the project's repo (.github/assets). Fictional demo data only, as its PORTFOLIO.md says. */
export default function Screens() {
  return (
    <section aria-labelledby="screens-title" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
      <div className="mx-auto max-w-6xl">
        <h2 id="screens-title" className="max-w-3xl text-balance font-serif text-[clamp(30px,4vw,50px)] font-semibold leading-[1.05] tracking-tight">
          The week on one page, in Arabic too
        </h2>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted">Each bar runs from the day a task was taken on to its deadline. It works with a keyboard, at phone size, and right to left. The names here are made up.</p>
        <figure className="mt-10 overflow-hidden rounded-3xl border border-line bg-[#f4f8f7]">
          <Image src="/work/personal-os/week.webp" alt="The week in personal-os: tasks as coloured bars, a to-do list with 3 of 5 commitments, and the next items to decide." width={2000} height={1250} sizes="(min-width: 1200px) 1152px, 100vw" className="h-auto w-full" />
        </figure>
        <figure className="mt-4 overflow-hidden rounded-3xl border border-line bg-[#f4f8f7] p-[clamp(10px,3vw,48px)]">
          <Image src="/work/personal-os/phone.webp" alt="Three phone screens: today, capturing something with the date it understood, and deciding with four choices." width={1935} height={1350} sizes="(min-width: 1200px) 1056px, 100vw" className="h-auto w-full" />
        </figure>
      </div>
    </section>
  );
}
