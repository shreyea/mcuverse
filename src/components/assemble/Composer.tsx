"use client";
import { useRef, useState, type FormEvent } from "react";
import type { Kind } from "@/lib/board";
import { films } from "@/lib/films";
import type { Room } from "@/lib/rooms";
import type { Act } from "./useBoard";
import s from "./assemble.module.css";

const kinds: { id: Kind; label: string; hint: string }[] = [
  { id: "talk", label: "Talk", hint: "Say it. Someone will second it." },
  { id: "theory", label: "Theory", hint: "What do you think is really going on?" },
  { id: "vote", label: "Table vote", hint: "Ask the table to settle something." },
  { id: "rewatch", label: "Rewatch night", hint: "Which film, and how will you watch together?" },
];
/** A Date as the local time a datetime-local field expects. */
const field = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export function Composer({ room, act }: { room: Room; act: Act }) {
  const [kind, setKind] = useState<Kind>("talk");
  const [body, setBody] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [at, setAt] = useState("");
  const [spoils, setSpoils] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const text = useRef<HTMLTextAreaElement>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const picks = options.map((o) => o.trim()).filter(Boolean), when = at ? new Date(at) : null;
    if (body.trim().length < 2) { setWrong("Write something on the ticket first."); text.current?.focus(); return; }
    if (kind === "vote" && picks.length < 2) { setWrong("A vote needs at least two choices."); return; }
    if (kind === "rewatch" && (!when || when.getTime() < Date.now())) { setWrong("Pick a time that hasn’t happened yet."); return; }
    setWrong("");
    setBusy(true);
    const done = await act((b) => b.add({ room: room.slug, kind, body: body.trim(), spoils: spoils || undefined, options: kind === "vote" ? picks : undefined, startsAt: kind === "rewatch" ? when!.toISOString() : undefined }), "Order up. Your ticket is on the rail.");
    setBusy(false);
    if (!done) return;
    setBody(""); setOptions(["", ""]); setAt(""); setSpoils(""); setKind("talk");
  };

  return (
    <form className={s.composer} onSubmit={submit}>
      <h2>Write a ticket</h2>
      <fieldset className={s.kinds}>
        <legend className="vh">What kind of ticket?</legend>
        {kinds.map((k) => <label key={k.id}><input type="radio" name="kind" checked={kind === k.id} onChange={() => { setKind(k.id); if (k.id === "rewatch" && !at) setAt(field(new Date(Date.now() + 864e5))); }} /><span>{k.label}</span></label>)}
      </fieldset>
      <label htmlFor="ticket-body">{kinds.find((k) => k.id === kind)!.hint}</label>
      <textarea id="ticket-body" ref={text} rows={4} maxLength={1200} value={body} onChange={(e) => setBody(e.target.value)} />
      {body.length > 1000 && <p>{1200 - body.length} characters left</p>}
      <div className={s.starters}>
        <p>Stuck? Start from one of these.</p>
        {room.prompts.map((p) => <button key={p} type="button" onClick={() => { setBody(`${p} `); text.current?.focus(); }}>{p}</button>)}
      </div>
      {kind === "vote" && (
        <fieldset className={s.options}>
          <legend>Choices</legend>
          {options.map((o, i) => <input key={i} aria-label={`Choice ${i + 1}`} maxLength={60} value={o} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />)}
          {options.length < 4 && <button type="button" className={s.quiet} onClick={() => setOptions([...options, ""])}>Add a choice</button>}
        </fieldset>
      )}
      {kind === "rewatch" && <><label htmlFor="ticket-time">Starts at, in your time zone</label><input id="ticket-time" type="datetime-local" required value={at} onChange={(e) => setAt(e.target.value)} /></>}
      <label htmlFor="ticket-spoils">{room.film ? "Does it give away another film?" : "Does it give a film away?"}</label>
      <select id="ticket-spoils" value={spoils} onChange={(e) => setSpoils(e.target.value)}><option value="">No spoilers</option>{films.filter((f) => f.slug !== room.film).map((f) => <option key={f.slug} value={f.slug}>{f.title}</option>)}</select>
      {wrong && <p className={s.wrong} role="alert">{wrong}</p>}
      <button type="submit" disabled={busy}>{busy ? "Sending" : "Hang it up"}</button>
    </form>
  );
}
