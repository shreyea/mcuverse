"use client";
import { createStore } from "@/lib/store";

/** The deck's own noises, made from filtered static. Nothing here is a recording. */
const store = createStore<boolean>("splash-page:deck-sound", true, (raw) => raw !== false);
export const useSound = store.use;
export const toggleSound = () => store.update((on) => !on);

let ctx: AudioContext | null = null, hiss: AudioBuffer | null = null, whirr: { gain: GainNode; band: BiquadFilterNode } | null = null;

function ready() {
  if (!store.read()) return null;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    if (!hiss) {
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return { ctx, hiss };
  } catch { return null; }
}

/** A lid, a latch, a button. */
export function clunk(weight = 1) {
  const a = ready();
  if (!a) return;
  const t = a.ctx.currentTime;
  for (const [at, hz, loud] of [[0, 1500, 0.1], [0.055, 420, 0.2 * weight]] as const) {
    const n = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
    n.buffer = a.hiss; f.type = "bandpass"; f.frequency.value = hz; f.Q.value = 1.4;
    g.gain.setValueAtTime(loud, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.09);
    n.connect(f).connect(g).connect(a.ctx.destination); n.start(t + at, Math.random() * 0.5, 0.12);
  }
}

/** Tape running past the heads: higher and louder the faster it goes, then it dies away. */
export function wind(speed: number) {
  const a = ready();
  if (!a) return;
  if (!whirr) {
    const n = a.ctx.createBufferSource(), band = a.ctx.createBiquadFilter(), gain = a.ctx.createGain();
    n.buffer = a.hiss; n.loop = true; band.type = "bandpass"; band.Q.value = 5; gain.gain.value = 0;
    n.connect(band).connect(gain).connect(a.ctx.destination); n.start();
    whirr = { gain, band };
  }
  const t = a.ctx.currentTime, k = Math.min(1, speed);
  whirr.band.frequency.setTargetAtTime(700 + k * 2600, t, 0.04);
  whirr.gain.gain.cancelScheduledValues(t);
  whirr.gain.gain.setTargetAtTime(0.02 + k * 0.09, t, 0.03);
  whirr.gain.gain.setTargetAtTime(0, t + 0.12, 0.09);
}
