import Papa from "papaparse";
import { MAX_ROWS, profileRows, type Report } from "./profile";

/* Parses CSV text and profiles it. Used by the worker and by the main-thread fallback. */

export function analyzeText(text: string, fileName: string): Report {
  const clean = text.replace(/^\uFEFF/, "");
  const res = Papa.parse<string[]>(clean, { skipEmptyLines: false, delimitersToGuess: [",", ";", "\t", "|"] });
  let data = res.data;
  // Drop the trailing empty line most files end with.
  while (data.length && data[data.length - 1].length === 1 && data[data.length - 1][0] === "") data = data.slice(0, -1);
  if (data.length === 0) throw new Error("The file is empty.");
  const totalRows = data.length - 1;
  const truncated = totalRows > MAX_ROWS;
  if (truncated) data = data.slice(0, MAX_ROWS + 1);
  const width = data[0].length;
  const badRows = data.slice(1).filter((r) => r.length !== width && !(r.length === 1 && r[0] === "")).length;
  return profileRows(fileName, data, { delimiter: res.meta.delimiter, badRows, truncated, totalRows });
}
