"use client";
import { createStore } from "@/lib/store";

/** Thumps made here from static and one low note, never a recording. Off until someone asks for them. */
const store = createStore<boolean>("splash-page:smash", false, (raw) => raw === true);
export const useSmash = store.use;
export const setSmash = (on: boolean) => store.update(() => on);
let ctx: AudioContext | null = null, hiss: AudioBuffer | null = null;
export function thud(size = 0.6) {
  if (!store.read()) return;
  try {
    ctx ??= new AudioContext(); void ctx.resume(); const a = ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    if (!hiss) { hiss = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.22); g.gain.setValueAtTime(0.35 + size * 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.5);
    const n = a.createBufferSource(), f = a.createBiquadFilter(), k = a.createGain(); n.buffer = hiss; f.type = "lowpass"; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(120, t + 0.4); k.gain.setValueAtTime(0.16 + size * 0.24, t); k.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); n.connect(f).connect(k).connect(a.destination); n.start(t); n.stop(t + 0.5);
  } catch { /* No sound, then. */ }
}
