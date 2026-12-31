/*
 * Every project as a constellation. A figure comes from the project's own mark or subject: the cab, the TV set,
 * Wikipedia's W, UpHeal's rising arrow. Points are on a 100 x 100 grid, `lines` join them in the order they are
 * drawn, `bright` are the large stars.
 */
export type Figure = { points: [number, number][]; lines: [number, number][]; bright: number[] };

/** One line through the points, in order: chain(0, 1, 2) is 0-1, 1-2. */
const chain = (...ids: number[]) => ids.slice(1).map((b, i) => [ids[i], b] as [number, number]);

const clock = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return [Math.round(50 + 48 * Math.sin(a)), Math.round(50 - 48 * Math.cos(a))] as [number, number];
});

export const FIGURES: Record<string, Figure> = {
  // A cab: two wheels and the light on the roof.
  "nyc-taxi-weather": {
    points: [[0, 74], [4, 54], [26, 50], [38, 28], [68, 28], [82, 50], [100, 56], [100, 74], [25, 78], [77, 78], [53, 14]],
    lines: chain(8, 0, 1, 2, 3, 10, 4, 5, 6, 7, 9, 8),
    bright: [8, 9, 10],
  },
  // A TV set with its aerial.
  "stc-tv": {
    points: [[0, 26], [50, 26], [100, 26], [100, 84], [0, 84], [30, 2], [70, 2]],
    lines: [...chain(5, 1, 6), ...chain(1, 2, 3, 4, 0, 1)],
    bright: [1, 3, 4],
  },
  "live-wiki-edits": {
    points: [[0, 14], [26, 86], [50, 34], [74, 86], [100, 14]],
    lines: chain(0, 1, 2, 3, 4),
    bright: [0, 2, 4],
  },
  // The person and the rising arrow of UpHeal's logo.
  "upheal-rag": {
    points: [[0, 74], [22, 94], [50, 96], [72, 78], [84, 46], [90, 4], [72, 24], [100, 28], [44, 32]],
    lines: [...chain(0, 1, 2, 3, 4, 5), ...chain(6, 5, 7)],
    bright: [0, 5, 8],
  },
  // A phone and its button.
  "samsung-reviews": {
    points: [[22, 0], [78, 0], [78, 100], [22, 100], [50, 84]],
    lines: chain(0, 1, 2, 3, 0),
    bright: [0, 2, 4],
  },
  // The greenhouse of its mark.
  "eden-iss": {
    points: [[4, 42], [50, 4], [96, 42], [96, 96], [66, 96], [66, 68], [50, 58], [34, 68], [34, 96], [4, 96]],
    lines: [...chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0), ...chain(0, 2)],
    bright: [1, 6, 9],
  },
  // The P of its mark, with the yellow centre.
  "personal-os": {
    points: [[18, 100], [18, 38], [30, 12], [54, 2], [80, 14], [90, 40], [78, 66], [52, 76], [54, 38]],
    lines: chain(0, 1, 2, 3, 4, 5, 6, 7),
    bright: [0, 3, 8],
  },
  // Two braces around the text.
  "resume-latex": {
    points: [[30, 2], [16, 14], [16, 38], [2, 50], [16, 62], [16, 86], [30, 98], [70, 2], [84, 14], [84, 38], [98, 50], [84, 62], [84, 86], [70, 98], [38, 40], [62, 40], [38, 60], [54, 60]],
    lines: [...chain(0, 1, 2, 3, 4, 5, 6), ...chain(7, 8, 9, 10, 11, 12, 13), ...chain(14, 15), ...chain(16, 17)],
    bright: [3, 10],
  },
  // Hours and pay: a clock.
  paytrack: {
    points: [...clock, [50, 50], [50, 20], [72, 62]],
    lines: [...chain(0, 1, 2, 3, 4, 5, 6, 7, 0), ...chain(9, 8, 10)],
    bright: [0, 8],
  },
  // A page and the signal it sends.
  "media-monitoring": {
    points: [[0, 8], [44, 8], [44, 92], [0, 92], [14, 38], [30, 38], [14, 60], [28, 60], [62, 32], [70, 50], [62, 68], [82, 14], [98, 50], [82, 86]],
    lines: [...chain(0, 1, 2, 3, 0), ...chain(4, 5), ...chain(6, 7), ...chain(8, 9, 10), ...chain(11, 12, 13)],
    bright: [0, 2, 12],
  },
};
