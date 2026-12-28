"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { chronologicalOrder, formatRelease, getFilm, releaseOrder } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { toggleWatched, useWatched } from "@/lib/watched";
import { Strand, type BranchPoint } from "./Strand";
import s from "./timeline.module.css";

type Order = "story" | "release";
const GAP = 148;
const PAD = 260;
const orders = { story: chronologicalOrder, release: releaseOrder };
const rank = {
  story: new Map(chronologicalOrder.map((f, i) => [f.slug, i])),
  release: new Map(releaseOrder.map((f, i) => [f.slug, i])),
};
const width = PAD * 2 + GAP * (releaseOrder.length - 1);
const xOf = (order: Order, slug: string) => PAD + (rank[order].get(slug) ?? 0) * GAP;
const phaseNames = ["One", "Two", "Three", "Four", "Five", "Six"];

export function TimelineExplorer() {
  const [order, setOrder] = useState<Order>("release");
  const [current, setCurrent] = useState("iron-man");
  const [query, setQuery] = useState("");
  const [missed, setMissed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const gauge = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const still = useReducedMotion();
  const watched = useWatched();

  const film = getFilm(current);
  const list = orders[order];
  const index = rank[order].get(current) ?? 0;
  const isWatched = watched.includes(current);

  const branches = useMemo<BranchPoint[]>(
    () => (order === "story" ? chronologicalOrder.filter((f) => f.branch).map((f) => ({ x: xOf(order, f.slug), dir: -1 })) : []),
    [order],
  );

  const centre = useCallback((slug: string, inOrder: Order, smooth: boolean) => {
    const box = scroller.current;
    if (!box) return;
    box.scrollTo({ left: xOf(inOrder, slug) - box.clientWidth / 2, behavior: smooth ? "smooth" : "instant" });
  }, []);

  // Other pages link straight to a file with /timeline#film-slug.
  useEffect(() => {
    const open = () => {
      const slug = window.location.hash.slice(1).replace(/^film-/, "");
      const known = rank.release.has(slug) ? slug : "iron-man";
      setCurrent(known);
      setOrder("release");
      centre(known, "release", false);
    };
    const frame = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", open);
    };
  }, [centre]);

  const pick = (slug: string, focus = false) => {
    setCurrent(slug);
    centre(slug, order, !still);
    if (focus) nodes.current.get(slug)?.focus({ preventScroll: true });
  };
  const step = (by: number, focus = false) => {
    const next = list[Math.min(list.length - 1, Math.max(0, index + by))];
    pick(next.slug, focus);
  };
  const switchOrder = (next: Order) => {
    setOrder(next);
    centre(current, next, !still);
  };

  const onKey = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowLeft: -1, PageDown: 5, PageUp: -5, Home: -99, End: 99 }[e.key];
    if (move === undefined) return;
    e.preventDefault();
    step(move, true);
  };

  // Mouse drag. Touch already pans natively.
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) > 6) {
      d.moved = true;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - (e.clientX - d.x);
  };
  const onUp = () => { drag.current = null; };

  const search = (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase();
    if (!q) return setMissed(false);
    const hit = list.find((f) => f.title.toLowerCase().startsWith(q)) ?? list.find((f) => f.title.toLowerCase().includes(q));
    setMissed(!hit);
    if (hit) pick(hit.slug);
  };

  const marks = useMemo(() => {
    const seen = new Set<string>();
    return list.flatMap((f, i) => {
      const label = order === "release" ? `Phase ${phaseNames[f.phase - 1]}` : f.setIn;
      if (seen.has(label)) return [];
      seen.add(label);
      return [{ label, x: PAD + i * GAP }];
    });
  }, [list, order]);

  const colors = { "--ground": film.colors[0], "--ink": film.colors[1], "--glyph-accent": film.colors[2], "--glyph-ground": film.colors[0] } as CSSProperties;

  return (
    <>
      <section className={s.desk} aria-labelledby="tl-title">
        <div className={s.head}>
          <h1 id="tl-title">The Sacred Timeline</h1>
          <div className={s.controls}>
            <fieldset className={s.lever}>
              <legend className="vh">Order</legend>
              {(["release", "story"] as const).map((o) => (
                <label key={o}><input type="radio" name="order" value={o} checked={order === o} onChange={() => switchOrder(o)} /><span>{o === "release" ? "Release order" : "Story order"}</span></label>
              ))}
            </fieldset>
            <div className={s.search}>
              <label htmlFor="tl-search" className="vh">Find a film</label>
              <input id="tl-search" type="search" placeholder="Find a film" value={query} onChange={(e) => search(e.target.value)} autoComplete="off" />
              <span role="status">{missed ? "No film by that name" : ""}</span>
            </div>
          </div>
        </div>

        <div className={s.monitor}>
          <div className={s.screen}>
            <Strand scroller={scroller} gauge={gauge} branches={branches} still={still} className={s.strand} />
            <div ref={scroller} className={s.scroller} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClickCapture={(e) => { if (dragged.current) e.stopPropagation(); dragged.current = false; }}>
              <div className={s.track} style={{ width }} role="group" aria-label={`Films in ${order} order. Use the arrow keys to move along.`} onKeyDown={onKey}>
                {marks.map((m) => <span key={m.label} className={s.mark} style={{ left: m.x }}>{m.label}</span>)}
                {releaseOrder.map((f) => {
                  const i = rank[order].get(f.slug) ?? 0;
                  const off = order === "story" && f.branch;
                  return (
                    <button
                      key={f.slug}
                      type="button"
                      ref={(el) => { if (el) nodes.current.set(f.slug, el); else nodes.current.delete(f.slug); }}
                      className={`${s.node} ${i % 2 ? s.below : s.above} ${off ? s.off : ""}`}
                      style={{ "--x": `${PAD + i * GAP}px`, "--ground": f.colors[0], "--ink": f.colors[1], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties}
                      aria-pressed={f.slug === current}
                      tabIndex={f.slug === current ? 0 : -1}
                      onClick={() => pick(f.slug)}
                    >
                      <span className={s.disc}><FilmGlyph slug={f.slug} />{watched.includes(f.slug) && <span className={s.tick}><span className="vh">Watched</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 5 8-10" fill="none" stroke="currentColor" strokeWidth="4" /></svg></span>}</span>
                      <span className={s.label}>{f.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className={s.dash}>
            <div ref={gauge} className={s.gauge} aria-hidden="true"><i /><span>Branch activity</span></div>
            <button type="button" onClick={() => step(-1)} disabled={index === 0}>Previous</button>
            <p>Film {index + 1} of {list.length}<span className={s.keys}>, drag or use the arrow keys</span></p>
            <button type="button" onClick={() => step(1)} disabled={index === list.length - 1}>Next</button>
            <div className={s.vent} aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className={s.office} aria-label="Case file">
        <article className={s.file} aria-live="polite">
          <div className={s.photo} style={colors}><FilmGlyph key={film.slug} slug={film.slug} /></div>
          <div className={s.form}>
            <h2>{film.title}</h2>
            <p className={s.logline}>{film.logline}</p>
            <dl>
              <div><dt>Released</dt><dd>{formatRelease(film.release)}</dd></div>
              <div><dt>Set in</dt><dd>{film.setIn}</dd></div>
              <div><dt>Directed by</dt><dd>{film.director}</dd></div>
              <div><dt>Phase</dt><dd>{phaseNames[film.phase - 1]}</dd></div>
              {film.branch && <div><dt>Variant universe</dt><dd>{film.branch}</dd></div>}
            </dl>
            {film.orderNote && <p className={s.note}>{film.orderNote}</p>}
            <button type="button" className={s.stampButton} aria-pressed={isWatched} onClick={() => toggleWatched(current)}>{isWatched ? "Undo watched" : "Stamp as watched"}</button>
            <Link href={`/stories/${current}`} className={s.discuss} style={{ marginRight: 18 }}>Read the story</Link>{" "}<Link href={`/assemble/${current}`} className={s.discuss}>Talk about it at the table</Link>
            {" "}<Link href={`/mixtape#${current}`} className={s.discuss} style={{ marginLeft: 18 }}>Play its tape</Link>{" "}<Link href={`/star-map#film=${film.slug}`} className={s.discuss} style={{ marginLeft: 18 }}>Fly its route</Link>
          </div>
          {isWatched && <span className={s.stamp} aria-hidden="true">Watched</span>}
        </article>
        <aside className={s.ledger} aria-labelledby="ledger">
          <h2 id="ledger">Your punch card</h2>
          <p><strong>{watched.length}</strong> of {releaseOrder.length} watched. Saved in this browser only.</p>
          <ol>
            {list.map((f) => (
              <li key={f.slug}><button type="button" title={f.title} aria-label={`${f.title}${watched.includes(f.slug) ? ", watched" : ""}`} aria-current={f.slug === current || undefined} data-on={watched.includes(f.slug) || undefined} onClick={() => pick(f.slug)} /></li>
            ))}
          </ol>
          <p className={s.small}>Story order follows Wikipedia and Rotten Tomatoes. A few placements are disputed, and those files say so.</p>
        </aside>
      </section>
    </>
  );
}
