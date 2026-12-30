"use client";

import type { ReactNode } from "react";
import { LangContext } from "@/components/lang";
import { AR, AR_ANSWERS } from "@/lib/ar";
import { arabic } from "@/lib/i18n";

const t = arabic({ ...AR, ...AR_ANSWERS });

export default function Arabic({ children }: { children: ReactNode }) {
  return <LangContext.Provider value={t}>{children}</LangContext.Provider>;
}
