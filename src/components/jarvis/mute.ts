"use client";
import { createStore } from "@/lib/store";

/** Whether his voice is off. Shared by his page, his floating reactor and the teleport. */
export const voiceStore = createStore<{ mute: boolean }>("splash-page:voice", { mute: false }, (raw) => ({ mute: (raw as { mute?: unknown } | null)?.mute === true }));
export const isMuted = () => voiceStore.read().mute;
