"use client";
import { useSyncExternalStore } from "react";

/** A small value kept in localStorage and shared by every component and tab that reads it. */
export function createStore<T>(key: string, fallback: T, parse: (raw: unknown) => T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;
  const read = (): T => {
    if (cache === undefined) {
      try {
        const raw = localStorage.getItem(key);
        cache = raw === null ? fallback : parse(JSON.parse(raw));
      } catch {
        cache = fallback;
      }
    }
    return cache;
  };
  const subscribe = (fn: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      cache = undefined;
      fn();
    };
    listeners.add(fn);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  };
  /** Returns false when the browser refused to save, for example because storage is full. */
  const update = (fn: (now: T) => T): boolean => {
    cache = fn(read());
    let saved = true;
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      saved = false;
    }
    listeners.forEach((l) => l());
    return saved;
  };
  return { use: () => useSyncExternalStore(subscribe, read, () => fallback), read, update };
}
