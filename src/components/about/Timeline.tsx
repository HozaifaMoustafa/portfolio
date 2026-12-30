import Image from "next/image";
import Link from "next/link";
import ThemeLogo, { type LogoFile } from "@/components/ThemeLogo";
import type { Role } from "@/content/about";

/** A logo next to its role; decorative, since the name is right beside it. A wide wordmark and a round seal get the same visual area. */
function RoleLogo({ logo }: { logo: LogoFile }) {
  const width = Math.min(112, Math.sqrt(3800 * (logo.width / logo.height)));
  return (
    <span className="flex h-[72px] w-28 items-center justify-center">
      <ThemeLogo logo={logo} style={{ width: Math.round(width), height: "auto" }} className="light-blend" />
    </span>
  );
}

export default function Timeline({ items, more = "Read the case study" }: { items: Role[]; more?: string }) {
  return (
    <ol className="border-t border-line">
      {items.map((r) => (
        <li key={r.where + r.when} className="grid gap-x-8 gap-y-1 border-b border-line py-6 md:grid-cols-[180px_1fr]">
          <p className="text-sm text-dim md:pt-1">{r.when}</p>
          <div>
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="font-serif text-xl font-semibold tracking-tight">{r.where}</p>
                <p className="mt-0.5 text-sm text-muted">{r.role}</p>
              </div>
              {r.logos && (
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  {r.logos.map((l) => (
                    <RoleLogo key={l.src} logo={l} />
                  ))}
                </div>
              )}
            </div>
            {r.note && <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted">{r.note}</p>}
            {r.photo && (
              <figure className="mt-5" style={{ maxWidth: Math.min(440, r.photo.width) }}>
                <Image src={r.photo.src} alt={r.photo.alt} width={r.photo.width} height={r.photo.height} sizes="(min-width: 640px) 440px, 90vw" className="h-auto w-full rounded-xl border border-line" />
                <figcaption className="mt-2 text-sm leading-relaxed text-dim">{r.photo.caption}</figcaption>
              </figure>
            )}
            {r.href && (
              <Link href={r.href} className="mt-3 inline-block text-sm font-medium text-feather-soft hover:underline">
                {more} <span aria-hidden>→</span>
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
