import { Panel } from "@/components/dash/parts";
import TryModel from "./TryModel";

export type ModelScores = {
  reviews: number;
  unhappy: number;
  guessing: number;
  methods: { key: string; name: string; found: number; found_95: number[] }[];
};

/** What each method does, in one plain sentence. */
const HOW: Record<string, string> = {
  blend: "The two below, averaged.",
  words: "Learns a score for each word and pair of words, then adds them up.",
  transformer: "Deep learning that reads the words in order, on top of a small language model.",
  scratch: "The same kind of deep learning, starting from nothing.",
  textblob: "A ready-made list of good and bad words.",
};

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** The part of the dashboard the filters don't touch: try the model, then see how it did against the others. */
export default function ModelSection({ scores, modelSrc }: { scores: ModelScores; modelSrc: string }) {
  const n = (v: number) => v.toLocaleString("en-US");
  const methods = [...scores.methods].sort((a, b) => b.found - a.found);
  const by = (k: string) => pct(methods.find((m) => m.key === k)!.found);
  return (
    <section id="model" aria-labelledby="model-title" className="mt-16 scroll-mt-24 border-t border-line pt-12">
      <h2 id="model-title" className="max-w-[24ch] text-balance font-sans text-[clamp(26px,3.4vw,38px)] font-semibold leading-tight tracking-tight">
        Can a model spot an unhappy buyer?
      </h2>
      <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">
        It learned from all {n(scores.reviews)} reviews which words unhappy buyers use. It counts words and doesn&apos;t understand them, so sarcasm fools it.
      </p>
      <div className="mt-8 grid gap-5">
        <Panel title="Try it" note="What you type stays on this page.">
          <TryModel src={modelSrc} />
        </Panel>

        <Panel title="How five methods did">
          <p className="max-w-[40ch] text-balance font-sans text-[clamp(20px,2.2vw,26px)] font-semibold leading-snug tracking-tight">
            Scoring words found {by("words")} of the unhappy buyers. Deep learning alone found {by("transformer")}.
          </p>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
            Each method read the reviews without the stars and picked the {n(scores.unhappy)} it found most negative. The bar is the share that really were unhappy, and the
            thin line is the range it would likely fall in with other reviews. {n(scores.reviews)} reviews are few for deep learning, and the lead of the first row over the
            second is small enough to be chance.
          </p>
          <ul className="mt-7 grid gap-6 md:gap-5">
            {[...methods, { key: "guess", name: "Picking at random", found: scores.guessing, found_95: [] as number[] }].map((m) => (
              <li key={m.key} className="grid gap-x-8 gap-y-2 md:grid-cols-[20rem_1fr] md:items-center">
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  {HOW[m.key] && <p className="mt-0.5 text-sm leading-snug text-muted">{HOW[m.key]}</p>}
                </div>
                <div className="flex items-center gap-4">
                  <span aria-hidden className="relative block h-3 flex-1">
                    <span className={`absolute inset-y-0 left-0 rounded-r-[4px] ${m.key === "guess" ? "bg-dust" : "bg-feather"}`} style={{ width: pct(m.found) }} />
                    {m.found_95.length > 0 && (
                      <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-starlight outline outline-night" style={{ left: `${m.found_95[0] * 100}%`, width: `${(m.found_95[1] - m.found_95[0]) * 100}%` }} />
                    )}
                  </span>
                  <span className="w-10 text-right font-mono text-sm tabular-nums">{pct(m.found)}</span>
                  {m.found_95.length > 0 && (
                    <span className="sr-only">
                      likely between {pct(m.found_95[0])} and {pct(m.found_95[1])}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </section>
  );
}
