import sizes from "./ink.json";

/** The name of a drawing: who, how they stand, how they feel, and "b" for a close-up from the chest. "c" is the same drawing twice as fine, for a cover. */
export const inkKey = (id: string, pose: string, mood: string, close?: boolean, cover?: boolean) => close ? `${id}-stand-${mood}-b` : `${id}-${pose}-${mood}${cover ? "-c" : ""}`;
/** Width, height, where the ground under the feet is, and dots per centimetre. */
export const inkSize = (key: string) => (sizes as unknown as Record<string, [number, number, number, number, number] | undefined>)[key];
