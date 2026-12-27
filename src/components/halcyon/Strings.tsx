"use client";

import { useEffect, useRef, useState } from "react";
import { FUR_ELISE } from "@/lib/halcyon/fur-elise";

const OPEN = [45, 52, 57, 60, 64, 69, 76]; // the note each string plays, low to high (A minor)
const COLORS = ["#ffb52e", "#f4683a", "#ff5a68", "#ff8a94", "#ffe3df", "#4fc3bd", "#ffd77a"];
const PERCH = [0.72, 0.44, 0.84, 0.58, 0.3, 0.76, 0.5];
const SIXTEENTH = 0.17;
const row = (i: number) => 0.2 + i * 0.115;
const nearest = (midi: number) => OPEN.reduce((b, n, i) => (Math.abs(n - midi) < Math.abs(OPEN[b] - midi) ? i : b), 0);

/** Seven strings with birds. They hop when a string is played, by hand or by the piece. */
export default function Strings() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hit = useRef<number[]>(OPEN.map(() => -9));
  const audio = useRef<{ ac: AudioContext; out: GainNode } | null>(null);
  const timers = useRef<number[]>([]);
  const lastY = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const c = canvas.current!;
    const x = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const draw = () => {
      const d = Math.min(2, devicePixelRatio);
      const W = c.clientWidth;
      const H = c.clientHeight;
      if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
        c.width = Math.round(W * d);
        c.height = Math.round(H * d);
      }
      const t = performance.now() / 1000;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      const s = Math.max(0.55, Math.min(1, W / 1000));
      OPEN.forEach((_, i) => {
        const y = row(6 - i) * H;
        const age = t - hit.current[i];
        const e = Math.exp(-age * 2);
        const wave = still ? 0 : e * 20 * Math.sin(t * 46);
        x.globalAlpha = 0.65 + 0.35 * e;
        x.strokeStyle = COLORS[i];
        x.lineWidth = 4.2 - i * 0.42 + e * 1.4;
        x.beginPath();
        x.moveTo(-5, y);
        x.quadraticCurveTo(W * PERCH[i], y + wave * 2, W + 5, y);
        x.stroke();
        x.globalAlpha = 1;
        const hop = still ? 0 : Math.sin(Math.min(1, Math.max(0, age * 1.9)) * Math.PI) * 34;
        const flap = hop > 3 ? Math.sin(t * 34) * 18 : 0;
        x.save();
        x.translate(W * PERCH[i], y - 2 - hop);
        x.scale(s * (i % 2 ? -1 : 1), s);
        x.fillStyle = COLORS[(i + 3) % 7];
        x.beginPath();
        x.moveTo(-34, -6);
        x.lineTo(-14, -16);
        x.bezierCurveTo(-10, -36, 12, -40, 20, -30);
        x.lineTo(32, -26);
        x.lineTo(21, -22);
        x.bezierCurveTo(20, -6, 2, 0, -8, -3);
        x.fill();
        x.fillStyle = "#3a0a26";
        x.beginPath();
        x.moveTo(-10, -18);
        x.quadraticCurveTo(4, -26 + flap, 12, -16);
        x.quadraticCurveTo(0, -4, -10, -18);
        x.fill();
        x.beginPath();
        x.arc(14, -28, 2.4, 0, 7);
        x.fill();
        x.restore();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const list = timers;
    const sound = audio;
    return () => {
      cancelAnimationFrame(raf);
      list.current.forEach(clearTimeout);
      void sound.current?.ac.close();
      sound.current = null;
    };
  }, []);

  function boot() {
    if (!audio.current) {
      const ac = new AudioContext();
      const out = ac.createGain();
      out.gain.value = 0.8;
      out.connect(ac.createDynamicsCompressor()).connect(ac.destination);
      audio.current = { ac, out };
    }
    void audio.current.ac.resume();
    return audio.current;
  }

  // A soft piano-like tone: a few harmonics that fade at different speeds.
  function tone(midi: number, at: number, hold: number, level: number) {
    const { ac, out } = boot();
    const hz = 440 * 2 ** ((midi - 69) / 12);
    [1, 0.42, 0.2, 0.09].forEach((g, k) => {
      const o = ac.createOscillator();
      const v = ac.createGain();
      const end = at + Math.max(0.5, hold) + 1.5 / (k + 1);
      o.frequency.value = hz * (k + 1) * (1 + 0.0004 * k * k);
      v.gain.setValueAtTime(0, at);
      v.gain.linearRampToValueAtTime(level * g, at + 0.008);
      v.gain.exponentialRampToValueAtTime(0.0004, end);
      o.connect(v).connect(out);
      o.start(at);
      o.stop(end);
    });
  }

  function pluck(i: number) {
    hit.current[i] = performance.now() / 1000;
    tone(OPEN[i], boot().ac.currentTime, 0.6, 0.22);
  }

  function stop() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlaying(false);
  }

  function play() {
    const { ac } = boot();
    setPlaying(true);
    const last = FUR_ELISE[FUR_ELISE.length - 1];
    timers.current = FUR_ELISE.map((n) =>
      window.setTimeout(() => {
        tone(n.midi, ac.currentTime + 0.02, n.len * SIXTEENTH, n.left ? 0.13 : 0.2);
        hit.current[nearest(n.midi)] = performance.now() / 1000;
      }, n.at * SIXTEENTH * 1000 + 60),
    );
    timers.current.push(window.setTimeout(() => setPlaying(false), (last.at + 8) * SIXTEENTH * 1000));
  }

  return (
    <div className="hc-strings">
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={(e) => {
          const y = e.nativeEvent.offsetY / e.currentTarget.clientHeight;
          lastY.current = y;
          pluck(OPEN.reduce((b, _, i) => (Math.abs(row(6 - i) - y) < Math.abs(row(6 - b) - y) ? i : b), 0));
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (lastY.current === null) return;
          const y = e.nativeEvent.offsetY / e.currentTarget.clientHeight;
          const was = lastY.current;
          OPEN.forEach((_, i) => {
            const q = row(6 - i);
            if ((was < q && y >= q) || (was > q && y <= q)) pluck(i);
          });
          lastY.current = y;
        }}
        onPointerUp={() => (lastY.current = null)}
        onPointerCancel={() => (lastY.current = null)}
      />
      <div className="hc-row">
        <button type="button" className="hc-btn" onClick={playing ? stop : play}>
          {playing ? "Stop" : "Play Für Elise"}
        </button>
        <div className="hc-keys" role="group" aria-label="Pluck a string">
          {OPEN.map((_, i) => (
            <button key={i} type="button" aria-label={`String ${i + 1}`} style={{ backgroundColor: COLORS[i] }} onClick={() => pluck(i)} />
          ))}
        </div>
      </div>
    </div>
  );
}
