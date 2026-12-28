"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A page of this site (public/dashboards/*) shown inside a case study.
 * The frame grows with its content, so the reader scrolls one page, never a box inside a page.
 * The page itself hides its own title and margins when it is framed (see scripts/sync-taxi-dashboard.sh).
 */
export default function LiveEmbed({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let watch: ResizeObserver | undefined;
    const fit = () => {
      const doc = el.contentDocument;
      // Before the lazy load starts the frame holds an empty about:blank page.
      if (!doc?.body || doc.URL === "about:blank") return;
      watch?.disconnect();
      watch = new ResizeObserver(() => setHeight(Math.ceil(doc.body.getBoundingClientRect().height)));
      watch.observe(doc.body);
    };
    el.addEventListener("load", fit);
    if (el.contentDocument?.readyState === "complete") fit();
    return () => {
      el.removeEventListener("load", fit);
      watch?.disconnect();
    };
  }, []);

  // The dashboard is drawn for the night: on the light theme it sits in its own dark panel.
  return (
    <div className="light-panel">
      <iframe
        ref={frame}
        src={src}
        title={title}
        loading="lazy"
        style={height ? { height } : undefined}
        className="block h-[2980px] w-full border-0 lg:h-[2415px]"
      />
    </div>
  );
}
