import Link from "next/link";
import type { CSSProperties } from "react";
import { getFilm } from "@/lib/films";
import { FilmGlyph } from "./FilmGlyph";

/** Every film a hero appears in, each linking to its file on the timeline. */
export function FilmStrip({ slugs, className }: { slugs: string[]; className: string }) {
  return (
    <ul className={className}>
      {slugs.map(getFilm).map((f) => (
        <li key={f.slug} style={{ "--ground": f.colors[0], "--ink": f.colors[1], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties}>
          <Link href={`/timeline#${f.slug}`}><FilmGlyph slug={f.slug} /><span>{f.title}</span><span>{f.release.slice(0, 4)}</span></Link>
        </li>
      ))}
    </ul>
  );
}
