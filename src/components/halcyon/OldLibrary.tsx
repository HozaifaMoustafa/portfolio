"use client";

import { useRef, useState } from "react";
import type { Book, SHELVES } from "@/content/halcyon";

const LEATHERS = ["#6b2f26", "#4a3323", "#3c4a35", "#37434f", "#5b2a3a", "#7a5429", "#33261d", "#54432b", "#702f22", "#2f3b3a"];

type Spine = { h: number; w: number; c: string; band: number; lean: number };
/** The unnamed old books around the real ones. Fixed by a seed, so the server and the browser agree. */
function crowd(seed: number, n: number): Spine[] {
  let s = seed * 7919 + 13;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  r();
  return Array.from({ length: n }, () => ({ h: 62 + Math.round(r() * 30), w: 20 + Math.round(r() * 26), c: LEATHERS[Math.floor(r() * LEATHERS.length)], band: Math.floor(r() * 3), lean: r() > 0.9 ? 1 : 0 }));
}

const Old = ({ s }: { s: Spine }) => (
  <i className={`hc-old hc-band${s.band}${s.lean ? " hc-lean" : ""}`} style={{ height: `${s.h}%`, width: s.w, backgroundColor: s.c }} aria-hidden />
);

export default function OldLibrary({ shelves }: { shelves: typeof SHELVES }) {
  const room = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const [book, setBook] = useState<Book | null>(null);

  return (
    <div
      ref={room}
      className="hc-room"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const b = room.current!.getBoundingClientRect();
        room.current!.style.setProperty("--lx", `${e.clientX - b.left}px`);
        room.current!.style.setProperty("--ly", `${e.clientY - b.top}px`);
      }}
    >
      <div className="hc-case">
        <div className="hc-arch">
          <h1>The library</h1>
          <p>The stories and the books I go back to. Take one down.</p>
        </div>
        {shelves.map((s, k) => {
          const between = crowd(k + 41, s.books.length * 2);
          return (
            <section key={s.name} aria-labelledby={`shelf-${k}`}>
              <div className="hc-row-books">
                <div className="hc-fill hc-fill-l">{crowd(k + 1, 22).map((x, i) => <Old key={i} s={x} />)}</div>
                {s.books.map((b, i) => (
                  <div key={b.title} className="hc-near">
                    {i > 0 && between.slice(i * 2 - 2, i * 2).map((x, j) => <Old key={j} s={x} />)}
                    <button
                      type="button"
                      className="hc-real"
                      style={{ backgroundColor: b.leather }}
                      onClick={() => {
                        setBook(b);
                        box.current?.showModal();
                      }}
                    >
                      <span>{b.title}</span>
                    </button>
                  </div>
                ))}
                <div className="hc-fill">{crowd(k + 21, 22).map((x, i) => <Old key={i} s={x} />)}</div>
              </div>
              <div className="hc-plank">
                <h2 id={`shelf-${k}`}>{s.name}</h2>
              </div>
            </section>
          );
        })}
      </div>
      <div className="hc-dark" aria-hidden />
      <div className="hc-candle" aria-hidden>
        <b />
      </div>
      <dialog ref={box} className="hc-openbook" aria-label={book?.title} onClick={(e) => e.target === e.currentTarget && box.current?.close()}>
        {book && (
          <div className="hc-spread" key={book.title}>
            <div className="hc-bookcover" style={{ backgroundColor: book.leather }} aria-hidden>
              <svg viewBox="0 0 100 140">
                <path d="M8 8H92V132H8ZM12 12H88V128H12ZM50 44L66 70L50 96L34 70ZM50 52L61 70L50 88L39 70ZM12 28L28 12M72 12L88 28M12 112L28 128M72 128L88 112" />
              </svg>
            </div>
            <div className="hc-titlepage">
              <h3>{book.title}</h3>
              {book.author && <p>{book.author}</p>}
              {book.note && <blockquote>{book.note}</blockquote>}
              {book.year && <p className="hc-year">First published {book.year}</p>}
              <button type="button" onClick={() => box.current?.close()}>
                Put it back
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
