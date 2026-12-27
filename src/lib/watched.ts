"use client";
import { createStore } from "./store";

const store = createStore<readonly string[]>("splash-page:watched", [], (raw) => (Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string") : []));

export const useWatched = store.use;
export const toggleWatched = (slug: string) => store.update((now) => (now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]));
export const markWatched = (slug: string) => store.update((now) => (now.includes(slug) ? now : [...now, slug]));
