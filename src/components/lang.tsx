"use client";

import { createContext, useContext } from "react";
import { en, type T } from "@/lib/i18n";

export const LangContext = createContext<T>(en);
export const useT = () => useContext(LangContext);

/** To the same page in the other language. Keeps what is after the #: a team's edit link has its secret there. */
export function LangSwitch({ to }: { to: string }) {
  const ar = to.startsWith("/ar/");
  return (
    <a
      href={to}
      lang={ar ? "ar" : "en"}
      hrefLang={ar ? "ar" : "en"}
      onClick={(e) => {
        e.currentTarget.href = to + window.location.hash;
      }}
      className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-base text-muted transition-colors hover:border-feather hover:text-starlight"
    >
      {ar ? "العربية" : "English"}
    </a>
  );
}
