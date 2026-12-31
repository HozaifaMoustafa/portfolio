"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LINKS, isCurrent } from "@/components/nav/links";

/**
 * The desktop links as a small constellation. Each link has a star; pointing at one draws the thread to it
 * from the page you are on, star by star. On a page that isn't in the row, it starts from the first link you touch.
 */
export function StarLinks({ path }: { path: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [xs, setXs] = useState<number[]>([]);
  const [target, setTarget] = useState(-1);
  const [first, setFirst] = useState(-1);
  const here = LINKS.findIndex((l) => isCurrent(path, l.href));

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => setXs(Array.from(el.children, (li) => (li as HTMLElement).offsetLeft + (li as HTMLElement).offsetWidth / 2));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const from = here >= 0 ? here : first;
  const point = (i: number) => {
    setTarget(i);
    setFirst((f) => (f < 0 ? i : f));
  };
  const leave = () => {
    setTarget(-1);
    setFirst(-1);
  };

  return (
    <div className="relative" onPointerLeave={leave} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && leave()}>
      <ul ref={row} className="flex items-center">
        {LINKS.map((l, i) => {
          const lit = i === from || i === target;
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={i === here ? "page" : undefined}
                onPointerEnter={() => point(i)}
                onFocus={() => point(i)}
                className={`relative inline-flex min-h-11 items-center px-3 pb-1.5 text-sm transition-colors lg:px-4 ${
                  lit ? "text-starlight" : "text-muted"
                }`}
              >
                {l.label}
                <span className="absolute inset-x-0 bottom-1 flex justify-center" style={{ transform: `translateY(${l.y}px)` }} aria-hidden>
                  <span
                    className={`size-1.5 rounded-full transition-[transform,background-color] duration-300 ease-out motion-reduce:transition-none ${
                      lit ? "bg-feather-soft" : "scale-50 bg-dust"
                    }`}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {xs.length === LINKS.length
        ? LINKS.slice(1).map((l, i) => {
            // The thread from star i to star i + 1.
            const dx = xs[i + 1] - xs[i];
            const dy = l.y - LINKS[i].y;
            const right = target > from;
            const on = target >= 0 && from >= 0 && i >= Math.min(from, target) && i < Math.max(from, target);
            const step = right ? i - from : from - 1 - i;
            return (
              <span
                key={l.href}
                aria-hidden
                className="pointer-events-none absolute left-0 h-px origin-left"
                style={{
                  bottom: 6.5,
                  width: Math.hypot(dx, dy),
                  transform: `translate(${xs[i]}px, ${LINKS[i].y}px) rotate(${Math.atan2(dy, dx)}rad)`,
                }}
              >
                <span
                  className="block h-full bg-feather-soft transition-transform duration-200 ease-out motion-reduce:transition-none"
                  style={{
                    transform: `scaleX(${on ? 1 : 0})`,
                    transformOrigin: right ? "left" : "right",
                    transitionDelay: on ? `${step * 90}ms` : "0ms",
                  }}
                />
              </span>
            );
          })
        : null}
    </div>
  );
}

// The current path is runtime data, so it sits behind Suspense: the prerendered shell shows the links without
// the lit star, and the star streams in. Reading it outside Suspense broke page revalidation.
export function CurrentStarLinks() {
  return <StarLinks path={usePathname() ?? ""} />;
}
