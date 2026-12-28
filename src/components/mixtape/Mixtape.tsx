"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { listenUrl } from "@/lib/characters";
import { films, getFilm } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { getSong, songs as everySong, songsIn, type Song } from "@/lib/songs";
import { addSongs, readTape, tapeColors, tapeHash, tapeLimit, toggleSong, useTape, type Tape } from "@/lib/tape";
import type { SceneView } from "@/lib/three/stage";
import { MyTape } from "./MyTape";
import { clunk, toggleSound, useSound, wind } from "./sounds";
import s from "./mixtape.module.css";

type Loaded = { kind: "film"; slug: string } | { kind: "mine" } | { kind: "shared"; tape: Tape };
const spot = (i: number, n: number) => (i + 0.5) / n;
/** Short enough for the edge of a case; the full title is what gets read out. */
const spine = (title: string) => title.replace(/^(Captain America|Thor|Avengers|Ant-Man and the Wasp|Black Panther|Spider-Man|The Fantastic Four): /, "").replace(/^Guardians of the Galaxy (?=Vol)/, "Guardians ").replace(/^Doctor Strange in the /, "").replace(/ and the Legend.*/, "");
const pickSongs = (ids: readonly number[]) => ids.map(getSong).filter((x): x is Song => !!x);

export function Mixtape() {
  const [loaded, setLoaded] = useState<Loaded>({ kind: "film", slug: "guardians" });
  const [at, setAt] = useState(() => spot(0, songsIn("guardians").length));
  const [playing, setPlaying] = useState<number | null>(null);
  const [kept, setKept] = useState(false);
  const mine = useTape(), sound = useSound(), still = useReducedMotion();
  const section = useRef<HTMLElement>(null), view = useRef<SceneView | null>(null), latest = useRef(at);

  const film = loaded.kind === "film" ? getFilm(loaded.slug) : null;
  const tape = loaded.kind === "shared" ? loaded.tape : mine;
  const title = film ? film.title : tape.name.trim() || (loaded.kind === "shared" ? "A tape for you" : "My tape");
  const colors = film ? film.colors : tapeColors;
  const list = useMemo(() => (loaded.kind === "film" ? songsIn(loaded.slug) : pickSongs(loaded.kind === "shared" ? loaded.tape.songs : mine.songs)), [loaded, mine.songs]);
  const count = list.length;
  const index = Math.min(count - 1, Math.floor(at * count));
  const song = list[index] as Song | undefined;

  const go = useCallback((p: number) => { latest.current = p; setAt(p); view.current?.progress?.(p); }, []);
  const put = useCallback((next: Loaded, n: number) => { setLoaded(next); setPlaying(null); setKept(false); go(n ? spot(0, n) : 0); }, [go]);

  // The reels report every turn made by hand; the page follows.
  useEffect(() => {
    const host = section.current;
    if (!host) return;
    let last = 0;
    const turned = (e: Event) => {
      const p = (e as CustomEvent<number>).detail, dt = Math.max(8, e.timeStamp - last);
      wind((Math.abs(p - latest.current) / dt) * 1000 * 2.5);
      last = e.timeStamp; latest.current = p; setAt(p);
    };
    const hello = () => view.current?.progress?.(latest.current);
    host.addEventListener("tape:wind", turned);
    host.addEventListener("tape:ready", hello);
    return () => { host.removeEventListener("tape:wind", turned); host.removeEventListener("tape:ready", hello); };
  }, []);

  // /mixtape#ragnarok loads a film. /mixtape#tape=… loads a tape somebody sent.
  useEffect(() => {
    const open = () => {
      const sent = readTape(window.location.hash), slug = window.location.hash.slice(1);
      if (sent) put({ kind: "shared", tape: sent }, sent.songs.length);
      else if (films.some((f) => f.slug === slug)) put({ kind: "film", slug }, songsIn(slug).length);
    };
    const frame = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", open); };
  }, [put]);

  useEffect(() => { view.current?.set?.(playing === null ? ":stop" : ":run"); }, [playing]);

  const show = () => { const top = section.current?.getBoundingClientRect().top ?? 0; if (top < -120) section.current?.scrollIntoView({ behavior: still ? "instant" : "smooth" }); };
  const choose = (slug: string) => { clunk(); put({ kind: "film", slug }, songsIn(slug).length); window.history.replaceState(null, "", `#${slug}`); show(); };
  const jump = (i: number) => { if (i < 0 || i >= count) return; wind(0.8); go(spot(i, count)); setPlaying(null); };
  const loadMine = () => { clunk(); put({ kind: "mine" }, mine.songs.length); window.history.replaceState(null, "", window.location.pathname); show(); };
  const on = song ? mine.songs.includes(song.id) : false, full = mine.songs.length >= tapeLimit;

  return (
    <>
      <section className={s.deck} ref={section} aria-labelledby="mixtape">
        <SceneCanvas scene="tape" mode="deck" pick={film ? film.slug : `${title}|${colors.join()}`} view={view} className={s.scene} label={`A cassette labelled ${title}, in a tape deck. Drag a reel to wind it, or use the slider.`} fallback={<span className={s.blank}>{title}</span>} />
        <div className={s.head}><h1 id="mixtape">The mixtape</h1><p>{everySong.length} songs from {films.length} films. Grab a reel and wind it.</p></div>
        <div className={s.now}>
          {loaded.kind === "shared" && <div className={s.gift}><p>Somebody made you this tape.</p>{kept ? <p role="status">Added to yours.</p> : <button type="button" onClick={() => { addSongs(loaded.tape.songs); setKept(true); }}>Copy the songs to my tape</button>}</div>}
          {song ? (
            <>
              <div aria-live="polite">
                <p className={s.number}>Track {index + 1} of {count}{!film && <>, from <Link href={`/timeline#${song.film}`}>{getFilm(song.film).title}</Link></>}</p>
                <h2 className={s.song}>{song.title}</h2>
                <p className={s.artist}>{song.artist}</p>
              </div>
              {playing === song.id
                ? <><iframe key={song.id} className={s.player} src={`https://embed.music.apple.com/us/song/${song.apple}?theme=dark`} title={`Apple Music player: ${song.title}, ${song.artist}`} height={175} allow="autoplay *; encrypted-media *; clipboard-write" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation" /><p className={s.small}>Press play on Apple’s player. It gives a short preview unless you sign in there.</p></>
                : <Spoiler key={`${loaded.kind}-${song.id}`} film={song.spoils} about="the scene this song plays over"><p className={s.note}>{song.text}</p></Spoiler>}
              <div className={s.acts}>
                {song.apple > 0 && <button type="button" className={s.play} onClick={() => { clunk(0.7); setPlaying(playing === song.id ? null : song.id); }}>{playing === song.id ? "Stop" : "Listen"}</button>}
                <button type="button" aria-pressed={on} disabled={!on && full} onClick={() => { clunk(0.4); toggleSong(song.id); }}>{on ? "On my tape" : full ? "My tape is full" : "Add to my tape"}</button>
                <a href={listenUrl(song.title, song.artist)} target="_blank" rel="noreferrer">Find on Spotify</a>
              </div>
            </>
          ) : <p className={s.note}>This tape is blank. Pick a film below and add a song you like.</p>}
        </div>
        <div className={s.keys} role="group" aria-label="Tape controls">
          <button type="button" onClick={() => jump(index - 1)} disabled={index <= 0} aria-label="Previous track"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M16 2v20L3 12zM30 2v20L17 12z" /></svg></button>
          <input type="range" min={0} max={1000} step={1} value={Math.round(at * 1000)} disabled={!count} onChange={(e) => { const p = Number(e.target.value) / 1000; wind(Math.abs(p - at) * 14); go(p); }} aria-label="Wind the tape" aria-valuetext={song ? `Track ${index + 1}, ${song.title}` : "Blank tape"} style={{ "--at": `${at * 100}%` } as CSSProperties} />
          <button type="button" onClick={() => jump(index + 1)} disabled={index >= count - 1} aria-label="Next track"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 2v20l13-10zM16 2v20l13-10z" /></svg></button>
          <output aria-hidden="true">{String(Math.round(at * 999)).padStart(3, "0").split("").map((d, i) => <b key={i}>{d}</b>)}</output>
          <button type="button" className={s.sound} aria-pressed={sound} onClick={() => { toggleSound(); clunk(0.5); }}>Deck noise {sound ? "on" : "off"}</button>
        </div>
      </section>

      <section className={s.rack} aria-labelledby="shelf">
        <h2 id="shelf" className="vh">Choose a film’s tape</h2>
        <ul>
          {films.map((f) => (
            <li key={f.slug}>
              <button type="button" aria-label={f.title} aria-pressed={film?.slug === f.slug} onClick={() => choose(f.slug)} style={{ "--ground": f.colors[0], "--ink": f.colors[1], "--accent": f.colors[2] } as CSSProperties}><span>{spine(f.title)}</span></button>
            </li>
          ))}
        </ul>
      </section>

      <div className={s.cards}>
        <section className={s.card} aria-labelledby="tracks" style={{ "--ground": colors[0], "--ink": colors[1], "--accent": colors[2] } as CSSProperties}>
          <header><h2 id="tracks">{title}</h2></header>
          {count ? (
            <ol>
              {list.map((x, i) => {
                const has = mine.songs.includes(x.id);
                return (
                  <li key={x.id} aria-current={i === index || undefined}>
                    <button type="button" className={s.track} onClick={() => { jump(i); show(); }}><b>{i + 1}</b><span>{x.title}</span><em>{x.artist}</em></button>
                    <button type="button" className={s.add} aria-pressed={has} disabled={!has && full} aria-label={`${x.title}: on my tape`} onClick={() => { clunk(0.4); toggleSong(x.id); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={has ? "M4 13l5 5L20 6" : "M12 4v16M4 12h16"} /></svg></button>
                  </li>
                );
              })}
            </ol>
          ) : <p className={s.empty}>Nothing recorded yet.</p>}
          {film && <p className={s.more}><Link href={`/timeline#${film.slug}`}>Open the film’s file</Link><Link href={`/assemble/${film.slug}`}>Argue about the soundtrack</Link></p>}
        </section>
        <MyTape tape={mine} onLoad={loadMine} link={() => `${window.location.origin}/mixtape${tapeHash({ ...mine, name: mine.name.trim() })}`} />
      </div>
    </>
  );
}
