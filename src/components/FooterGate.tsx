"use client";

import { usePathname } from "next/navigation";

/** Shows the site footer everywhere except the admin pages. */
export default function FooterGate({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "";
  return path.startsWith("/admin") ? null : children;
}
