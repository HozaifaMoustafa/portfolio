import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og/card";

export const alt = "Start a project with Hozaifa Moustafa";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({ eyebrow: "Start a project", title: "Let's build yours, end to end.", subtitle: "Tell me your field and see the closest projects I've built." });
}
