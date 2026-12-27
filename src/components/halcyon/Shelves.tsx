"use client";

import { useState } from "react";
import type { SHELVES } from "@/content/halcyon";

/** Three shelves of spines. Pulling a book lifts it and shows its details under its own shelf. */
export default function Shelves({ shelves }: { shelves: typeof SHELVES }) {
  const [out, setOut] = useState("");
  return (
    <div className="hc-shelves">
      {shelves.map((s) => {
        const b = s.books.find((x) => x.title === out);
        return (
          <section key={s.name} aria-label={s.name}>
            <h2>{s.name}</h2>
            <div className="hc-shelf">
              {s.books.map((x) => (
                <button
                  key={x.title}
                  type="button"
                  aria-pressed={x.title === out}
                  onClick={() => setOut(x.title === out ? "" : x.title)}
                  style={{ background: x.color, color: x.ink, height: `${x.h}%`, width: x.w }}
                >
                  <span>{x.title}</span>
                </button>
              ))}
            </div>
            <p className="hc-pulled" aria-live="polite">
              {b && (
                <>
                  <strong>{b.title}</strong> {b.author}, {b.year}.{b.note && ` ${b.note}`}
                </>
              )}
            </p>
          </section>
        );
      })}
    </div>
  );
}
