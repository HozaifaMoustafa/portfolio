"use client";

import { useState } from "react";
import { music } from "@/lib/halcyon/music";

/*
 * "Hyoriittai (lamento for Piano)" by Yoshihisa Hirano, from Hunter x Hunter. It is under copyright, so it is never hosted here:
 * this opens the official Spotify player, and only when the visitor asks for it. Our own piano stops first.
 */
const SRC = "https://open.spotify.com/embed/track/28caNGHadVAn3S5nh952JH?theme=0";

export default function Lament() {
  const [on, setOn] = useState(false);
  return (
    <div className="hc-lament">
      {on ? (
        <iframe src={SRC} title="Hyoriittai, lamento for piano, by Yoshihisa Hirano, on Spotify" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
      ) : (
        <button
          type="button"
          onClick={() => {
            music.stop(true);
            setOn(true);
          }}
        >
          Read with the Hunter × Hunter lament
        </button>
      )}
    </div>
  );
}
