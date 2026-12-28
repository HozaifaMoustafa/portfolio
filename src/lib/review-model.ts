/*
 * The small word model from the amazon-review-sentiment repo, run in the browser.
 * Same steps as scikit-learn's TfidfVectorizer (words and pairs, sublinear counts, L2) and a logistic regression;
 * the repo has a test that this recipe matches Python.
 */
export type ReviewModel = { bias: number; words: Record<string, [idf: number, weight: number]> };

export type Reading = {
  /** Above 0 reads like an unhappy buyer, below 0 like a happy one. */
  score: number;
  /** Words and pairs the model knows, strongest push first. */
  pushes: { word: string; push: number }[];
};

export function readReview(text: string, m: ReviewModel): Reading {
  const words = text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) ?? [];
  const counts = new Map<string, number>();
  const add = (g: string) => Object.hasOwn(m.words, g) && counts.set(g, (counts.get(g) ?? 0) + 1);
  words.forEach((w, i) => {
    add(w);
    if (i) add(`${words[i - 1]} ${w}`);
  });
  const v = [...counts].map(([word, n]) => ({ word, x: (1 + Math.log(n)) * m.words[word][0] }));
  const norm = Math.hypot(...v.map((t) => t.x)) || 1;
  const pushes = v.map(({ word, x }) => ({ word, push: (x / norm) * m.words[word][1] })).sort((a, b) => Math.abs(b.push) - Math.abs(a.push));
  return { score: m.bias + pushes.reduce((s, p) => s + p.push, 0), pushes };
}
