"use client";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { Strand, type BranchPoint } from "@/components/timeline/Strand";
import { chronologicalOrder } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import s from "./time.module.css";

const branches: BranchPoint[] = [{ x: 760, dir: -1 }];
const run = chronologicalOrder.map((f) => ({ slug: f.slug, title: f.title, year: f.release.slice(0, 4), style: { "--g": f.colors[0], "--i": f.colors[1], "--a": f.colors[2], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties }));

/** The Sacred Timeline, passing by: every film hung in story order along the real glowing thread. */
export function TimePanel() {
  const box = useRef<HTMLDivElement>(null), gauge = useRef<HTMLElement>(null), still = useReducedMotion();
  return (
    <Link href="/timeline" className={s.time}>
      <div ref={box} className={s.stage} aria-hidden="true">
        <Strand scroller={box} gauge={gauge} branches={branches} still={still} className={s.strand} />
        <div className={s.train}>{[0, 1].map((n) => <ul key={n}>{run.map((f) => <li key={f.slug} style={f.style}><i /><span><FilmGlyph slug={f.slug} /><b>{f.title}</b><small>{f.year}</small></span></li>)}</ul>)}</div>
      </div>
      <div className={s.caption}><h3>The Sacred Timeline</h3><p>All 39 films on one glowing thread. Pull it along, then flip it from release order to story order.</p></div>
    </Link>
  );
}
