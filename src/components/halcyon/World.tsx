import Link from "next/link";
import { WORLDS, type WorldId } from "@/content/halcyon";
import Constellation from "./Constellation";

/** The frame of one world: its title, its content, and the way to the other open worlds. */
export default function World({ id, title, intro, children }: { id: WorldId; title: string; intro: string; children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="hc-world">
      <div className="hc-head">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      {children}
      <nav aria-label="Other worlds" className="hc-next">
        {WORLDS.filter((w) => w.href && w.id !== id).map((w) => (
          <Link key={w.id} href={w.href!}>
            <Constellation id={w.id} />
            <span className="hc-name">{w.name}</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
