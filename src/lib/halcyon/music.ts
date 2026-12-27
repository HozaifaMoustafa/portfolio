import { FUR_ELISE } from "./fur-elise";

/*
 * The music of the continent: Für Elise on a recorded grand piano, played live in the browser so the page can move with it.
 * Piano: Salamander Grand by Alexander Holm, CC BY 3.0 (credited on the map). One player, shared by every page.
 */
const SIXTEENTH = 0.19;
const REST = 7;
const SAMPLES = [39, 45, 51, 57, 63, 69, 75, 81, 87];
const LAST = FUR_ELISE[FUR_ELISE.length - 1];
const LENGTH = (LAST.at + LAST.len) * SIXTEENTH + REST;
const KEY = "halcyon-music";

type Ctx = { ac: AudioContext; out: GainNode; bank: Map<number, AudioBuffer> };
let ctx: Ctx | null = null;
let timer = 0;
let index = 0;
let base = 0;
let on = false;
const watchers = new Set<() => void>();
const listeners = new Set<(midi: number) => void>();
const tell = () => watchers.forEach((f) => f());

export const music = {
  isOn: () => on,
  watch(f: () => void) {
    watchers.add(f);
    return () => void watchers.delete(f);
  },
  /** Called at the moment each note sounds. */
  onNote(f: (midi: number) => void) {
    listeners.add(f);
    return () => void listeners.delete(f);
  },
  wanted() {
    try {
      return localStorage.getItem(KEY) !== "off";
    } catch {
      return true;
    }
  },
  async start(remember = false) {
    if (remember) save("on");
    if (on) return true;
    try {
      const c = (ctx ??= make());
      await Promise.race([c.ac.resume(), new Promise((r) => setTimeout(r, 300))]);
      if (c.ac.state !== "running") return false; // the browser wants a tap first
      if (on) return true;
      on = true;
      tell();
      await load(c);
      if (!on) return true;
      c.out.gain.cancelScheduledValues(0);
      c.out.gain.setTargetAtTime(0.75, c.ac.currentTime, 0.8);
      index = 0;
      base = c.ac.currentTime + 0.5;
      clearInterval(timer);
      timer = window.setInterval(schedule, 120);
      return true;
    } catch {
      on = false;
      tell();
      return false;
    }
  },
  stop(remember = false) {
    if (remember) save("off");
    on = false;
    clearInterval(timer);
    ctx?.out.gain.setTargetAtTime(0, ctx.ac.currentTime, 0.25);
    tell();
  },
};

function save(v: string) {
  try {
    localStorage.setItem(KEY, v);
  } catch {}
}

function make(): Ctx {
  const ac = new AudioContext();
  const out = ac.createGain();
  out.gain.value = 0;
  // A stone hall: noise that fades over two and a half seconds.
  const len = Math.floor(ac.sampleRate * 2.5);
  const room = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = room.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
  }
  const hall = ac.createConvolver();
  hall.buffer = room;
  const wet = ac.createGain();
  wet.gain.value = 0.28;
  const soft = ac.createDynamicsCompressor();
  out.connect(soft);
  out.connect(hall).connect(wet).connect(soft);
  soft.connect(ac.destination);
  document.addEventListener("visibilitychange", () => void (document.hidden ? ac.suspend() : on && ac.resume()));
  return { ac, out, bank: new Map() };
}

async function load({ ac, bank }: Ctx) {
  await Promise.all(
    SAMPLES.filter((n) => !bank.has(n)).map(async (n) => {
      const r = await fetch(`/halcyon/piano/${n}.mp3`);
      bank.set(n, await ac.decodeAudioData(await r.arrayBuffer()));
    }),
  );
}

function schedule() {
  if (!ctx || !on) return;
  const { ac, out, bank } = ctx;
  for (;;) {
    const n = FUR_ELISE[index];
    // A little rubato: the phrases breathe.
    const at = base + n.at * SIXTEENTH + 0.05 * Math.sin((n.at / 24) * Math.PI * 2);
    if (at > ac.currentTime + 0.5) return;
    const key = SAMPLES.reduce((b, s) => (Math.abs(s - n.midi) < Math.abs(b - n.midi) ? s : b));
    const src = ac.createBufferSource();
    const vol = ac.createGain();
    const t = Math.max(at, ac.currentTime);
    const hold = Math.max(0.9, n.len * SIXTEENTH + 0.7);
    src.buffer = bank.get(key)!;
    src.playbackRate.value = 2 ** ((n.midi - key) / 12);
    vol.gain.setValueAtTime(n.left ? 0.42 : 0.62 + 0.14 * Math.sin(n.at / 5), t);
    vol.gain.setTargetAtTime(0, t + hold, 0.3);
    src.connect(vol).connect(out);
    src.start(t);
    src.stop(t + hold + 2);
    window.setTimeout(() => on && listeners.forEach((f) => f(n.midi)), Math.max(0, (t - ac.currentTime) * 1000));
    if (++index >= FUR_ELISE.length) {
      index = 0;
      base += LENGTH;
    }
  }
}
