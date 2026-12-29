/** An inked emblem: a film by its slug, or a hero as "hero-thor". The art comes from scripts/ink/logos.tsx. */
export function FilmGlyph({ slug, className }: { slug: string; className?: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true"><image href={`/ink/logo-${slug}.webp`} width="64" height="64" /></svg>;
}
