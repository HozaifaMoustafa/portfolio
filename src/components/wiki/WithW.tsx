/*
 * A heading that starts with "Wikipedia" opens like an old book: Wikipedia's own W (Hozaifa's file) as a drop cap
 * two lines tall, and the rest of the word beside it. The dashboard says whose trademark the W is.
 */
export default function WithW({ text }: { text: string }) {
  if (!text.startsWith("Wikipedia")) return text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="flow-root">
        {/* Its top meets the top of the first line's tall letters, its foot the second line's baseline. */}
        <span className="float-left mt-[0.16em] mr-[0.06em] h-[1.77em] bg-current [mask:url(/work/wikipedia-w.webp)_center/contain_no-repeat]" style={{ aspectRatio: "400 / 253" }} />
        {text.slice(1)}
      </span>
    </>
  );
}
