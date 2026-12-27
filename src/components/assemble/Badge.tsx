import type { CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import s from "./assemble.module.css";

/** Someone's allegiance, as an enamel pin. */
export function Badge({ hero }: { hero: string }) {
  const e = heroLook[hero] ?? heroLook["iron-man"];
  return <span className={s.badge} style={{ color: e.ink, background: e.ground, "--glyph-accent": e.accent, "--glyph-ground": e.ground } as CSSProperties} aria-hidden="true"><FilmGlyph slug={e.glyph} /></span>;
}
