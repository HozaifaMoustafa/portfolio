import Link from "next/link";
import { WORLDS, type WorldId } from "@/content/halcyon";

/** The way out of a room: back to the map, or straight to another open place. */
export default function Onward({ from }: { from: WorldId }) {
  return (
    <nav aria-label="Other places" className="hc-onward">
      <Link href="/halcyon">Back to the map</Link>
      {WORLDS.filter((w) => w.href && w.id !== from).map((w) => (
        <Link key={w.id} href={w.href!}>
          {w.name}
        </Link>
      ))}
    </nav>
  );
}
