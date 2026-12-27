"use client";
import { useState } from "react";
import { getFilm } from "@/lib/films";
import { getSong } from "@/lib/songs";
import { clearTape, moveSong, nameLimit, nameTape, tapeLimit, toggleSong, type Tape } from "@/lib/tape";
import s from "./mixtape.module.css";

export function MyTape({ tape, link, onLoad }: { tape: Tape; link: () => string; onLoad: () => void }) {
  const [copied, setCopied] = useState<"" | "yes" | string>("");
  const [sure, setSure] = useState(false);
  const count = tape.songs.length;
  const copy = async () => {
    const url = link();
    try { await navigator.clipboard.writeText(url); setCopied("yes"); } catch { setCopied(url); }
  };
  return (
    <section className={`${s.card} ${s.mine}`} aria-labelledby="mine">
      <header>
        <h2 id="mine">Make your own</h2>
        <label htmlFor="tape-name">Write on the label</label>
        <input id="tape-name" value={tape.name} maxLength={nameLimit} placeholder="My tape" autoComplete="off" onChange={(e) => { nameTape(e.target.value); setCopied(""); }} />
      </header>
      {count ? (
        <>
          <ol>
            {tape.songs.map((id, i) => {
              const x = getSong(id)!;
              return (
                <li key={id}>
                  <p className={s.track}><b>{i + 1}</b><span>{x.title}</span><em>{getFilm(x.film).title}</em></p>
                  <span className={s.shift}>
                    <button type="button" disabled={i === 0} aria-label={`Move ${x.title} up`} onClick={() => { moveSong(id, -1); setCopied(""); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7" /></svg></button>
                    <button type="button" disabled={i === count - 1} aria-label={`Move ${x.title} down`} onClick={() => { moveSong(id, 1); setCopied(""); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg></button>
                    <button type="button" aria-label={`Take ${x.title} off`} onClick={() => { toggleSong(id); setCopied(""); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className={s.room}>{count} of {tapeLimit}. Kept in this browser.</p>
          <div className={s.acts}>
            <button type="button" className={s.play} onClick={onLoad}>Put it in the deck</button>
            <button type="button" onClick={copy}>{copied === "yes" ? "Link copied" : "Copy a link to it"}</button>
            {sure ? <><button type="button" onClick={() => { clearTape(); setSure(false); setCopied(""); }}>Yes, erase it</button><button type="button" onClick={() => setSure(false)}>Keep it</button></> : <button type="button" onClick={() => setSure(true)}>Erase</button>}
          </div>
          <p role="status" className="vh">{copied === "yes" ? "Link copied" : ""}</p>
          {copied && copied !== "yes" && <p className={s.manual}><label htmlFor="tape-link">Copy this link</label><input id="tape-link" readOnly value={copied} onFocus={(e) => e.target.select()} /></p>}
        </>
      ) : <p className={s.empty}>Press the plus beside any song. Up to {tapeLimit} fit. Then name it, play it here, or send a friend the link.</p>}
    </section>
  );
}
