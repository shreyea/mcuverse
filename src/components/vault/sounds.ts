"use client";
import { createStore } from "@/lib/store";

/** Every noise in the vault is made here from tones and static. Nothing is a recording. */
const store = createStore<boolean>("splash-page:vault-sound", true, (raw) => raw !== false);
export const useSound = store.use;
export const toggleSound = () => store.update((on) => !on);

let ctx: AudioContext | null = null, hiss: AudioBuffer | null = null;
function ready() {
  if (!store.read()) return null;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return { ctx, hiss };
  } catch { return null; }
}
function static_(hz: number, q: number, loud: number, secs: number, at = 0, to = hz) {
  const a = ready(); if (!a) return;
  const t = a.ctx.currentTime + at, n = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
  n.buffer = a.hiss; n.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  n.connect(f).connect(g).connect(a.ctx.destination); n.start(t, Math.random()); n.stop(t + secs);
}
function tone(hz: number, loud: number, secs: number, at = 0, to = hz, type: OscillatorType = "sine", rise = 0.004) {
  const a = ready(); if (!a) return;
  const t = a.ctx.currentTime + at, o = a.ctx.createOscillator(), g = a.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(a.ctx.destination); o.start(t); o.stop(t + secs);
}
export const tick = () => static_(2600, 6, 0.07, 0.025);
export const tumbler = () => { static_(900, 2, 0.25, 0.08); tone(140, 0.2, 0.2, 0.03, 70); };
export const swing = () => { for (let i = 0; i < 5; i++) static_(700, 3, 0.16, 0.09, i * 0.13); static_(120, 1.5, 0.5, 2.6, 0.8, 60); tone(52, 0.25, 2.4, 0.8, 38, "triangle", 0.4); };
export const noises: Record<string, () => void> = {
  mjolnir: () => { static_(260, 2, 0.12, 0.5); static_(180, 2, 0.12, 0.5, 0.6); },
  worthy: () => { static_(1800, 0.6, 0.5, 0.25); static_(120, 0.8, 0.7, 2.4, 0.08, 45); },
  shield: () => { for (const [k, l] of [[1, 0.2], [2.76, 0.12], [5.4, 0.07], [8.9, 0.04]]) tone(392 * k, l, 2.8 / Math.sqrt(k), 0, 391 * k); static_(3200, 1, 0.2, 0.05); },
  tesseract: () => { tone(68, 0.16, 2.4, 0, 136, "sine", 0.6); tone(204, 0.05, 2.4, 0, 412, "triangle", 0.8); },
  scepter: () => { tone(320, 0.07, 3, 0, 220, "sine", 0.5); tone(324, 0.07, 3, 0, 226, "sine", 0.5); },
  orb: () => { static_(1400, 5, 0.16, 0.12); static_(800, 5, 0.16, 0.12, 0.2); tone(60, 0.22, 2, 0.4, 110, "sawtooth", 0.5); },
  eye: () => { for (let i = 0; i < 8; i++) static_(2200, 8, 0.1, 0.03, 0.9 - 0.9 / (i + 1)); tone(523, 0.06, 1.8, 0.2, 262, "sine", 0.3); },
  stormbreaker: () => { static_(300, 0.7, 0.4, 2.2, 0, 1500); tone(82, 0.2, 2.2, 0, 164, "sawtooth", 0.2); },
  stones: () => [262, 311, 392, 466, 587, 698].forEach((hz, i) => tone(hz, 0.06, 2.4 - i * 0.18, i * 0.14, hz, "sine", 0.1)),
  rings: () => { for (let i = 0; i < 10; i++) tone(620 + i * 74, 0.05, 1.1, i * 0.05); static_(500, 1, 0.12, 1, 0, 1600); },
  pym: () => { tone(300, 0.1, 0.8, 0, 2400); tone(1800, 0.1, 1, 2.2, 70); },
  carrier: () => { static_(1000, 4, 0.2, 0.08); static_(420, 1.2, 0.5, 1, 0.3, 160); tone(190, 0.12, 1, 0.3, 70, "sawtooth", 0.05); },
};
