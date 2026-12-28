"use client";
import { lots } from "./lots";
import { createStore } from "./store";

export { lots, type Lot, type Owner } from "./lots";

/** Three numbers, each one a question. */
export const combination = [
  { n: 45, clue: "The year Steve Rogers went into the ice. Last two digits." },
  { n: 6, clue: "How many Infinity Stones there are." },
  { n: 12, clue: "The year the Avengers first assembled. Last two digits." },
];
/** Films stamped on the timeline before the hammer will consider you. */
export const WORTHY = 10;

type Vault = { open: boolean; cracked: boolean; mine: readonly string[] };
const shut: Vault = { open: false, cracked: false, mine: [] };
const store = createStore<Vault>("splash-page:vault", shut, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return { open: r.open === true, cracked: r.cracked === true, mine: Array.isArray(r.mine) ? lots.map((l) => l.id).filter((id) => (r.mine as unknown[]).includes(id)) : [] };
});
export const useVault = store.use;
export const openVault = (cracked: boolean) => store.update((v) => ({ ...v, open: true, cracked: v.cracked || cracked }));
export const lockVault = () => store.update((v) => ({ ...v, open: false }));
export const toggleMine = (id: string) => store.update((v) => ({ ...v, mine: v.mine.includes(id) ? v.mine.filter((x) => x !== id) : [...v.mine, id] }));
