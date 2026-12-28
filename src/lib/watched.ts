"use client";
import { useProfile } from "./profile";
import { createStore } from "./store";

const store = createStore<readonly string[]>("splash-page:watched", [], (raw) => (Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string") : []));

export const useWatched = store.use;
/** Whether something about this film can be shown: no film named, shield down, or already seen. */
export function useSafe() {
  const seen = useWatched(), { shield } = useProfile();
  return (film?: string) => !film || !shield || seen.includes(film);
}
export const toggleWatched = (slug: string) => store.update((now) => (now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]));
export const markWatched = (slug: string) => store.update((now) => (now.includes(slug) ? now : [...now, slug]));
