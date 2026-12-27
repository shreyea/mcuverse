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

const blank: Profile = { name: "", variant: "", hero: "iron-man", nexus: nexusEvents[0], photo: "", shield: true };

const store = createStore<Profile>("splash-page:profile", blank, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const text = (k: keyof Profile, max: number) => (typeof r[k] === "string" ? (r[k] as string).slice(0, max) : (blank[k] as string));
  const photo = text("photo", 400_000);
  return { name: text("name", 28), variant: text("variant", 8), hero: text("hero", 40), nexus: text("nexus", 80), photo: photo.startsWith("data:image/") ? photo : "", shield: r.shield !== false };
});

export const useProfile = store.use;
export const updateProfile = (patch: Partial<Profile>) => store.update((now) => ({ ...now, ...patch }));
export function ensureVariant() {
  if (!store.read().variant) updateProfile({ variant: `${"BCDFGHJKLMNPRSTVWXYZ"[Math.floor(Math.random() * 20)]}${String(Math.floor(1000 + Math.random() * 9000))}` });
}

const ranks: [number, string][] = [[39, "He who remembers"], [30, "Judge"], [20, "Senior analyst"], [10, "Hunter"], [3, "Minuteman"], [1, "Trainee"], [0, "Loose variant"]];
export const rankFor = (count: number) => (ranks.find(([n]) => count >= n) ?? ranks[ranks.length - 1])[1];
export const nextRank = (count: number) => [...ranks].reverse().find(([n]) => n > count);
