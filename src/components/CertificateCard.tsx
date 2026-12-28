import Image from "next/image";
import Link from "next/link";
import type { Certificate } from "@/content/certificates";

/** A certificate: the picture opens full size, the text says what it is in English. */
export default function CertificateCard({ cert, caseLink = false }: { cert: Certificate; caseLink?: boolean }) {
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[220px_1fr] sm:gap-8">
      <a
        href={cert.image.src}
        target="_blank"
        rel="noreferrer"
        className="flex h-44 items-center justify-center rounded-xl border border-line bg-night-raised p-3 transition-colors hover:border-feather"
      >
        <Image src={cert.image.src} alt={cert.image.alt} width={cert.image.width} height={cert.image.height} sizes="400px" className="h-full w-auto max-w-full object-contain" />
        <span className="sr-only"> (opens full size in a new tab)</span>
      </a>
      <div>
        <p className="font-serif text-xl font-semibold tracking-tight">{cert.title}</p>
        <p className="mt-1 text-sm text-muted">
          {cert.issuer}, {cert.when}
        </p>
        <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-muted">{cert.note}</p>
        {caseLink && cert.href && (
          <Link href={cert.href} className="mt-3 inline-block text-sm font-medium text-feather-soft hover:underline">
            Read the case study <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </div>
  );
}
