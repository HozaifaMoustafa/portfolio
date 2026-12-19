/// <reference lib="webworker" />
import { analyzeText } from "./analyze";

/* Runs the CSV profiler off the main thread so big files don't freeze the page. Nothing leaves the browser. */

self.onmessage = async (e: MessageEvent<{ file: File }>) => {
  try {
    const text = await e.data.file.text();
    self.postMessage({ ok: true, report: analyzeText(text, e.data.file.name) });
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : "Couldn't read the file." });
  }
};
