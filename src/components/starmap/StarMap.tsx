"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { films, getFilm } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { getPlace, places, routes, stopsAt, type Stop } from "@/lib/places";
import { useWatched } from "@/lib/watched";
import s from "./starmap.module.css";

type View = { place: string; film: string; stop: number };
const phases = ["One", "Two", "Three", "Four", "Five", "Six"];
const groups = [{ title: "Out in space", list: places.filter((p) => !p.at && !p.elsewhere) }, { title: "Not on any chart", list: places.filter((p) => p.elsewhere) }, { title: "On Earth", list: places.filter((p) => p.at) }];
/** "#knowhere" opens a place, "#film=guardians" lays out a route. */
const read = (hash: string): View | null => {
  const id = decodeURIComponent(hash.slice(1));
  if (id.startsWith("film=") && routes[id.slice(5)]) return { film: id.slice(5), stop: 0, place: routes[id.slice(5)][0].place };
  return getPlace(id) ? { place: id, film: "", stop: 0 } : null;
};

function Happened({ stop, onFilm }: { stop: Stop; onFilm: (slug: string) => void }) {
  const film = getFilm(stop.film);
  return <li><button type="button" onClick={() => onFilm(stop.film)} aria-label={`Fly the route of ${film.title}`}>{film.title}</button><Spoiler film={stop.spoils ? stop.film : undefined} about="what happens here"><p>{stop.text}</p></Spoiler></li>;
}

export function StarMap() {
  const [view, setView] = useState<View>({ place: "", film: "", stop: 0 }), [flying, setFlying] = useState(false);
  const root = useRef<HTMLElement>(null), still = useReducedMotion(), watched = useWatched();
  const { place, film, stop } = view, at = getPlace(place), route = film ? routes[film] : [], last = stop >= route.length - 1;
  const been = useMemo(() => new Set(watched.flatMap((w) => (routes[w] ?? []).map((x) => x.place))), [watched]);

  const go = useCallback((id: string) => { setFlying(false); setView((v) => { const n = routes[v.film]?.findIndex((x) => x.place === id) ?? -1; return n >= 0 ? { ...v, place: id, stop: n } : { place: id, film: "", stop: 0 }; }); }, []);
  const choose = (slug: string) => { setFlying(false); setView(slug ? { film: slug, stop: 0, place: routes[slug][0].place } : { film: "", stop: 0, place: "" }); };
  const step = (n: number) => { setFlying(false); setView((v) => ({ ...v, stop: n, place: routes[v.film][n].place })); };
  const fly = () => { if (flying) { setFlying(false); return; } if (last) setView((v) => ({ ...v, stop: 0, place: route[0].place })); setFlying(true); };

  useEffect(() => {
    const open = () => { const v = read(location.hash); if (v) { setFlying(false); setView(v); } };
    const frame = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", open); };
  }, []);
  useEffect(() => {
    const el = root.current, on = (e: Event) => go((e as CustomEvent<string>).detail);
    el?.addEventListener("map:pick", on);
    return () => el?.removeEventListener("map:pick", on);
  }, [go]);
  // Flying: stay long enough to read, then hop to the next stop.
  useEffect(() => {
    if (!flying) return;
    const timer = setTimeout(() => {
      if (last) { setFlying(false); return; }
      setView((v) => ({ ...v, stop: v.stop + 1, place: routes[v.film][v.stop + 1].place }));
    }, last ? 2500 : 4600);
    return () => clearTimeout(timer);
  }, [flying, stop, last]);

  const here = place ? stopsAt(place).filter((x) => x.film !== film) : [];
  const jump = (id: string) => { go(id); root.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" }); };

  return (
    <>
      <section ref={root} className={s.map} data-map aria-labelledby="star-map">
        <SceneCanvas scene="map" pick={`${place}|${film}|${stop}`} className={s.sky} label={at ? `${at.name}, drawn as a comic book world` : "A comic book cosmos with a planet for every world in the films"} fallback={<p className={s.loading}>Inking the stars</p>} />
        <div className={s.pins}>{places.map((p) => <button key={p.id} type="button" tabIndex={-1} aria-hidden="true" data-pin={p.id} data-here={p.id === place} onClick={() => go(p.id)}>{p.name}</button>)}</div>
        <div className={s.panel}>
          <h1 id="star-map">Star map</h1>
          <div className={s.pick}>
            <label><span>Fly a film’s route</span><select value={film} onChange={(e) => choose(e.target.value)}><option value="">Choose a film</option>{phases.map((p, i) => <optgroup key={p} label={`Phase ${p}`}>{films.filter((f) => f.phase === i + 1).map((f) => <option key={f.slug} value={f.slug}>{f.title}</option>)}</optgroup>)}</select></label>
            <div className={s.zoom}><button type="button" aria-pressed={!place} onClick={() => { setFlying(false); setView({ place: "", film: "", stop: 0 }); }}>All of space</button><button type="button" aria-pressed={place === "earth"} onClick={() => go("earth")}>Down to Earth</button></div>
          </div>
          {film && (
            <div className={s.route}>
              <p className={s.count}><b>{getFilm(film).title}</b>{route.length > 1 ? `Stop ${stop + 1} of ${route.length}` : "One stop"}</p>
              {route.length > 1 && <ol>{route.map((r, i) => <li key={i}><button type="button" data-done={i <= stop} aria-current={i === stop ? "step" : undefined} aria-label={`Stop ${i + 1}: ${getPlace(r.place)!.name}`} onClick={() => step(i)}>{i + 1}</button></li>)}</ol>}
              {route.length > 1 && <div className={s.keys}><button type="button" disabled={!stop} onClick={() => step(stop - 1)}>Back</button><button type="button" className={s.fly} onClick={fly}>{flying ? "Pause" : last ? "Fly it again" : "Fly it"}</button><button type="button" disabled={last} onClick={() => step(stop + 1)}>Next</button></div>}
            </div>
          )}
          {at ? (
            <div className={s.note} key={`${place}${film}${stop}`}>
              <div aria-live="polite"><h2>{at.name}</h2>{film && route[stop]?.place === place ? <Spoiler film={route[stop].spoils ? film : undefined} about={`what happens at ${at.name}`}><p className={s.now}>{route[stop].text}</p></Spoiler> : <p className={s.now}>{at.what}</p>}</div>
              {place === "earth" && <p>Pick a pin. New York and Queens are drawn further apart than they are, so you can tell them from each other.</p>}
              {here.length > 0 && <><h3>{film ? "Who else came here" : "What happened here"}</h3><ul>{here.map((h, i) => <Happened key={h.film + i} stop={h} onFilm={choose} />)}</ul></>}
            </div>
          ) : <p className={s.hint}>{places.length} places from {films.length} films. Drag to look around, pick a world, or choose a film and follow it.</p>}
        </div>
      </section>

      <section className={s.index} aria-labelledby="places">
        <header><h2 id="places">Every place</h2><p>{been.size ? `You have been to ${been.size} of ${places.length - 1}, going by the films you’ve stamped on the timeline.` : <>Stamp films on <Link href="/timeline">the timeline</Link> and the places you’ve been turn yellow.</>}</p></header>
        <div className={s.groups}>{groups.map((g) => <div key={g.title}><h3>{g.title}</h3><ul>{g.list.map((p) => { const n = new Set(stopsAt(p.id).map((x) => x.film)).size; return <li key={p.id}><button type="button" data-been={been.has(p.id)} onClick={() => jump(p.id)}>{p.name}{been.has(p.id) && <span className="vh">, visited</span>}{n > 0 && <small>{n} {n === 1 ? "film" : "films"}</small>}</button></li>; })}</ul></div>)}</div>
        <p className={s.small}>No two films agree on a chart of space, so where the worlds sit is our own arrangement. Some close neighbours on Earth are nudged apart.</p>
      </section>
    </>
  );
}
