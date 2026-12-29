"use client";
import { createStore } from "./store";

export type Profile = { name: string; variant: string; hero: string; nexus: string; photo: string; shield: boolean };

export const nexusEvents = [
  "Cried in a cinema car park",
  "Stayed for every credits scene",
  "Watched all of it in the wrong order",
  "Argued about Civil War at a wedding",
  "Said “I understood that reference” out loud",
  "Called in sick on a release day",
];

export const MAX_WORDS = 30;
export const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
/** Keeps the first thirty words, on one line. Past the limit it leaves a space, so more typing can't run into the last word. */
export const limitWords = (t: string) => {
  const line = t.replace(/\s+/g, " ").trimStart().slice(0, 240);
  return countWords(line) > MAX_WORDS ? line.split(" ").slice(0, MAX_WORDS).join(" ") + " " : line;
};

const blank: Profile = { name: "", variant: "", hero: "iron-man", nexus: nexusEvents[0], photo: "", shield: true };

const store = createStore<Profile>("splash-page:profile", blank, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const text = (k: keyof Profile, max: number) => (typeof r[k] === "string" ? (r[k] as string).slice(0, max) : (blank[k] as string));
  const photo = typeof r.photo === "string" && r.photo.length < 1_500_000 ? r.photo : "";
  return { name: text("name", 28), variant: text("variant", 8), hero: text("hero", 40), nexus: limitWords(text("nexus", 240)), photo: photo.startsWith("data:image/") ? photo : "", shield: r.shield !== false };
});

export const useProfile = store.use;
export const updateProfile = (patch: Partial<Profile>) => store.update((now) => ({ ...now, ...patch }));
export function ensureVariant() {
  if (!store.read().variant) updateProfile({ variant: `${"BCDFGHJKLMNPRSTVWXYZ"[Math.floor(Math.random() * 20)]}${String(Math.floor(1000 + Math.random() * 9000))}` });
}

export const ranks: [number, string][] = [[39, "He who remembers"], [30, "Judge"], [20, "Senior analyst"], [10, "Hunter"], [3, "Minuteman"], [1, "Trainee"], [0, "Loose variant"]];
export const rankFor = (count: number) => (ranks.find(([n]) => count >= n) ?? ranks[ranks.length - 1])[1];
export const nextRank = (count: number) => [...ranks].reverse().find(([n]) => n > count);
