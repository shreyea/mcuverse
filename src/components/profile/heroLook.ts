export type HeroLook = { glyph: string; ink: string; ground: string; accent: string; font: string };

/** Emblem and colours for each hero on the roster and on identity cards. */
export const heroLook: Record<string, HeroLook> = {
  "iron-man": { glyph: "iron-man", ink: "#fff", ground: "#1457b8", accent: "#ffd766", font: "var(--font-industrial)" },
  "doctor-strange": { glyph: "doctor-strange", ink: "#ffe9c9", ground: "#0b4f49", accent: "#ff9a3c", font: "var(--font-mystic)" },
  "captain-america": { glyph: "first-avenger", ink: "#f6ecd4", ground: "#1f3d73", accent: "#d0352c", font: "var(--font-slab)" },
  thor: { glyph: "thor", ink: "#eaf2ff", ground: "#21427c", accent: "#ffe27a", font: "var(--font-mystic)" },
  hulk: { glyph: "incredible-hulk", ink: "#eaffce", ground: "#24591a", accent: "#c58af0", font: "var(--font-masthead)" },
  "black-widow": { glyph: "black-widow", ink: "#fff", ground: "#17171a", accent: "#e8262c", font: "var(--font-typewriter)" },
  "spider-man": { glyph: "homecoming", ink: "#fff", ground: "#8d0d17", accent: "#9cc4ff", font: "var(--font-masthead)" },
  "black-panther": { glyph: "black-panther", ink: "#e5dcff", ground: "#17122a", accent: "#a877ff", font: "var(--font-industrial)" },
  "scarlet-witch": { glyph: "scarlet-witch", ink: "#ffd3da", ground: "#5d0719", accent: "#ff5b74", font: "var(--font-book)" },
  loki: { glyph: "loki", ink: "#e9ffd9", ground: "#1f5c35", accent: "#ffb648", font: "var(--font-typewriter)" },
};
