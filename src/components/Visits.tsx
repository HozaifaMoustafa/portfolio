"use client";

import { Analytics } from "@vercel/analytics/next";

/* Counts visits with Vercel Web Analytics: no cookies. Private pages are left out, and so is what people type into an address. */
export default function Visits() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        if (/^\/(admin|(ar\/)?showcase\/edit|subscribe)(\/|$)/.test(url.pathname)) return null;
        for (const key of [...url.searchParams.keys()]) if (!key.startsWith("utm_")) url.searchParams.delete(key);
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
