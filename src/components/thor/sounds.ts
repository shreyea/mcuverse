"use client";
import { createStore } from "@/lib/store";

/** Thunder made here from static, never a recording. Off until someone asks for it. */
const store = createStore<boolean>("splash-page:thunder", false, (raw) => raw === true);
export const useThunder = store.use;
export const setThunder = (on: boolean) => store.update(() => on);
let ctx: AudioContext | null = null, hiss: AudioBuffer | null = null;

/** `size` runs from 0, a crackle nearby, to 1, right on top of you. */
export function thunder(size = 0.6) {
  if (!store.read()) return;
  try {
    ctx ??= new AudioContext(); void ctx.resume(); const a = ctx, t = a.currentTime;
    if (!hiss) { hiss = a.createBuffer(1, a.sampleRate * 3, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const burst = (type: BiquadFilterType, from: number, to: number, loud: number, at: number, long: number) => { const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = hiss; n.loop = true; f.type = type; f.frequency.setValueAtTime(from, t + at); f.frequency.exponentialRampToValueAtTime(to, t + at + long); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(loud, t + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + at + long); n.connect(f).connect(g).connect(a.destination); n.start(t + at, Math.random() * 2); n.stop(t + at + long); };
    // The tearing sound, the crack, then rolls that arrive late and low.
    for (let i = 0; i < 4; i++) burst("highpass", 3200, 1500, 0.1 + size * 0.12, i * 0.035, 0.07);
    burst("lowpass", 2600, 90, 0.25 + size * 0.4, 0.13, 0.9 + size);
    for (let i = 0; i < 2 + size * 4; i++) burst("lowpass", 190 - i * 14, 42, (0.2 + size * 0.34) / (1 + i * 0.3), 0.25 + i * 0.42 + Math.random() * 0.2, 1.4 + size);
  } catch { /* No sound, then. */ }
}
