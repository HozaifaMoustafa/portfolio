import Image from "next/image";

/** A logo straight on the page: no box behind it. `dark` is the same logo for a dark background. */
export type LogoFile = { src: string; dark?: string; width: number; height: number };

export default function ThemeLogo({ logo, alt = "", className = "", style }: { logo: LogoFile; alt?: string; className?: string; style?: React.CSSProperties }) {
  const same = { alt, width: logo.width, height: logo.height, unoptimized: true, style };
  if (!logo.dark) return <Image {...same} src={logo.src} alt={alt} className={className} />;
  return (
    <>
      <Image {...same} src={logo.src} alt={alt} className={`light-only ${className}`} />
      <Image {...same} src={logo.dark} alt={alt} className={`night-only ${className}`} />
    </>
  );
}
