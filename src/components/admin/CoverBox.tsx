"use client";

import { useState } from "react";
import { removeCover, saveCover } from "@/app/admin/novel/actions";
import { toWebp } from "@/lib/to-webp";

/** The picture on the front of the book. */
export default function CoverBox({ url }: { url?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function put(f: File) {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("image", await toWebp(f, 1400));
      const r = await saveCover(form);
      if (r.error) setError(r.error);
    } catch {
      setError("This picture couldn't be used. Try a PNG or JPG.");
    }
    setBusy(false);
  }
  return (
    <section className="mt-12 max-w-2xl">
      <h2 className="font-serif text-xl font-semibold">Cover picture</h2>
      <div className="mt-4 flex flex-wrap items-start gap-6">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="The cover now" className="w-36 rounded-md" />
        )}
        <div className="min-w-0 flex-1">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f && !busy) void put(f);
            }}
            className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-line px-6 py-8 text-center transition-colors focus-within:border-feather hover:border-feather"
          >
            <span className="font-medium">{busy ? "Uploading…" : url ? "Drop another cover here" : "Drop the cover here"}</span>
            <span className="mt-1 text-sm text-muted">Upright picture, title included. Or click to choose it.</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-label="Cover picture"
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void put(f);
                e.target.value = "";
              }}
            />
          </label>
          <p className="mt-2 text-sm text-dim">It goes on the public book as soon as you add it.</p>
          {url && (
            <form action={removeCover} className="mt-1">
              <button className="py-2 text-sm text-alert hover:underline">Remove the cover</button>
            </form>
          )}
          {error && <p role="alert" className="mt-2 text-sm text-alert-soft">{error}</p>}
        </div>
      </div>
    </section>
  );
}
