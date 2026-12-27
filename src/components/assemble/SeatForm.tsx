"use client";
import { useState, type FormEvent } from "react";
import { roster } from "@/lib/characters";
import { connected, type Who } from "@/lib/board";
import { updateProfile, useProfile } from "@/lib/profile";
import { Badge } from "./Badge";
import type { Act } from "./useBoard";
import s from "./assemble.module.css";

export function SeatForm({ who, act }: { who: Who | null; act: Act }) {
  const me = useProfile();
  const [typed, setTyped] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const name = typed ?? who?.seat?.name ?? me.name;
  const hero = roster.find((h) => h.id === me.hero)?.name ?? "Iron Man";
  if (!who) return <p className={s.seatForm}>Finding you a chair.</p>;

  const run = async (job: () => Promise<unknown>) => { setBusy(true); await job(); setBusy(false); };

  if (!who.signedIn) {
    const invite = (e: FormEvent) => { e.preventDefault(); run(async () => { if (await act((b) => b.invite(email.trim()))) setSent(true); }); };
    return sent ? (
      <div className={s.seatForm} role="status"><h2>Check your email</h2><p>We sent a sign-in link to {email.trim()}. Open it in this browser and your chair will be waiting.</p><button type="button" className={s.quiet} onClick={() => setSent(false)}>Use another address</button></div>
    ) : (
      <form className={s.seatForm} onSubmit={invite}>
        <h2>Pull up a chair</h2>
        <p>Reading is open to everyone. To post or vote, sign in with a link we email you. No password, and nobody else sees your address.</p>
        <label htmlFor="seat-email">Email</label>
        <div className={s.row}><input id="seat-email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /><button type="submit" disabled={busy}>Send my link</button></div>
      </form>
    );
  }

  const sit = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    run(async () => { if (await act((b) => b.sit(clean, me.hero), who.seat ? "Seat updated." : `Welcome to the table, ${clean}.`)) { updateProfile({ name: clean }); setTyped(null); } });
  };
  const same = who.seat && who.seat.name === name.trim() && who.seat.hero === me.hero;
  return (
    <form className={s.seatForm} onSubmit={sit}>
      <h2>{who.seat ? <><Badge hero={who.seat.hero} /> {who.seat.name}</> : "Pull up a chair"}</h2>
      <label htmlFor="seat-name">{who.seat ? "Name on your tickets" : `You’re on ${hero}’s side of the table. What name goes on your tickets?`}</label>
      <div className={s.row}>
        <input id="seat-name" required minLength={2} maxLength={28} autoComplete="nickname" value={name} onChange={(e) => setTyped(e.target.value)} />
        {!same && <button type="submit" disabled={busy}>{who.seat ? "Save seat" : "Sit down"}</button>}
      </div>
      {!connected && <p className={s.local}>The shared kitchen isn’t connected yet. Until it is, your tickets stay in this browser and nobody else can see them.</p>}
      {who.seat && (sure ? (
        <div className={s.row}><p>Remove your seat, your tickets and your votes for good?</p><button type="button" disabled={busy} onClick={() => run(async () => { if (await act((b) => b.leave(), "Your seat and everything you wrote are gone.")) setSure(false); })}>Remove it all</button><button type="button" className={s.quiet} onClick={() => setSure(false)}>Keep my seat</button></div>
      ) : (
        <div className={s.row}>{connected && <button type="button" className={s.quiet} onClick={() => run(() => act((b) => b.signOut(), "Signed out."))}>Sign out</button>}<button type="button" className={s.quiet} onClick={() => setSure(true)}>Leave for good</button></div>
      ))}
    </form>
  );
}
