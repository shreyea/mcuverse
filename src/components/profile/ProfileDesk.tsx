"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type PointerEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { roster } from "@/lib/characters";
import { films } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { fanRank, useFan } from "@/lib/quiz";
import { ensureVariant, nexusEvents, nextRank, rankFor, updateProfile, useProfile } from "@/lib/profile";
import { useWatched } from "@/lib/watched";
import { Aura } from "./Aura";
import { heroLook } from "./heroLook";
import { saveCard } from "./saveCard";
import s from "./profile.module.css";

const phases = [1, 2, 3, 4, 5, 6] as const;

/** Bars drawn from the variant number, so every card has its own. */
export const barsFor = (code: string) => Array.from({ length: 34 }, (_, i) => 1 + ((code.charCodeAt(i % Math.max(1, code.length)) * (i + 3) * 7) % 4 || 0));

async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 450;
  const k = Math.max(c.width / bitmap.width, c.height / bitmap.height);
  c.getContext("2d")!.drawImage(bitmap, (c.width - bitmap.width * k) / 2, (c.height - bitmap.height * k) / 2, bitmap.width * k, bitmap.height * k);
  bitmap.close();
  return c.toDataURL("image/jpeg", 0.82);
}

export function ProfileDesk() {
  const fan = useFan();
  const me = useProfile();
  const watched = useWatched();
  const still = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const [back, setBack] = useState(false);
  const [note, setNote] = useState("");
  const edit = useRef<HTMLDialogElement>(null);
  useEffect(ensureVariant, []);

  const look = heroLook[me.hero] ?? heroLook["iron-man"];
  const code = me.variant || "V0000";
  const name = me.name.trim() || "Unnamed variant";
  const seen = films.filter((f) => watched.includes(f.slug));
  const next = nextRank(seen.length);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse" || !card.current) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    card.current.style.setProperty("--ry", `${x * 22}deg`);
    card.current.style.setProperty("--rx", `${y * -16}deg`);
    card.current.style.setProperty("--shine", `${50 + x * 130}%`);
  };
  const rest = () => { ["--ry", "--rx", "--shine"].forEach((p) => card.current?.style.removeProperty(p)); };

  const photo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const saved = updateProfile({ photo: await shrink(file) });
      setNote(saved ? "Photo added. It stays in this browser." : "Photo added, but this browser has no room to save it.");
    } catch {
      setNote("That file could not be read as an image. Try a JPG or PNG.");
    }
  };

  const vars = { "--hero": look.ground, "--hero-ink": look.ink, "--glyph-accent": look.accent, "--glyph-ground": look.ground } as CSSProperties;

  return (
    <div className={s.desk} style={vars}>
      <section className={s.stage} aria-label="Your identity card" onPointerMove={tilt} onPointerLeave={rest}>
        <h1 className="vh">Your TVA card</h1>
        <div className={s.door} aria-hidden="true"><i /><i /><i /></div>
        <div ref={card} className={s.card} data-back={back || undefined}>
          <div className={s.front} aria-hidden={back}>
            <header><strong>TVA</strong><span>Time Variance Authority<br />Variant identification</span></header>
            <div className={s.photo} data-card-photo>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL, nothing to optimise */}
              {me.photo ? <img src={me.photo} alt="" /> : <FilmGlyph slug={look.glyph} />}
            </div>
            <div className={s.who}>
              <p className={s.name}>{name}</p>
              <dl>
                <div><dt>Variant</dt><dd>{code}</dd></div>
                <div><dt>Standing</dt><dd>{rankFor(seen.length)}</dd></div>
                {fan.best >= 0 && <div><dt>Quiz rank</dt><dd>{fanRank(fan.best).name}</dd></div>}
                <div><dt>Allegiance</dt><dd>{roster.find((h) => h.id === me.hero)?.name}</dd></div>
              </dl>
            </div>
            <div className={s.event}><span>Nexus event</span><p>{me.nexus}</p></div>
            <div className={s.foot}>
              <div className={s.bars}>{barsFor(code).map((w, i) => <i key={i} style={{ width: w * 1.6, opacity: i % 2 ? 0 : 1 }} />)}</div>
              <Aura color={look.accent} seed={code} still={still} className={s.aura} />
            </div>
          </div>
          <div className={s.back} aria-hidden={!back}>
            <p className={s.backTitle}>Films on record</p>
            <p className={s.count}><strong>{seen.length}</strong> of {films.length}</p>
            <ul>
              {phases.map((p) => {
                const all = films.filter((f) => f.phase === p), done = all.filter((f) => watched.includes(f.slug)).length;
                return <li key={p}><span>Phase {p}</span><i><b style={{ width: `${(done / all.length) * 100}%` }} /></i><span>{done}/{all.length}</span>{done === all.length && <em>Complete</em>}</li>;
              })}
            </ul>
            <p className={s.rule}>If found, please do not hand to a Loki. Return to the nearest time door.</p>
          </div>
          <div className={s.gloss} />
        </div>
        <div className={s.cardButtons}>
          <button type="button" aria-haspopup="dialog" onClick={() => edit.current?.showModal()}>{me.name.trim() ? "Edit your card" : "Put your name on it"}</button>
          <button type="button" onClick={() => setBack(!back)}>{back ? "Show the front" : "Turn it over"}</button>
          <button type="button" onClick={async () => setNote((await saveCard({ me, name, code, rank: rankFor(seen.length), look, seen: seen.length, total: films.length })) ? "Card saved to your downloads." : "The image could not be made in this browser.")}>Save as image</button>
        </div>
        <p className={s.status} role="status">{note}</p>
        <p className={s.next}>{next ? <><strong>{next[0] - seen.length} more {next[0] - seen.length === 1 ? "film" : "films"}</strong> until you make {next[1]}. </> : <strong>Every film on record. Nothing left to prune. </strong>}<Link href="/timeline">Stamp films on the timeline</Link></p>
      </section>

      <dialog ref={edit} className={s.form} aria-labelledby="form" onClick={(e) => { if (e.target === e.currentTarget) edit.current?.close(); }}><div>
        <div className={s.formTop}><h2 id="form">Your details</h2><button type="button" onClick={() => edit.current?.close()}>Done</button></div>
        <p className={s.lede}>The card changes as you go. Everything stays in this browser.</p>
        <label htmlFor="pf-name">Name</label>
        <input id="pf-name" type="text" maxLength={28} value={me.name} placeholder="What should we call you?" autoComplete="nickname" onChange={(e) => updateProfile({ name: e.target.value })} />
        <fieldset>
          <legend>Allegiance</legend>
          <div className={s.heroes}>
            {roster.map((h) => (
              <label key={h.id} title={h.name} style={{ "--hero": heroLook[h.id].ground, "--hero-ink": heroLook[h.id].ink, "--glyph-accent": heroLook[h.id].accent, "--glyph-ground": heroLook[h.id].ground } as CSSProperties}>
                <input type="radio" name="hero" checked={me.hero === h.id} onChange={() => updateProfile({ hero: h.id })} />
                <span><FilmGlyph slug={heroLook[h.id].glyph} /><span className="vh">{h.name}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="pf-nexus">Nexus event</label>
        <select id="pf-nexus" value={me.nexus} onChange={(e) => updateProfile({ nexus: e.target.value })}>{nexusEvents.map((n) => <option key={n}>{n}</option>)}</select>
        <div className={s.photoRow}>
          <label className={s.upload}><input type="file" accept="image/*" onChange={photo} /><span>{me.photo ? "Change photo" : "Add a photo"}</span></label>
          {me.photo && <button type="button" onClick={() => { updateProfile({ photo: "" }); setNote("Photo removed."); }}>Remove photo</button>}
        </div>
        <label className={s.switch}>
          <input type="checkbox" role="switch" checked={me.shield} onChange={(e) => updateProfile({ shield: e.target.checked })} />
          <i /><span><strong>Spoiler shield</strong> Covers endings for any film you have not stamped as watched.</span>
        </label>
      </div></dialog>
    </div>
  );
}
