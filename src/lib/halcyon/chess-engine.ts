import { Chess, type Move } from "chess.js";

/*
 * A small chess player: alpha-beta search with a capture search at the end, deepening until its depth or time runs out.
 * Rules come from chess.js. Scores are in centipawns, from the side to move's point of view.
 */
export type Level = "easy" | "medium" | "hard";
const LIMIT = { easy: { depth: 1, ms: 300 }, medium: { depth: 2, ms: 900 }, hard: { depth: 6, ms: 2600 } } as const;
const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 } as const;
type Kind = keyof typeof VALUE;

/** How good a square is for a piece: pawns want to advance, minor pieces want the centre, the king wants a corner. */
function place(kind: Kind, sq: string, white: boolean) {
  const f = sq.charCodeAt(0) - 97;
  const r = white ? Number(sq[1]) - 1 : 8 - Number(sq[1]);
  const mid = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5));
  if (kind === "p") return r * r * 1.6 + (f > 1 && f < 6 && r > 1 ? 14 : 0);
  if (kind === "n") return mid * 14 - 20;
  if (kind === "b") return mid * 8 - (r === 0 ? 10 : 0);
  if (kind === "r") return r === 6 ? 18 : f === 3 || f === 4 ? 6 : 0;
  if (kind === "q") return mid * 3;
  return r === 0 && (f < 3 || f === 6) ? 28 : -r * 14;
}

/** What a move gains for the side playing it. */
function gain(m: Move) {
  const w = m.color === "w";
  let g = place((m.promotion ?? m.piece) as Kind, m.to, w) - place(m.piece as Kind, m.from, w);
  if (m.captured) g += VALUE[m.captured as Kind] + place(m.captured as Kind, m.to, !w);
  if (m.promotion) g += VALUE[m.promotion as Kind] - VALUE.p;
  if (m.isKingsideCastle() || m.isQueensideCastle()) g += 30;
  return g;
}

function balance(game: Chess) {
  let s = 0;
  for (const row of game.board()) for (const p of row) if (p) s += (p.color === game.turn() ? 1 : -1) * (VALUE[p.type] + place(p.type, p.square, p.color === "w"));
  return s;
}

const MATE = 100000;
class OutOfTime extends Error {}

export function bestMove(fen: string, level: Level): string | null {
  const game = new Chess(fen);
  const { depth: max, ms } = LIMIT[level];
  const end = Date.now() + ms;
  const sorted = (ms_: Move[]) => ms_.map((m) => ({ m, g: gain(m) })).sort((a, b) => b.g - a.g);

  const search = (depth: number, alpha: number, beta: number, score: number, ply: number): number => {
    if (Date.now() > end) throw new OutOfTime();
    let moves = game.moves({ verbose: true });
    if (!moves.length) return game.isCheck() ? -MATE + ply : 0;
    if (ply && (game.isInsufficientMaterial() || game.isThreefoldRepetition())) return 0;
    if (depth <= 0) {
      if (score >= beta) return score; // standing still is already good enough
      alpha = Math.max(alpha, score);
      moves = depth <= -4 ? [] : moves.filter((m) => m.captured || m.promotion);
    }
    let best = depth <= 0 ? score : -Infinity;
    for (const { m, g } of sorted(moves)) {
      game.move(m);
      let v: number;
      try {
        v = -search(depth - 1, -beta, -alpha, -(score + g), ply + 1);
      } finally {
        game.undo();
      }
      best = Math.max(best, v);
      alpha = Math.max(alpha, v);
      if (alpha >= beta) break;
    }
    return best;
  };

  let list = sorted(game.moves({ verbose: true }));
  if (!list.length) return null;
  const start = balance(game);
  // The easy player often picks a move without thinking.
  if (level === "easy" && Math.random() < 0.35) return list[Math.floor(Math.random() * list.length)].m.san;
  let pick = list[0].m.san;
  for (let d = 1; d <= max; d++) {
    const scored: { m: Move; g: number; v: number }[] = [];
    let alpha = -Infinity;
    try {
      for (const { m, g } of list) {
        game.move(m);
        let v: number;
        try {
          v = -search(d - 1, -Infinity, -alpha, -(start + g), 1);
        } finally {
          game.undo();
        }
        scored.push({ m, g, v });
        alpha = Math.max(alpha, v);
      }
    } catch (e) {
      if (!(e instanceof OutOfTime)) throw e;
      break;
    }
    scored.sort((a, b) => b.v - a.v);
    pick = scored[0].m.san;
    if (scored[0].v > MATE - 100) break;
    list = scored;
  }
  return pick;
}
