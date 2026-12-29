"use client";
import Link from "next/link";
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { chronologicalOrder, releaseOrder } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { useWatched } from "@/lib/watched";
import { Strand, type BranchPoint } from "./Strand";
import s from "./thread.module.css";

export type Order = "story" | "release";
export const orders = { story: chronologicalOrder, release: releaseOrder };
const last = releaseOrder.length - 1, phases = [1, 2, 3, 4, 5, 6];

type Props = {
  order: Order;
  /** The film that is pulled open. */
  open: string;
  onOpen: (slug: string) => void;
  /** With this, a click picks the film instead of following a link to its story. */
  onPick?: (slug: string) => void;
  tall?: boolean;
};

/**
 * All 39 films at once, as slivers of their comic covers hung on one glowing thread.
 * Run a mouse or a finger along it and the nearest one swings open.
 */
export function Thread({ order, open, onOpen, onPick, tall }: Props) {
  const box = useRef<HTMLDivElement>(null), gauge = useRef<HTMLElement>(null), wasOpen = useRef(""), [held, setHeld] = useState(false);
  const still = useReducedMotion(), watched = useWatched(), list = orders[order], at = list.findIndex((f) => f.slug === open);
  const next = list.find((f) => !watched.includes(f.slug))?.slug;
  const branches = useMemo<BranchPoint[]>(() => (order === "story" ? chronologicalOrder.flatMap((f, i) => (f.branch ? [{ x: (i + 0.5) / (last + 1), dir: -1 as const }] : [])) : []), [order]);

  // Which film is under the pointer comes from the pointer alone, so nothing jumps as the strip opens and closes.
  const near = (e: PointerEvent<HTMLElement>) => {
    const b = box.current!.getBoundingClientRect(), i = Math.floor(((e.clientX - b.left) / b.width) * (last + 1));
    return list[Math.max(0, Math.min(last, i))].slug;
  };
  const move = (e: PointerEvent<HTMLElement>) => { if (e.pointerType === "mouse" || held) { const k = near(e); if (k !== open) onOpen(k); } };
  const down = (e: PointerEvent<HTMLElement>) => { wasOpen.current = open; if (e.pointerType !== "mouse") { setHeld(true); onOpen(near(e)); } else wasOpen.current = near(e); };
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1, PageDown: 5, PageUp: -5, Home: -99, End: 99 }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    const k = list[Math.max(0, Math.min(last, at + by))].slug;
    onOpen(k); onPick?.(k);
    box.current?.querySelector<HTMLElement>(`[data-film="${k}"]`)?.focus({ preventScroll: true });
  };

  return (
    <div ref={box} className={s.stage} data-tall={tall || undefined} style={{ "--at": at } as CSSProperties} role="group" aria-label={`All ${last + 1} films in ${order} order. Use the arrow keys to move along.`}
      onPointerDown={down} onPointerMove={move} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onKeyDown={keys}>
      <Strand scroller={box} gauge={gauge} branches={branches} still={still} className={s.strand} />
      {releaseOrder.map((f) => {
        const i = list.indexOf(f), seen = watched.includes(f.slug), on = f.slug === open;
        const props = {
          className: s.film, "data-film": f.slug, "data-open": on || undefined, "data-off": (order === "story" && f.branch) || undefined, tabIndex: on ? 0 : -1,
          style: { "--i": i, "--past": i > at ? 1 : 0, "--c": f.colors[2] } as CSSProperties, "aria-label": `${f.title}, ${f.release.slice(0, 4)}${seen ? ", watched" : ""}`, draggable: false,
        };
        // eslint-disable-next-line @next/next/no-img-element -- 39 tiny pre-sized drawings
        const inside = <><span className={s.cover}><img src={`/covers/${f.slug}.webp`} alt="" width={420} height={462} loading="lazy" decoding="async" draggable={false} /></span><i data-seen={seen || undefined} />{f.slug === next && <em>{watched.length ? "Next up" : "Start here"}</em>}</>;
        return onPick
          ? <button key={f.slug} type="button" {...props} aria-pressed={on} onClick={() => onPick(f.slug)}>{inside}</button>
          : <Link key={f.slug} href={`/stories/${f.slug}`} prefetch={false} {...props} onClick={(e) => { if (e.detail && wasOpen.current !== f.slug) e.preventDefault(); }}>{inside}</Link>;
      })}
      {order === "release" && phases.map((p) => { const i = releaseOrder.findIndex((f) => f.phase === p); return <span key={p} className={s.phase} style={{ "--i": i, "--past": i > at ? 1 : 0 } as CSSProperties}><b>Phase </b>{p}</span>; })}
    </div>
  );
}

/** The lever that pulls the films into the other order. */
export function Lever({ order, onChange, name }: { order: Order; onChange: (o: Order) => void; name: string }) {
  return (
    <fieldset className={s.lever}>
      <legend className="vh">Order</legend>
      {(["release", "story"] as const).map((o) => <label key={o}><input type="radio" name={name} checked={order === o} onChange={() => onChange(o)} /><span>{o === "release" ? "Release order" : "Story order"}</span></label>)}
    </fieldset>
  );
}
