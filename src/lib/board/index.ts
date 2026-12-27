"use client";
import { createStore } from "@/lib/store";
import { localBoard } from "./local";
import type { Board } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const connected = Boolean(url && key);

let board: Promise<Board> | undefined;
/** The shared board when a database is connected, otherwise one that stays in this browser. */
export const getBoard = () => (board ??= url && key ? import("./remote").then((m) => m.remoteBoard(url, key)) : Promise.resolve(localBoard));

/** People this visitor would rather not read. Kept in their browser; nobody is told. */
const muted = createStore<readonly string[]>("splash-page:muted", [], (raw) => (Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : []));
export const useMuted = muted.use;
export const toggleMuted = (id: string) => muted.update((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

export * from "./types";
