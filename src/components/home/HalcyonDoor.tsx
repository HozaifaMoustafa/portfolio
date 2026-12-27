import Link from "next/link";
import Constellation from "@/components/halcyon/Constellation";
import Sky from "@/components/halcyon/Sky";
import "@/app/halcyon/halcyon.css";

/** The one red thing on the blue site: a doorway to /halcyon. */
export default function HalcyonDoor() {
  return (
    <section aria-labelledby="door-title" className="border-t border-line px-[max(5vw,16px)] py-[clamp(88px,11vw,140px)]">
      <Link href="/halcyon" className="hc-door">
        <Sky />
        <span className="hc-doorart" aria-hidden>
          <Constellation id="library" />
          <Constellation id="novel" />
          <Constellation id="music" />
        </span>
        <h2 id="door-title">There is another side of me.</h2>
        <p>Photos, books, music, chess and a novel in progress, far from the data.</p>
        <span className="hc-doorgo">Enter the Halcyon Continent</span>
      </Link>
    </section>
  );
}
