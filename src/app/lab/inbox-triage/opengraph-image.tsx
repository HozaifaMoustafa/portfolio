import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Inbox triage";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Lab · free tool", title: "Empty your head, then pick five.", subtitle: "Do it, not now, or drop it on purpose. Five commitments at most." });
}
