"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type PointerEvent } from "react";
import { heroCast } from "@/components/comic/cast";
import { Portrait } from "@/components/comic/Portrait";
import { FilmGlyph } from "@/components/FilmGlyph";
import { roster } from "@/lib/characters";
import { films } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { fanRank, useFan } from "@/lib/quiz";
import { countWords, ensureVariant, limitWords, MAX_WORDS, nexusEvents, nextRank, rankFor, ranks, updateProfile, useProfile } from "@/lib/profile";
import { toggleWatched, useWatched } from "@/lib/watched";
import { Aura } from "./Aura";
import { heroLook } from "./heroLook";
import { saveCard } from "./saveCard";
import s from "./profile.module.css";

const phases = [1, 2, 3, 4, 5, 6] as const;

/** Cropped to the shape of the card's picture, sharp enough to print, small enough to keep in the browser. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1000;
  const k = Math.max(c.width / bitmap.width, c.height / bitmap.height);
  c.getContext("2d")!.drawImage(bitmap, (c.width - bitmap.width * k) / 2, (c.height - bitmap.height * k) * 0.3, bitmap.width * k, bitmap.height * k);
  bitmap.close();
  let url = "";
  for (const quality of [0.86, 0.7, 0.5]) { url = c.toDataURL("image/jpeg", quality); if (url.length < 500_000) break; }
  return url;
}

/** The variance office. You are processed at the front desk: a card, the terminal that prints it, then your file. */
export function ProfileDesk() {
  const fan = useFan();
  const me = useProfile();
  const watched = useWatched();
  const still = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const [back, setBack] = useState(false);
  const [note, setNote] = useState("");
  useEffect(ensureVariant, []);

  const look = heroLook[me.hero] ?? heroLook["iron-man"];
  const code = me.variant || "V0000";
  const name = me.name.trim() || "Unnamed variant";
  const seen = films.filter((f) => watched.includes(f.slug)).length;
  const did = me.nexus.trim() || "Refuses to say", words = countWords(me.nexus);
  const next = nextRank(seen), rank = rankFor(seen), quiz = fan.best >= 0 ? fanRank(fan.best).name : "Not tested";

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse" || !card.current) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    card.current.style.setProperty("--ry", `${x * 16}deg`);
    card.current.style.setProperty("--rx", `${y * -14}deg`);
    card.current.style.setProperty("--shine", `${50 + x * 130}%`);
  };
  const rest = () => { ["--ry", "--rx", "--shine"].forEach((p) => card.current?.style.removeProperty(p)); };

  const photo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const saved = updateProfile({ photo: await shrink(file) });
      setNote(saved ? "Photo added. It’s kept in this browser and goes on your saved card." : "Photo added, but this browser has no room to save it.");
    } catch {
      setNote("That file could not be read as an image. Try a JPG or PNG.");
    }
  };

  const vars = { "--hero": look.ground, "--hero-ink": look.ink, "--accent": look.accent } as CSSProperties;

  return (
    <div className={s.office} style={vars}>
      <section className={s.desk} aria-labelledby="desk">
        <h1 id="desk">Variant processing</h1>
        <p className={s.lede}>Everyone who walks in here gets a card. Yes, even you.</p>

        <div className={s.counter}>
          <div className={s.booth} onPointerMove={tilt} onPointerLeave={rest}>
            <div ref={card} className={s.card} data-back={back || undefined} data-long={did.length > 60 || undefined}>
              <div className={s.front} aria-hidden={back}>
                <header><strong>TVA</strong><span>Variant identification</span><b>{code}</b></header>
                <div className={s.art} data-card-photo>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL, nothing to optimise */}
                  {me.photo ? <img src={me.photo} alt="" /> : <Portrait who={heroCast[me.hero] ?? "ironman"} />}
                  <span className={s.mark}><FilmGlyph slug={look.glyph} /></span>
                </div>
                <div className={s.plate}>
                  <p className={s.name}>{name}</p>
                  <dl>
                    <div><dt>Allegiance</dt><dd>{roster.find((h) => h.id === me.hero)?.name}</dd></div>
                    <div><dt>Quiz rank</dt><dd>{quiz}</dd></div>
                    <div><dt>Nexus event</dt><dd>{did}</dd></div>
                  </dl>
                  <p className={s.stamp}>{rank}</p>
                  <Aura color={look.accent} seed={code} still={still} className={s.aura} />
                </div>
                <div className={s.thread}><p>{seen} of {films.length} films on file</p><ol>{films.map((f) => <li key={f.slug} data-on={watched.includes(f.slug) || undefined} />)}</ol></div>
              </div>
              <div className={s.back} aria-hidden={!back}>
                <p className={s.backTitle}>Films on record</p>
                <ul>
                  {phases.map((p) => {
                    const all = films.filter((f) => f.phase === p), done = all.filter((f) => watched.includes(f.slug)).length;
                    return <li key={p}><span>Phase {p}</span><i><b style={{ width: `${(done / all.length) * 100}%` }} /></i><span>{done}/{all.length}</span></li>;
                  })}
                </ul>
                <p className={s.rule}>If found, do not hand to a Loki. Return to the nearest time door.</p>
              </div>
              <div className={s.gloss} />
            </div>
            <div className={s.cardButtons}>
              <button type="button" onClick={() => setBack(!back)}>{back ? "Show the front" : "Turn it over"}</button>
              <button type="button" onClick={async () => setNote(await saveCard({ me, name, code, rank, look, quiz, did, films: films.map((f) => watched.includes(f.slug)) }))}>{me.photo ? "Save card with my photo" : "Save as image"}</button>
            </div>
            <p className={s.status} role="status">{note}</p>
          </div>

          <div className={s.terminal}>
            <div className={s.screen}>
              <h2>Intake form</h2>
              <label htmlFor="pf-name">Name</label>
              <input id="pf-name" type="text" maxLength={28} value={me.name} placeholder="Type it here" autoComplete="nickname" onChange={(e) => updateProfile({ name: e.target.value })} />
              <fieldset>
                <legend>Allegiance</legend>
                <div className={s.heroes}>
                  {roster.map((h) => (
                    <label key={h.id} title={h.name} style={{ "--g": heroLook[h.id].ground } as CSSProperties}>
                      <input type="radio" name="hero" checked={me.hero === h.id} onChange={() => updateProfile({ hero: h.id })} />
                      <span><FilmGlyph slug={heroLook[h.id].glyph} /><span className="vh">{h.name}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label htmlFor="pf-nexus">What did you do?</label>
              <textarea id="pf-nexus" rows={3} value={me.nexus} placeholder="Confess in your own words" aria-describedby="pf-words" onChange={(e) => updateProfile({ nexus: limitWords(e.target.value) })} />
              <div className={s.words}><p id="pf-words">{words} of {MAX_WORDS} words</p><button type="button" onClick={() => updateProfile({ nexus: nexusEvents[(nexusEvents.indexOf(me.nexus) + 1) % nexusEvents.length] })}>Give me an idea</button></div>
              <div className={s.photoRow}>
                <label className={s.upload}><input type="file" accept="image/*" onChange={photo} /><span>{me.photo ? "Change photo" : "Add your photo"}</span></label>
                {me.photo && <button type="button" onClick={() => { updateProfile({ photo: "" }); setNote("Photo removed."); }}>Remove photo</button>}
              </div>
              <label className={s.switch}>
                <input type="checkbox" role="switch" checked={me.shield} onChange={(e) => updateProfile({ shield: e.target.checked })} />
                <i /><span><strong>Hide spoilers</strong> for films you haven’t stamped</span>
              </label>
            </div>
            <div className={s.base} aria-hidden="true"><i /><i /><i /><span /></div>
          </div>
        </div>
      </section>

      <section className={s.file} aria-labelledby="file">
        <div className={s.folder}>
          <header>
            <h2 id="file">Your file</h2>
            <p>{next ? <><strong>{next[0] - seen} more {next[0] - seen === 1 ? "film" : "films"}</strong> and you make {next[1]}.</> : <strong>Every film on record. Nothing left to prune.</strong>} Stamp each one you’ve seen.</p>
          </header>
          <ol className={s.ladder} aria-label="Ranks">{[...ranks].reverse().map(([n, r]) => <li key={r} data-done={seen >= n || undefined} aria-current={r === rank ? "step" : undefined}><b>{r}</b><span>{n ? `${n} ${n === 1 ? "film" : "films"}` : "On arrival"}</span></li>)}</ol>
          {phases.map((p) => (
            <div key={p} className={s.phase}>
              <h3>Phase {p}</h3>
              <ul>{films.filter((f) => f.phase === p).map((f) => { const on = watched.includes(f.slug); return <li key={f.slug}><button type="button" aria-pressed={on} onClick={() => toggleWatched(f.slug)} style={{ "--g": f.colors[0] } as CSSProperties}><span><FilmGlyph slug={f.slug} /></span>{f.title}{on && <em aria-hidden="true">Seen</em>}</button></li>; })}</ul>
            </div>
          ))}
          <p className={s.out}><Link href="/timeline">See them on the Sacred Timeline</Link></p>
        </div>
      </section>
    </div>
  );
}
