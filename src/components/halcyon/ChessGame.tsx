"use client";

import { Chess, type PieceSymbol, type Square } from "chess.js";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Level } from "@/lib/halcyon/chess-engine";

// Our own piece drawings on a 45 x 45 board square.
const BASE = "M11 39h23v-3c0-2-3-3-4-4H15c-1 1-4 2-4 4z";
const SHAPE: Record<PieceSymbol, string> = {
  p: "M22.5 10a5.4 5.4 0 0 1 3.4 9.6h1.6c0 5 1.5 8.4 3.5 10.9H14c2-2.5 3.5-5.9 3.5-10.9h1.6A5.4 5.4 0 0 1 22.5 10z",
  r: "M13 9h4v3h3V9h5v3h3V9h4v8l-3 2v8.5l2 3H14l2-3V19l-3-2z",
  n: "M14.5 30.5c0-7 6-9 7-13-3 2-5.5 2.8-7.5 4.8-2 1.3-5-1-4-4 1-4 5-6 7-9.3l1-4 4 3c7 1 11 8 9.5 22.5z",
  b: "M22.5 4.5a2.4 2.4 0 0 1 1.4 4.4c4.6 4 6.1 7.6 6.1 10.6 0 3-2 5-4 6l2 5H17l2-5c-2-1-4-3-4-6 0-3 1.5-6.6 6.1-10.6a2.4 2.4 0 0 1 1.4-4.4z",
  q: "M9.5 12.5l6 7.5 1.8-11 5.2 9.5 5.2-9.5 1.8 11 6-7.5-4 18h-18z",
  k: "M21 3.5h3v3h3v3h-3v4c5.5-3 12.5.5 9.8 7.5-1.3 4-3.3 6-3.3 9.5h-16c0-3.5-2-5.5-3.3-9.5C8.5 14 15.5 10.5 21 13.5v-4h-3v-3h3z",
};
const NAME: Record<PieceSymbol, string> = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };
const LEVELS: { id: Level; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];
const SQUARES = Array.from({ length: 64 }, (_, i) => `${"abcdefgh"[i % 8]}${8 - Math.floor(i / 8)}` as Square);

function Piece({ type, blue }: { type: PieceSymbol; blue: boolean }) {
  return (
    <svg viewBox="0 0 45 45" className={blue ? "hc-pc hc-blue" : "hc-pc"} aria-hidden>
      <path d={`${SHAPE[type]}${BASE}`} fill={`url(#${blue ? "hc-gb" : "hc-gw"})`} />
      {type === "n" && <circle cx="17.5" cy="14" r="1.3" className="hc-eye" />}
      <path d="M17.5 35.5h7" className="hc-shine" />
    </svg>
  );
}

function verdict(g: Chess) {
  if (g.isCheckmate()) return g.turn() === "b" ? "Checkmate. You are the champ." : "Checkmate. The champ is still out there.";
  if (g.isStalemate()) return "Stalemate. Nobody wins this one.";
  if (g.isDraw()) return "A draw.";
  return null;
}

export default function ChessGame() {
  // The moves are the state; the position is always replayed from them.
  const [moves, setMoves] = useState<string[]>([]);
  const [level, setLevel] = useState<Level>("medium");
  const [from, setFrom] = useState<Square | null>(null);
  const [focus, setFocus] = useState<Square>("e2");
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null);
  const [failed, setFailed] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null);
  const ask = useRef(0);

  const game = useMemo(() => {
    const g = new Chess();
    for (const m of moves) g.move(m);
    return g;
  }, [moves]);
  const end = verdict(game);
  const mine = game.turn() === "w" && !end;
  const thinking = !mine && !end;
  const last = game.history({ verbose: true }).at(-1);
  const targets = new Set(from ? game.moves({ square: from, verbose: true }).map((m) => m.to) : []);

  useEffect(() => {
    const w = new Worker(new URL("../../lib/halcyon/chess.worker.ts", import.meta.url), { type: "module" });
    w.onerror = () => setFailed(true);
    worker.current = w;
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, []);

  useEffect(() => {
    const w = worker.current;
    if (!thinking || !w) return;
    const id = ++ask.current;
    const asked = performance.now();
    let wait = 0;
    const answer = (e: MessageEvent<{ id: number; move: string | null }>) => {
      const { move } = e.data;
      if (e.data.id !== id || !move) return;
      // A short pause, so the reply never lands before you see your own move.
      wait = window.setTimeout(() => setMoves((m) => [...m, move]), Math.max(0, 450 - (performance.now() - asked)));
    };
    w.addEventListener("message", answer);
    w.postMessage({ id, fen: game.fen(), level });
    return () => {
      w.removeEventListener("message", answer);
      clearTimeout(wait);
    };
  }, [thinking, game, level]);

  function play(a: Square, b: Square, promotion?: PieceSymbol) {
    const m = game.moves({ square: a, verbose: true }).find((x) => x.to === b && (!promotion || x.promotion === promotion));
    if (m) setMoves([...moves, m.san]);
    setFrom(null);
    setPromo(null);
  }

  function choose(s: Square) {
    setFocus(s);
    if (!mine || promo) return;
    if (from && targets.has(s)) {
      const needs = game.moves({ square: from, verbose: true }).some((m) => m.to === s && m.promotion);
      return needs ? setPromo({ from, to: s }) : play(from, s);
    }
    setFrom(game.get(s)?.color === "w" && s !== from ? s : null);
  }

  function walk(e: React.KeyboardEvent) {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (e.key === "Escape") setFrom(null);
    if (!d) return;
    e.preventDefault();
    const i = SQUARES.indexOf(focus);
    const n = i + d;
    if (n < 0 || n > 63 || (Math.abs(d) === 1 && Math.floor(n / 8) !== Math.floor(i / 8))) return;
    setFocus(SQUARES[n]);
    board.current?.querySelector<HTMLButtonElement>(`[data-s="${SQUARES[n]}"]`)?.focus();
  }

  function reset(next = level) {
    setLevel(next);
    setMoves([]);
    setFrom(null);
    setPromo(null);
  }

  const status = failed
    ? "The other player couldn't start in this browser. Reload the page to try again."
    : (end ?? (mine ? (game.isCheck() ? "Check. Your move." : "Your move.") : "Blue is thinking."));

  return (
    <div className="hc-chess">
      <svg width="0" height="0" aria-hidden className="absolute">
        <defs>
          <linearGradient id="hc-gw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fffdf6" />
            <stop offset=".5" stopColor="#ecd8c0" />
            <stop offset="1" stopColor="#b99a7c" />
          </linearGradient>
          <linearGradient id="hc-gb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9db8ff" />
            <stop offset=".45" stopColor="#2f57e0" />
            <stop offset="1" stopColor="#101f7a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="hc-boardwrap">
        <div ref={board} className="hc-board" role="group" aria-label="Chess board. Use the arrow keys to move between squares." onKeyDown={walk}>
          {SQUARES.map((s, i) => {
            const p = game.get(s);
            const cls = [
              (i + Math.floor(i / 8)) % 2 ? "dark" : "light",
              s === from && "from",
              targets.has(s) && (p ? "take" : "can"),
              (s === last?.from || s === last?.to) && "last",
              p?.type === "k" && p.color === game.turn() && game.isCheck() && "check",
            ];
            return (
              <button
                key={s}
                type="button"
                data-s={s}
                tabIndex={s === focus ? 0 : -1}
                className={cls.filter(Boolean).join(" ")}
                aria-pressed={s === from}
                aria-label={`${s}${p ? `, ${p.color === "w" ? "clear" : "blue"} ${NAME[p.type]}` : ""}${targets.has(s) ? ", can move here" : ""}`}
                onClick={() => choose(s)}
              >
                {p && <Piece type={p.type} blue={p.color === "b"} />}
              </button>
            );
          })}
        </div>
        {promo && (
          <div className="hc-promo" role="group" aria-label="Choose a piece for your pawn">
            {(["q", "r", "b", "n"] as const).map((t, i) => (
              <button key={t} type="button" autoFocus={!i} aria-label={NAME[t]} onClick={() => play(promo.from, promo.to, t)}>
                <Piece type={t} blue={false} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="hc-side">
        <p className="hc-status" role="status">
          {status}
          {last && last.color === "b" && !end && <span> Blue played {last.san}.</span>}
        </p>
        <fieldset className="hc-levels">
          <legend>Opponent</legend>
          {LEVELS.map((l) => (
            <label key={l.id}>
              <input type="radio" name="level" checked={level === l.id} onChange={() => setLevel(l.id)} />
              <span>{l.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="hc-row">
          <button type="button" className="hc-btn" onClick={() => reset()}>New game</button>
          <button
            type="button"
            className="hc-btn hc-quiet"
            disabled={!moves.length || thinking}
            onClick={() => {
              setMoves(moves.slice(0, game.turn() === "w" ? -2 : -1));
              setFrom(null);
              setPromo(null);
            }}
          >
            Take back
          </button>
        </div>
        <figure>
          <Image src="/halcyon/photos/chess.webp" alt="Clear glass chess pieces facing blue glass ones across a board" width={1080} height={600} sizes="(max-width: 900px) 92vw, 380px" />
          <figcaption>My photo, September 2021</figcaption>
        </figure>
      </div>
    </div>
  );
}
