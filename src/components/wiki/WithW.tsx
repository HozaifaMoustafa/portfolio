/* Wikipedia's own W (Hozaifa's file) as the first letter of the word in a heading, in the text's colour. The dashboard says whose trademark it is. */
export default function WithW({ text }: { text: string }) {
  const [before, after] = text.split("Wikipedia");
  if (after === undefined) return text;
  return (
    <>
      {before}
      <span className="sr-only">Wikipedia</span>
      <span aria-hidden className="whitespace-nowrap">
        <span className="mr-[-0.02em] inline-block h-[0.96em] bg-current align-baseline [mask:url(/work/wikipedia-w.webp)_center/contain_no-repeat]" style={{ aspectRatio: "400 / 253" }} />
        ikipedia
      </span>
      {after}
    </>
  );
}
