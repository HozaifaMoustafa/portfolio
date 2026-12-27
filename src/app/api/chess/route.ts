import { randomBytes, randomUUID } from "node:crypto";
import { Chess } from "chess.js";
import { z } from "zod";
import { underLimit } from "@/lib/admin-auth";
import { getDb, hasDb } from "@/lib/db";

/*
 * Games between two people, for /halcyon/chess. A game is a list of moves and two secret seat keys; nobody's name is stored.
 * GET ?id=…   (header x-seat) → where the game stands.
 * POST { action: "new" | "join" | "move" | "again" }. Every move is checked here with chess.js, so a game can't be cheated.
 * Games delete themselves three days after the last move (index in src/lib/db.ts).
 */
type Game = { _id: string; white: string; black: string | null; moves: string[]; round: number; updatedAt: Date };

const Id = z.string().regex(/^[\w-]{12}$/);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("new") }),
  z.object({ action: z.literal("join"), id: Id }),
  z.object({ action: z.literal("move"), id: Id, seat: z.uuid(), n: z.number().int().min(0).max(600), san: z.string().max(10) }),
  z.object({ action: z.literal("again"), id: Id, seat: z.uuid(), round: z.number().int().min(0) }),
]);

const no = (error: string, status: number) => Response.json({ error }, { status });
const side = (g: Game, seat: string | null) => (seat && seat === g.white ? "w" : seat && seat === g.black ? "b" : null);
const view = (g: Game, seat: string | null) => ({ moves: g.moves, round: g.round, ready: g.black !== null, you: side(g, seat) });

async function games() {
  if (!hasDb()) return null;
  return (await getDb())?.collection<Game>("games") ?? null;
}

export async function GET(req: Request) {
  const id = Id.safeParse(new URL(req.url).searchParams.get("id"));
  if (!id.success) return no("not-found", 404);
  const col = await games();
  if (!col) return no("off", 503);
  const g = await col.findOne({ _id: id.data });
  return g ? Response.json(view(g, req.headers.get("x-seat")), { headers: { "cache-control": "no-store" } }) : no("not-found", 404);
}

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return no("bad-request", 400);
  const b = body.data;
  const col = await games();
  if (!col) return no("off", 503);

  if (b.action === "new") {
    if (!(await underLimit("chess-new", 20))) return no("too-many", 429);
    const g: Game = { _id: randomBytes(9).toString("base64url"), white: randomUUID(), black: null, moves: [], round: 0, updatedAt: new Date() };
    await col.insertOne(g);
    return Response.json({ id: g._id, seat: g.white, ...view(g, g.white) });
  }

  if (b.action === "join") {
    // The first person to open the link takes the empty seat; everyone after that watches.
    const seat = randomUUID();
    const g = await col.findOneAndUpdate({ _id: b.id, black: null }, { $set: { black: seat, updatedAt: new Date() } }, { returnDocument: "after" });
    if (g) return Response.json({ seat, ...view(g, seat) });
    const full = await col.findOne({ _id: b.id });
    return full ? Response.json({ seat: null, ...view(full, null) }) : no("not-found", 404);
  }

  const g = await col.findOne({ _id: b.id });
  if (!g) return no("not-found", 404);
  const you = side(g, b.seat);
  if (!you) return no("not-yours", 403);
  const board = new Chess();
  for (const m of g.moves) board.move(m);

  if (b.action === "again") {
    // A new round with the colours swapped. If both ask at once, only the first request counts.
    if (!board.isGameOver() || !g.black) return no("not-over", 409);
    await col.updateOne({ _id: g._id, round: b.round }, { $set: { white: g.black, black: g.white, moves: [], round: b.round + 1, updatedAt: new Date() } });
  } else {
    if (g.moves.length !== b.n || board.turn() !== you || board.isGameOver()) return no("not-your-turn", 409);
    let san: string;
    try {
      san = board.move(b.san).san;
    } catch {
      return no("illegal", 400);
    }
    // Only lands if nobody moved in between.
    await col.updateOne({ _id: g._id, moves: { $size: b.n }, round: g.round }, { $push: { moves: san }, $set: { updatedAt: new Date() } });
  }
  const now = await col.findOne({ _id: b.id });
  return now ? Response.json(view(now, b.seat)) : no("not-found", 404);
}
