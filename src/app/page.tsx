import Image from "next/image";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center gap-6 text-center">
        <Image src="/brand/mark-night.svg" alt="" width={160} height={160} priority />
        <h1 className="font-serif text-5xl font-semibold tracking-tight">Hozaifa Moustafa</h1>
        <p className="text-lg text-feather-soft">Data, from pipeline to production.</p>
        <p className="text-muted">The new portfolio is being built.</p>
      </div>
    </main>
  );
}
