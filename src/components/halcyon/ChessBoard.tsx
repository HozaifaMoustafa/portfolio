"use client";

import type { Chess, Color, Move, PieceSymbol, Square } from "chess.js";
import { useMemo, useRef, useState } from "react";

const NAME: Record<PieceSymbol, string> = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };
export const SIDE: Record<Color, string> = { w: "White", b: "Red" };

const pc = (n: number) => `${n * 12.5}%`;

type Man = { id: string; type: PieceSymbol; color: Color; at: Square };

/** Follows every piece from its first square, so a move can slide instead of jump. */
function men(history: Move[], start: Man[]): Man[] {
  let all = start;
  for (const m of history) {
    const gone = m.isEnPassant() ? (`${m.to[0]}${m.from[1]}` as Square) : m.captured ? m.to : null;
    all = all.filter((p) => p.at !== gone);
    const rook = m.isKingsideCastle() ? ["h", "f"] : m.isQueensideCastle() ? ["a", "d"] : null;
    all = all.map((p) => {
      if (p.at === m.from) return { ...p, at: m.to, type: m.promotion ?? p.type };
      if (rook && p.at === `${rook[0]}${m.from[1]}`) return { ...p, at: `${rook[1]}${m.from[1]}` as Square };
      return p;
    });
  }
  return all;
}
const START: Man[] = (["w", "b"] as const).flatMap((color) =>
  [..."rnbqkbnr"].flatMap((t, i) => [
    { id: `${color}${i}`, type: t as PieceSymbol, color, at: `${"abcdefgh"[i]}${color === "w" ? 1 : 8}` as Square },
    { id: `${color}p${i}`, type: "p" as const, color, at: `${"abcdefgh"[i]}${color === "w" ? 2 : 7}` as Square },
  ]),
);

export default function ChessBoard({ game, view, can, onMove }: { game: Chess; view: Color; can: Color | null; onMove: (san: string) => void }) {
  const [from, setFrom] = useState<Square | null>(null);
  const [focus, setFocus] = useState<Square>("e2");
  const [promo, setPromo] = useState<Move[] | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const squares = useMemo(
    () => Array.from({ length: 64 }, (_, i) => (view === "w" ? `${"abcdefgh"[i % 8]}${8 - (i >> 3)}` : `${"hgfedcba"[i % 8]}${1 + (i >> 3)}`) as Square),
    [view],
  );
  const history = game.history({ verbose: true });
  const pieces = men(history, START);
  const last = history.at(-1);
  const legal = from && can === game.turn() ? game.moves({ square: from, verbose: true }) : [];
  const targets = new Set(legal.map((m) => m.to));
  const checked = game.isCheck() ? pieces.find((p) => p.type === "k" && p.color === game.turn())?.at : null;

  const put = (m: Move) => {
    setFrom(null);
    setPromo(null);
    onMove(m.san);
  };
  function choose(s: Square) {
    setFocus(s);
    if (promo) return setPromo(null);
    if (can !== game.turn()) return;
    const hits = legal.filter((m) => m.to === s);
    if (hits.length > 1) return setPromo(hits);
    if (hits.length) return put(hits[0]);
    setFrom(game.get(s)?.color === can && s !== from ? s : null);
  }
  function walk(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setFrom(null);
      setPromo(null);
    }
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = squares.indexOf(focus);
    const n = i + d;
    if (n < 0 || n > 63 || (Math.abs(d) === 1 && n >> 3 !== i >> 3)) return;
    setFocus(squares[n]);
    root.current?.querySelector<HTMLButtonElement>(`[data-s="${squares[n]}"]`)?.focus();
  }

  return (
    <div ref={root} className="hc-board" role="group" aria-label="Chess board. Use the arrow keys to move between squares." onKeyDown={walk}>
      {squares.map((s, i) => {
        const p = game.get(s);
        const cls = [
          ((i % 8) + (i >> 3)) % 2 ? "" : "hc-light",
          s === from && "hc-from",
          (s === last?.from || s === last?.to) && "hc-last",
          s === checked && "hc-check",
          targets.has(s) && (p ? "hc-take" : "hc-can"),
        ];
        return (
          <button
            key={s}
            type="button"
            data-s={s}
            tabIndex={s === focus ? 0 : -1}
            className={cls.filter(Boolean).join(" ")}
            aria-pressed={s === from}
            aria-label={`${s}${p ? `, ${SIDE[p.color].toLowerCase()} ${NAME[p.type]}` : ""}${targets.has(s) ? ", can move here" : ""}`}
            onClick={() => choose(s)}
          />
        );
      })}
      {pieces.map((p) => {
        const i = squares.indexOf(p.at);
        return (
          // eslint-disable-next-line @next/next/no-img-element -- twelve small drawings shared by 32 pieces
          <img key={p.id} src={`/halcyon/chess/${p.color}${p.type}.svg`} alt="" draggable={false} className={`hc-man ${p.at === from ? "hc-up" : ""}`} style={{ left: pc(i % 8), top: pc(i >> 3) }} />
        );
      })}
      {promo && (
        <div className="hc-promo" role="group" aria-label="Choose a piece for your pawn">
          {promo.map((m, i) => (
            <button key={m.san} type="button" autoFocus={!i} aria-label={NAME[m.promotion!]} onClick={() => put(m)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- same drawings as the board */}
              <img src={`/halcyon/chess/${m.color}${m.promotion}.svg`} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
