"use client";

import { useState } from "react";
import Image from "next/image";
import { useT } from "@/components/lang";
import { EMBED_LABEL, type EmbedKind } from "@/content/showcase";

/*
 * Click to load: a dashboard iframe pulls megabytes of script from another site, so it only loads
 * when the visitor asks for it. The iframe is sandboxed; `src` has already been checked by embedSrc().
 */
export default function Embed({ kind, src, title, cover }: { kind: EmbedKind; src: string; title: string; cover?: string }) {
  const t = useT();
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-night-deep">
      {on ? (
        <iframe
          src={src}
          title={`${title}: ${EMBED_LABEL[kind]}`}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
        />
      ) : (
        <button
          type="button"
          onClick={() => setOn(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
        >
          {cover && <Image src={cover} alt="" fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover opacity-40" unoptimized={cover.startsWith("/showcase/media/")} />}
          <span className="relative rounded-full border border-line bg-night/80 px-6 py-3 text-sm font-medium text-starlight transition-colors group-hover:border-feather group-hover:text-feather-soft">
            {t("Load the live {0}", t.any(EMBED_LABEL[kind]))}
          </span>
          <span className="relative text-xs text-muted">{t("Opens an interactive view from another site")}</span>
        </button>
      )}
    </div>
  );
}
