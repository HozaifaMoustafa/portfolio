import type { AR } from "./ar";

/*
 * The student pages in two languages. The English sentence is the key, so the code still reads as English, and
 * TypeScript refuses a sentence that has no Arabic in ar.ts. English is the default; the Arabic text only loads under /ar.
 */
export type Msg = keyof typeof AR;
export type T = {
  (en: Msg, ...values: (string | number)[]): string;
  /** For text that comes from elsewhere (a server answer, a tool's name): Arabic if there is one, or as it is. */
  any: (text: string) => string;
  ar: boolean;
};

const fill = (s: string, values: (string | number)[]) => s.replace(/\{(\d)\}/g, (_, i) => String(values[Number(i)] ?? ""));

export const en: T = Object.assign((s: Msg, ...values: (string | number)[]) => fill(s, values), { any: (s: string) => s, ar: false });

export function arabic(dict: Record<string, string>): T {
  const any = (s: string): string => {
    const member = s.match(/^Member (\d+): (.*)$/);
    return member ? `العضو ${member[1]}: ${any(member[2])}` : (dict[s] ?? s);
  };
  return Object.assign((s: Msg, ...values: (string | number)[]) => fill(dict[s], values), { any, ar: true });
}
