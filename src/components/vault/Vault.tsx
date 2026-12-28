"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { getFilm } from "@/lib/films";
import { useProfile } from "@/lib/profile";
import type { SceneView } from "@/lib/three/stage";
import { combination, lockVault, lots, openVault, toggleMine, useVault, WORTHY, type Lot, type Owner } from "@/lib/vault";
import { useWatched } from "@/lib/watched";
import { noises, swing, tick, toggleSound, tumbler, useSound } from "./sounds";
import s from "./vault.module.css";

const number = (l: Lot) => lots.indexOf(l) + 1;
const words = ["first", "second", "third"];

function Door() {
  const { open, cracked } = useVault(), sound = useSound();
  const view = useRef<SceneView | null>(null), box = useRef<HTMLElement>(null), step = useRef(0), wait = useRef(0), last = useRef(0);
  const [n, setN] = useState(0), [found, setFound] = useState(0);
  // A tumbler falls when the dial rests on the right number, not when it sweeps past.
  const settle = useCallback((v: number) => {
    setN(v);
    if (v !== last.current) { last.current = v; tick(); }
    clearTimeout(wait.current);
    wait.current = window.setTimeout(() => {
      if (step.current > 2 || v !== combination[step.current].n) return;
      step.current += 1; setFound(step.current); view.current?.set?.(`t${step.current}`); tumbler();
      if (step.current === 3) wait.current = window.setTimeout(() => { swing(); openVault(true); }, 500);
    }, 420);
  }, []);
  useEffect(() => {
    const el = box.current, on = (e: Event) => settle((e as CustomEvent<number>).detail);
    el?.addEventListener("vault:dial", on);
    return () => { el?.removeEventListener("vault:dial", on); clearTimeout(wait.current); };
  }, [settle]);
  const lock = () => { step.current = 0; setFound(0); lockVault(); };

  return (
    <section ref={box} className={s.door} id="door" aria-labelledby="vault">
      <SceneCanvas scene="door" pick={open ? "open" : "shut"} view={view} className={s.doorView} label={open ? "A round steel vault door, standing open on a room of golden deposit boxes" : "A round steel vault door with a numbered dial in the middle"} />
      <div className={s.desk}>
        <h1 id="vault">The vault</h1>
        {open ? (
          <div className={s.card}>
            <p className={s.clue} role="status">{cracked ? "You cracked it. Lot 11 is yours to open too." : "The staff entrance it is. Nobody saw anything."}</p>
            <div className={s.row}><a className={s.go} href="#sale">See tonight’s sale</a><button type="button" onClick={lock}>Lock it again</button></div>
          </div>
        ) : (
          <div className={s.card}>
            <p className={s.lead}>Ten impossible objects are inside. Turn the dial to three numbers and rest on each one.</p>
            <ol className={s.slots} aria-label="Numbers found">{combination.map((c, i) => <li key={c.n} data-on={i < found}>{i < found ? c.n : "?"}</li>)}</ol>
            <p className={s.clue} role="status">{found < 3 ? <><b>The {words[found]} number</b> {combination[found].clue}</> : "That’s all three. Stand back."}</p>
            <label className={s.dial}><span>Dial</span><output>{n}</output><input type="range" min={0} max={99} value={n} aria-label="Turn the dial" onChange={(e) => { const v = Number(e.target.value); view.current?.progress?.(v); settle(v); }} /></label>
            <div className={s.row}><button type="button" onClick={() => { swing(); openVault(false); }}>Use the staff entrance</button><button type="button" aria-pressed={sound} onClick={toggleSound}>Sound {sound ? "on" : "off"}</button></div>
          </div>
        )}
      </div>
    </section>
  );
}

function Sale() {
  const { mine, cracked } = useVault(), { name } = useProfile();
  return (
    <section className={s.sale} id="sale" aria-labelledby="sale-title">
      <header><h2 id="sale-title">Tonight’s sale</h2><p>{mine.length ? `${mine.length} ${mine.length === 1 ? "lot" : "lots"} reserved for ${name || "you"}.` : "Put a red dot on anything you cannot live without."}</p></header>
      <ol>{lots.map((l) => <li key={l.id}><a href={`#${l.id}`}><b>{number(l)}</b><span><strong>{l.name}</strong>{l.id === "carrier" && !cracked ? "Sealed until you crack the door" : l.line}</span><em>{l.estimate}</em><i data-on={mine.includes(l.id)}>{mine.includes(l.id) && <span className="vh">Reserved</span>}</i></a></li>)}</ol>
    </section>
  );
}

/** Neighbouring secrets from the same film share one cover. */
function Owners({ owners }: { owners: Owner[] }) {
  const groups: { spoils?: string; list: Owner[] }[] = [];
  for (const o of owners) { const key = o.spoils ? o.film : undefined, prev = groups[groups.length - 1]; if (prev && prev.spoils === key) prev.list.push(o); else groups.push({ spoils: key, list: [o] }); }
  return <ol className={s.owners}>{groups.map((g) => <li key={g.list[0].who + g.list[0].film}><Spoiler film={g.spoils} about="who had it next">{g.list.map((o) => <p key={o.who + o.text}><b>{o.who}</b>{o.text} <Link href={`/timeline#${o.film}`}>{getFilm(o.film).title}</Link></p>)}</Spoiler></li>)}</ol>;
}

function Room() {
  const { cracked, mine } = useVault(), watched = useWatched(), worthy = watched.length >= WORTHY;
  const [at, setAt] = useState(0), [on, setOn] = useState(""), [done, setDone] = useState("");
  const view = useRef<SceneView | null>(null), room = useRef<HTMLElement>(null), timer = useRef(0), lift = useRef<() => void>(() => {});
  const lot = lots[at], side = (i: number) => (i % 2 ? "left" : "right");

  useEffect(() => {
    const seen = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { const i = Number((e.target as HTMLElement).dataset.lot); setAt(i); setOn(""); clearTimeout(timer.current); } }, { rootMargin: "-55% 0px -44% 0px" });
    room.current?.querySelectorAll("article").forEach((a) => seen.observe(a));
    return () => { seen.disconnect(); clearTimeout(timer.current); };
  }, []);

  const act = (l: Lot) => {
    const undo = on === l.id, strong = l.id === "mjolnir" && worthy;
    clearTimeout(timer.current);
    if (undo) { view.current?.set?.(":rest"); setOn(""); return; }
    noises[strong ? "worthy" : l.id]?.(); view.current?.set?.(strong ? ":worthy" : ":act"); setOn(l.id); setDone(l.id);
    if (l.hold && !strong) timer.current = window.setTimeout(() => { view.current?.set?.(":rest"); setOn(""); }, l.hold * 1000);
  };
  useEffect(() => { lift.current = () => { if (on !== "mjolnir") act(lots[0]); }; });
  useEffect(() => { const el = room.current, go = () => lift.current(); el?.addEventListener("vault:lift", go); return () => el?.removeEventListener("vault:lift", go); }, []);

  return (
    <section ref={room} className={s.room} style={{ "--wall": lot.wall, "--ink": lot.ink } as CSSProperties} data-spell={on === "scepter"} aria-label="The viewing room">
      <div className={s.stage} data-side={side(at)}><SceneCanvas scene="lots" pick={`${lot.id}|${side(at)}`} view={view} className={s.lots} label={`${lot.name}, on a stone plinth. Drag to turn it.`} /></div>
      <div className={s.list}>
        {lots.map((l, i) => {
          const sealed = l.id === "carrier" && !cracked, strong = l.id === "mjolnir" && worthy, back = strong ? "Set it down" : l.back, active = on === l.id;
          return (
            <article key={l.id} id={l.id} data-lot={i} data-now={i === at} data-side={side(i)} style={{ "--ink": l.ink, "--wall": l.wall } as CSSProperties} aria-labelledby={`${l.id}-name`}>
              <div>
                <p className={s.no}>Lot {i + 1}</p>
                <h2 id={`${l.id}-name`}>{l.name}</h2>
                <p className={s.line}>{l.line}</p>
                {sealed ? <p className={s.after}>It rattles. <a href="#door">Go back and crack the door</a> to open this one.</p> : <>
                  <div className={s.row}>
                    <button type="button" className={s.act} aria-disabled={active && !back} onClick={() => { if (!active || back) act(l); }}>{active && back ? back : l.act}</button>
                    <button type="button" className={s.dot} aria-pressed={mine.includes(l.id)} onClick={() => toggleMine(l.id)}><i />{mine.includes(l.id) ? "Reserved for you" : "Reserve it"}</button>
                  </div>
                  <div className={s.after} role="status">{done === l.id && (l.id === "mjolnir" ? <p>{strong ? "It came up as if it weighed nothing. The room has gone very quiet." : `${l.after} You have stamped ${watched.length} of the ${WORTHY} films it seems to expect.`}</p> : <Spoiler film={l.spoils} about="what it just did"><p>{l.after}</p></Spoiler>)}</div>
                </>}
                <dl><div><dt>Made of</dt><dd>{l.made}</dd></div><div><dt>Maker</dt><dd>{l.by}</dd></div><div><dt>Estimate</dt><dd>{l.estimate}</dd></div><div><dt>Condition</dt><dd>{l.condition}</dd></div></dl>
                {!sealed && <><h3>Who has held it</h3><Owners owners={l.owners} /></>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Vault() {
  return <><Door /><Sale /><Room /></>;
}
