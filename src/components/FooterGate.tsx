"use client";

import { usePathname } from "next/navigation";

/** Shows the site footer everywhere except the admin pages and /halcyon, which is its own world. */
export default function FooterGate({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "";
  return /^\/(admin|halcyon)(\/|$)/.test(path) ? null : children;
}
