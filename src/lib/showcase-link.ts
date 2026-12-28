import { embedSrc, type EmbedKind } from "@/content/showcase";

const EMBED_KINDS: EmbedKind[] = ["powerbi", "tableau", "looker", "streamlit", "hf"];

/** Which embeddable service a share link belongs to, and the address to put in the frame. */
export function detectEmbed(link: string): { kind: EmbedKind; src: string } | undefined {
  for (const kind of EMBED_KINDS) {
    const src = embedSrc(kind, link);
    if (src) return { kind, src };
  }
  return undefined;
}
