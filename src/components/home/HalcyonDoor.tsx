import Link from "next/link";
import BookStars from "@/components/halcyon/BookStars";
import "@/app/halcyon/halcyon.css";

const DOTS = Array.from({ length: 130 }, (_, i) => ({ x: (i * 397) % 1200, y: (i * i * 53 + i * 71) % 520, r: 0.6 + ((i * 7) % 10) / 7, o: 0.25 + ((i * 13) % 10) / 16 }));

/** The one warm thing on the blue site: a doorway of stars that leads to the old map at /halcyon. */
export default function HalcyonDoor() {
  return (
    <section aria-labelledby="door-title" className="border-t border-line px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <Link href="/halcyon" className="hc-door">
        <svg className="hc-doorsky" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {DOTS.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} fill={i % 5 ? "#ffe9d2" : "#ffb870"} />
          ))}
        </svg>
        <BookStars />
        <h2 id="door-title">There is another side of me.</h2>
        <p>Photos, books, chess, music and a novel in progress, far from the data.</p>
        <span className="hc-doorgo">Enter the Halcyon Continent</span>
      </Link>
    </section>
  );
}
