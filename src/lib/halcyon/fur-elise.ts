/*
 * The opening of Beethoven's "Für Elise" (WoO 59, public domain), written out by hand: [note, sixteenths].
 * "-" is a rest. The piece is in 3/8, so each bar adds up to 6; the first bar is the two-note pickup.
 */
type Part = string;
const A: [Part, Part][] = [
  ["E5 1 D#5 1", "- 2"],
  ["E5 1 D#5 1 E5 1 B4 1 D5 1 C5 1", "- 6"],
  ["A4 3 C4 1 E4 1 A4 1", "A2 1 E3 1 A3 1 - 3"],
  ["B4 3 E4 1 G#4 1 B4 1", "E2 1 E3 1 G#3 1 - 3"],
  ["C5 3 E4 1 E5 1 D#5 1", "A2 1 E3 1 A3 1 - 3"],
  ["E5 1 D#5 1 E5 1 B4 1 D5 1 C5 1", "- 6"],
  ["A4 3 C4 1 E4 1 A4 1", "A2 1 E3 1 A3 1 - 3"],
  ["B4 3 E4 1 C5 1 B4 1", "E2 1 E3 1 G#3 1 - 3"],
];
const END_1: [Part, Part][] = [["A4 4", "A2 1 E3 1 A3 1 - 1"]];
const END_2: [Part, Part][] = [["A4 3 B4 1 C5 1 D5 1", "A2 1 E3 1 A3 1 - 3"]];
const B: [Part, Part][] = [
  ["E5 3 G4 1 F5 1 E5 1", "C3 1 G3 1 C4 1 - 3"],
  ["D5 3 F4 1 E5 1 D5 1", "G2 1 G3 1 B3 1 - 3"],
  ["C5 3 E4 1 D5 1 C5 1", "A2 1 E3 1 A3 1 - 3"],
  ["B4 3 E4 1 E5 2", "E2 1 E3 1 - 4"],
  ["E5 2 E6 2 D#5 2", "- 6"],
  ["E5 2 D#5 1 E5 1 D#5 1 E5 1", "- 6"],
];
const LAST_BAR: [Part, Part][] = [["A4 8", "A2 1 E3 1 A3 1 - 5"]];
// The first strain twice, then the middle and its return twice, as printed.
const BARS = [...A, ...END_1, ...A, ...END_2, ...B, ...A.slice(1), ...END_2, ...B, ...A.slice(1), ...LAST_BAR];

const STEP: Record<string, number> = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
export type Note = { midi: number; at: number; len: number; left: boolean };

function read(part: Part, at: number, left: boolean, out: Note[]) {
  const t = part.split(" ");
  for (let i = 0; i < t.length; i += 2) {
    const len = Number(t[i + 1]);
    if (t[i] !== "-") out.push({ midi: STEP[t[i].slice(0, -1)] + 12 * (Number(t[i].slice(-1)) + 1), at, len, left });
    at += len;
  }
  return at;
}

export const FUR_ELISE: Note[] = (() => {
  const out: Note[] = [];
  let at = 0;
  for (const [r, l] of BARS) {
    const a = read(r, at, false, out);
    const b = read(l, at, true, out);
    if (a !== b) throw new Error(`Für Elise: hands disagree at ${at}`);
    at = a;
  }
  return out.sort((x, y) => x.at - y.at);
})();
