"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createChapter } from "@/app/admin/novel/actions";
import { langOf } from "@/lib/halcyon/manuscript";
import { readManuscript } from "@/lib/read-manuscript";

/** The box that takes a file. Used for a new chapter and inside the editor. */
export function DropBox({ label, onFile, busy }: { label: string; onFile: (f: File) => void; busy: boolean }) {
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f && !busy) onFile(f);
      }}
      className={`grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:border-feather ${over ? "border-feather bg-feather-deep/20" : "border-line hover:border-feather"}`}
    >
      <span className="font-serif text-xl font-semibold">{busy ? "Reading the file…" : label}</span>
      <span className="mt-1.5 text-sm text-muted">Word (.docx), .txt or .md. Or click to choose it.</span>
      <input
        type="file"
        accept=".docx,.txt,.md"
        disabled={busy}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export default function ChapterDrop() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="mt-8">
      <DropBox
        label="Drop a chapter here"
        busy={busy}
        onFile={async (f) => {
          setBusy(true);
          setError("");
          try {
            const m = await readManuscript(f);
            if (!m.body) throw new Error("No text was found in this file.");
            const r = await createChapter({ lang: langOf(m.body), ...m });
            if (!r.id) throw new Error(r.error);
            router.push(`/admin/novel/${r.id}`);
          } catch (e) {
            setError((e as Error).message || "That didn't work. Try again.");
          }
          // Always: Next keeps this page alive behind the editor, and it must be ready when the writer comes back.
          setBusy(false);
        }}
      />
      <p className="mt-2 text-sm text-dim">It opens in the editor and stays hidden until you publish it.</p>
      {error && <p role="alert" className="mt-3 text-sm text-alert-soft">{error}</p>}
    </div>
  );
}
