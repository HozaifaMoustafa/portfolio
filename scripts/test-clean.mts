/* Checks the rules of "Clean my file": node --experimental-strip-types scripts/test-clean.mts */
import assert from "node:assert/strict";
import { apply, readDate, readNumber, show, study, type Raw, type Sheet } from "../src/lib/lab/clean.ts";

const csv = (text: string): Sheet => ({ name: "CSV", rows: text.trim().split("\n").map((l) => l.split(",")), csv: true, formats: [], merged: [] });
const book = (rows: Raw[][], merged: Sheet["merged"] = []): Sheet => ({ name: "S", rows, csv: false, formats: [], merged });
const run = (s: Sheet, choices = { done: {}, order: {} }) => apply(study(s), choices);
const col = (c: ReturnType<typeof run>, i: number) => c.rows.map((r) => show(r[i]));

for (const [text, value] of [["1,250.50", 1250.5], ["EGP 200", 200], ["١٬٢٥٠ جنيه", 1250], ["(300)", -300], ["-$5", -5], ["15%", 0.15], ["1e3", 1000]] as const) assert.equal(readNumber(text)?.value, value, text);
for (const text of ["1,25", "12,5", "two", "1-2", "$", "5 kg", "1.2.3", "(5"]) assert.equal(readNumber(text), null, text);
for (const [text, value] of [["24/07/2024", "2024-07-24"], ["07/24/2024", "2024-07-24"], ["5 March 2024", "2024-03-05"], ["٥ مارس ٢٠٢٤", "2024-03-05"], ["2024-01-01T10:00:05", "2024-01-01 10:00:05"], ["1/1/2024 12:30 AM", "2024-01-01 00:30"]] as const) assert.equal(show(readDate(text)!.value), value, text);
for (const text of ["31/02/2024", "2024-13-01", "may 2024", "12345", "1/1/24", "1/1/2024 25:00"]) assert.equal(readDate(text), null, text);

// 03/04 follows the dates that only fit one way. Without any, it is a question and nothing changes until it is answered.
assert.deepEqual(col(run(csv("n,d\n1,03/04/2024\n2,24/07/2024")), 1), ["2024-04-03", "2024-07-24"]);
assert.deepEqual(col(run(csv("n,d\n1,03/04/2024\n2,07/24/2024")), 1), ["2024-03-04", "2024-07-24"]);
const open = csv("n,d\n1,03/04/2024\n2,2024-07-24");
assert.equal(run(open).questions.length, 1);
assert.deepEqual(col(run(open), 1), ["03/04/2024", "2024-07-24"]);
assert.deepEqual(col(run(open, { done: {}, order: { 1: "month" } }), 1), ["2024-03-04", "2024-07-24"]);

// Phones and codes keep their digits.
assert.deepEqual(col(run(csv("phone,x\n01001234567,1\n01001234568,2")), 0), ["01001234567", "01001234568"]);
// Repeated rows go only when an ID says they are copies.
assert.equal(run(csv("order_id,city\n1,Giza\n1,Giza\n2,Giza")).rows.length, 2);
assert.equal(run(csv("city,n\nGiza,5\nGiza,5\nTanta,5")).rows.length, 3);
// Two currencies are never added up.
assert.deepEqual(col(run(csv("n,p\n1,$5\n2,€6")), 1), ["$5", "€6"]);
// The common spelling wins; Arabic spellings wait for a tick.
assert.deepEqual(col(run(csv("n,c\n1,Cairo\n2,Cairo \n3,cairo\n4,Giza")), 1), ["Cairo", "Cairo", "Cairo", "Giza"]);
const arabic = csv("n,c\n1,القاهرة\n2,القاهرة\n3,القاهره\n4,طنطا");
assert.equal(col(run(arabic), 1)[2], "القاهره");
assert.equal(col(run(arabic, { done: { "arabic:1": true }, order: {} }), 1)[2], "القاهرة");
// Unticked means untouched.
assert.deepEqual(col(run(csv("n,c\n1, NA\n2,x"), { done: { "blanks:1": false, "spaces:1": false }, order: {} }), 1), [" NA", "x"]);
// A merged cell fills its own column only. A title and a total row are not data.
const merged = book([["Sales 2024"], [null], ["region", "month", "n"], ["North", "Jan", 5], [null, "Feb", 6], ["South", "Jan", 8], ["Total", null, 19]], [[3, 0, 4, 0]]);
assert.deepEqual(run(merged).rows, [["North", "Jan", 5], ["North", "Feb", 6], ["South", "Jan", 8]]);
// A clean table comes back as it was.
const same = run(csv("id,city,n\n1,Cairo,1.50\n2,Tanta,2.25"));
assert.deepEqual([same.changes, same.notes, same.asTyped[0][2]], [[], [], "1.50"]);
console.log("Clean my file: all rules hold.");
