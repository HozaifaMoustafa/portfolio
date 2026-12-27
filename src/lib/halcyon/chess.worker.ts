import { bestMove, type Level } from "./chess-engine";

self.onmessage = (e: MessageEvent<{ id: number; fen: string; level: Level }>) => {
  self.postMessage({ id: e.data.id, move: bestMove(e.data.fen, e.data.level) });
};
