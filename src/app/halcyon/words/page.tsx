import type { Metadata } from "next";
import World from "@/components/halcyon/World";
import { LINES } from "@/content/halcyon";

export const metadata: Metadata = {
  title: "Words",
  description: "Lines written by Hozaifa Moustafa in Arabic and English, each marked with the language it was born in.",
  alternates: { canonical: "/halcyon/words" },
  ...(LINES.length ? {} : { robots: { index: false } }),
};

const NAME = { ar: "Arabic", en: "English" } as const;

export default function WordsPage() {
  return (
    <World id="words" title="Words" intro={LINES.length ? "Lines I wrote, mostly in Arabic. Each one says which language it was born in, because a translation never carries all of the poetry." : "The first lines are on their way."}>
      <ul className="hc-lines">
        {LINES.map((l) => {
          const other = l.original === "ar" ? "en" : "ar";
          return (
            <li key={l.id}>
              <blockquote lang={l.original} dir={l.original === "ar" ? "rtl" : "ltr"}>{l[l.original]}</blockquote>
              <p className="hc-born">Written in {NAME[l.original]}</p>
              {l[other] && (
                <>
                  <p className="hc-trans" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>{l[other]}</p>
                  <p className="hc-born">Translated into {NAME[other]}</p>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </World>
  );
}
