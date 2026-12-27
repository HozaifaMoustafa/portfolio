"use client";

import { Chess, type Color } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Level } from "@/lib/halcyon/chess-engine";
import ChessBoard, { SIDE } from "./ChessBoard";

type Mode = "computer" | "beside" | "link";
type Remote = { moves: string[]; round: number; ready: boolean; you: Color | null };
type Seat = { id: string; seat: string | null };

const LEVELS: { id: Level; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];
const OOPS: Record<string, string> = {
  off: "Games by link aren't switched on right now. You can still play here.",
  "too-many": "That's a lot of new games. Try again in an hour.",
  "not-found": "This game has ended. Games are kept for three days after the last move.",
};
const NONE: string[] = [];
const other = (c: Color): Color => (c === "w" ? "b" : "w");

async function call<T>(body: object): Promise<T> {
  const r = await fetch("/api/chess", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "failed");
  return d;
}

function Taken({ game, by }: { game: Chess; by: Color }) {
  const list = game.history({ verbose: true }).filter((m) => m.captured && m.color === by).map((m) => m.captured!);
  return (
    <div className="hc-taken" aria-hidden>
      {list.sort((a, b) => "pnbrq".indexOf(a) - "pnbrq".indexOf(b)).map((t, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- same drawings as the board
        <img key={i} src={`/halcyon/chess/${other(by)}${t}.svg`} alt="" />
      ))}
    </div>
  );
}

export default function ChessTable({ online }: { online: boolean }) {
  const [mode, setMode] = useState<Mode>("computer");
  const [moves, setMoves] = useState<string[]>([]);
  const [level, setLevel] = useState<Level>("medium");
  const [seat, setSeat] = useState<Seat | null>(null);
  const [far, setFar] = useState<Remote | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const worker = useRef<Worker | null>(null);
  const ask = useRef(0);

  const list = mode === "link" ? (far?.moves ?? NONE) : moves;
  const game = useMemo(() => {
    const g = new Chess();
    for (const m of list) g.move(m);
    return g;
  }, [list]);
  const over = game.isGameOver();
  const turn = game.turn();
  const me: Color | null = mode === "link" ? (far?.you ?? null) : mode === "beside" ? turn : "w";
  const thinking = mode === "computer" && turn === "b" && !over;
  const waiting = mode === "link" && !!far && (!far.ready || over || turn !== far.you);

  /* the computer */
  useEffect(() => {
    const w = new Worker(new URL("../../lib/halcyon/chess.worker.ts", import.meta.url), { type: "module" });
    w.onerror = () => setError("The computer player couldn't start in this browser. Reload the page to try again.");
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
      if (e.data.id === id && move) wait = window.setTimeout(() => setMoves((m) => [...m, move]), Math.max(0, 700 - (performance.now() - asked)));
    };
    w.addEventListener("message", answer);
    w.postMessage({ id, fen: game.fen(), level });
    return () => {
      w.removeEventListener("message", answer);
      clearTimeout(wait);
    };
  }, [thinking, game, level]);

  /* a friend by link */
  const refresh = useCallback(async (s: Seat) => {
    const r = await fetch(`/api/chess?id=${s.id}`, { headers: s.seat ? { "x-seat": s.seat } : {}, cache: "no-store" });
    if (r.status === 404) throw new Error("not-found");
    if (!r.ok) return;
    const d: Remote = await r.json();
    // Keep the same object when nothing changed; never step back behind a move that is already on the board.
    setFar((old) => (old && old.round === d.round && old.ready === d.ready && old.you === d.you && old.moves.length >= d.moves.length ? old : d));
  }, []);

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("game");
    if (!id) return;
    let live = true;
    (async () => {
      try {
        const kept = localStorage.getItem(`hc-chess-${id}`);
        const s: Seat = kept ? { id, seat: kept } : { id, seat: (await call<{ seat: string | null }>({ action: "join", id })).seat };
        if (s.seat) localStorage.setItem(`hc-chess-${id}`, s.seat);
        if (!live) return;
        setMode("link");
        setSeat(s);
        await refresh(s);
      } catch (e) {
        if (!live) return;
        setMode("computer");
        setSeat(null);
        setError(OOPS[(e as Error).message] ?? "Couldn't open that game. Check your connection and reload.");
      }
    })();
    return () => {
      live = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (!waiting || !seat) return;
    let timer = 0;
    let tries = 0;
    const loop = async () => {
      if (!document.hidden) {
        tries++;
        try {
          await refresh(seat);
        } catch (e) {
          if ((e as Error).message === "not-found") return setError(OOPS["not-found"]);
        }
      }
      // Quick at first, calmer when the other player takes their time.
      timer = window.setTimeout(loop, tries < 40 ? 1500 : 4000);
    };
    timer = window.setTimeout(loop, 1200);
    return () => clearTimeout(timer);
  }, [waiting, seat, refresh]);

  async function invite() {
    setBusy(true);
    setError("");
    try {
      const d = await call<Remote & { id: string; seat: string }>({ action: "new" });
      localStorage.setItem(`hc-chess-${d.id}`, d.seat);
      history.replaceState(null, "", `?game=${d.id}`);
      setFar({ moves: d.moves, round: d.round, ready: d.ready, you: d.you });
      setSeat({ id: d.id, seat: d.seat });
      setMode("link");
    } catch (e) {
      setError(OOPS[(e as Error).message] ?? "Couldn't start the game. Check your connection and try again.");
    }
    setBusy(false);
  }

  async function play(san: string) {
    setError("");
    if (mode !== "link") return setMoves([...moves, san]);
    if (!far || !seat?.seat) return;
    const before = far;
    setFar({ ...far, moves: [...far.moves, san] }); // show it at once, then let the server confirm
    try {
      setFar(await call<Remote>({ action: "move", id: seat.id, seat: seat.seat, n: before.moves.length, san }));
    } catch {
      setFar(before);
      setError("That move didn't reach the other side. Try it again.");
    }
  }

  function local(m: Mode) {
    setMode(m);
    setMoves([]);
    setSeat(null);
    setFar(null);
    setError("");
    setCopied(false);
    history.replaceState(null, "", location.pathname);
  }

  const link = seat ? `${typeof location === "undefined" ? "" : location.origin}/halcyon/chess?game=${seat.id}` : "";
  const last = game.history().at(-1);
  const watching = mode === "link" && !!far && !far.you;
  let status: string;
  if (mode === "link" && !far) status = "Opening the game.";
  else if (game.isCheckmate()) {
    const won = other(turn);
    status = mode === "beside" || watching ? `Checkmate. ${SIDE[won]} wins.` : won === me ? "Checkmate. You are the champ." : "Checkmate. The champ is still out there.";
  } else if (over) status = game.isStalemate() ? "Stalemate. Nobody wins this one." : "A draw.";
  else if (mode === "link" && !far!.ready) status = "Waiting for your friend.";
  else if (mode === "beside" || watching) status = `${SIDE[turn]} to move${game.isCheck() ? ", in check" : ""}.`;
  else if (turn === me) status = game.isCheck() ? "Check. Your move." : "Your move.";
  else status = mode === "computer" ? "Red is thinking." : "Your friend is thinking.";

  const view: Color = mode === "link" && far?.you === "b" ? "b" : "w";
  return (
    <div className="hc-table">
      <div className="hc-boardside">
        <Taken game={game} by={other(view)} />
        <ChessBoard key={`${mode}${far?.round ?? 0}`} game={game} view={view} can={over || error === OOPS["not-found"] || (mode === "link" && !far?.ready) ? null : me} onMove={play} />
        <Taken game={game} by={view} />
      </div>
      <div className="hc-side">
        <h1>Waiting for the champ</h1>
        <p className="hc-status" role="status">
          {status}
          {last && <span>Last move: {last}</span>}
        </p>
        {error && <p className="hc-oops" role="alert">{error}</p>}
        {mode === "link" && far && (
          <p className="hc-note">{watching ? "Both seats are taken, so you're watching this one." : `You play ${far.you === "w" ? "white" : "red"}.`}</p>
        )}
        {mode === "link" && far && !far.ready && far.you && (
          <div className="hc-invite">
            <label htmlFor="hc-link">Send this link to one friend. The first person to open it plays you.</label>
            <input id="hc-link" readOnly value={link} onFocus={(e) => e.target.select()} />
            <button
              type="button"
              className="hc-btn"
              onClick={async () => {
                try {
                  if (matchMedia("(pointer: coarse)").matches && navigator.share) await navigator.share({ title: "Play me at chess", url: link });
                  else {
                    await navigator.clipboard.writeText(link);
                    setCopied(true);
                  }
                } catch {}
              }}
            >
              {copied ? "Link copied" : "Share the link"}
            </button>
          </div>
        )}
        <fieldset className="hc-choice">
          <legend>Play against</legend>
          {([["computer", "The computer"], ["beside", "Someone beside you"], ["link", "A friend by link"]] as const).map(([m, label]) => (
            <label key={m}>
              <input type="radio" name="mode" checked={mode === m} disabled={busy || (m === "link" && !online)} onChange={() => (m === "link" ? void invite() : local(m))} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        {mode === "computer" && (
          <fieldset className="hc-choice hc-inline">
            <legend>How strong</legend>
            {LEVELS.map((l) => (
              <label key={l.id}>
                <input type="radio" name="level" checked={level === l.id} onChange={() => setLevel(l.id)} />
                <span>{l.label}</span>
              </label>
            ))}
          </fieldset>
        )}
        <div className="hc-acts">
          {mode === "link" ? (
            over && far?.you && (
              <button type="button" className="hc-btn" onClick={() => seat && call<Remote>({ action: "again", id: seat.id, seat: seat.seat, round: far.round }).then(setFar, () => setError("Couldn't start again. Try once more."))}>
                Play again, colours swapped
              </button>
            )
          ) : (
            <>
              <button type="button" className="hc-btn" onClick={() => setMoves([])}>New game</button>
              <button type="button" className="hc-btn hc-quiet" disabled={!moves.length || thinking} onClick={() => setMoves(moves.slice(0, mode === "computer" && turn === "w" ? -2 : -1))}>
                Take back
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
