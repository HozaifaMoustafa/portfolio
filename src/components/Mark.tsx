/** The small mark, in the version that fits the theme (CSS shows one of the two). */
export default function Mark({ size, className = "" }: { size: number; className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark-small-night.svg" alt="" width={size} height={size} className={`night-only ${className}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark-small-light.svg" alt="" width={size} height={size} className={`light-only ${className}`} />
    </>
  );
}
