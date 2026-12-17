import Image from "next/image";
import Link from "next/link";

export const EMAIL = "hozaifamoustafa@gmail.com";

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-[max(5vw,16px)] py-5">
        <Link href="/" className="flex items-center gap-3" aria-label="Hozaifa Moustafa, home">
          <Image src="/brand/mark-small-night.svg" alt="" width={36} height={36} className="rounded-lg" />
          <span className="font-serif text-lg font-semibold tracking-tight">Hozaifa Moustafa</span>
        </Link>
        <a
          href={`mailto:${EMAIL}`}
          className="rounded-full border border-line bg-night/60 px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:border-feather hover:text-feather-soft"
        >
          Get in touch
        </a>
      </nav>
    </header>
  );
}
