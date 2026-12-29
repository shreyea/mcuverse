"use client";
import { useState, type CSSProperties, type FormEvent } from "react";
import { heroCast } from "@/components/comic/cast";
import { Portrait } from "@/components/comic/Portrait";
import { heroLook } from "@/components/profile/heroLook";
import { roster } from "@/lib/characters";
import { cleanName, MAX_NAME } from "@/lib/chat/types";
import { updateProfile, useProfile } from "@/lib/profile";
import s from "./assemble.module.css";

/** A name and a face. That is all anyone needs to start talking. */
export function SitDown({ go = "Sit down", onReady }: { go?: string; onReady?: () => void }) {
  const me = useProfile(), [name, setName] = useState<string | null>(null), [wrong, setWrong] = useState(false), typed = name ?? me.name;
  const submit = (e: FormEvent) => { e.preventDefault(); const n = cleanName(typed); if (!n) return setWrong(true); updateProfile({ name: n }); onReady?.(); };
  return (
    <form className={s.sit} onSubmit={submit}>
      <fieldset>
        <legend>Who are you sitting down as?</legend>
        <div className={s.faces}>
          {roster.map((h) => (
            <label key={h.id} title={h.name} style={{ "--g": heroLook[h.id].ground } as CSSProperties}>
              <input type="radio" name="face" checked={me.hero === h.id} onChange={() => updateProfile({ hero: h.id })} />
              <span><Portrait who={heroCast[h.id]} /><span className="vh">{h.name}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="chat-name">What should people call you?</label>
      <div className={s.row}>
        <input id="chat-name" type="text" maxLength={MAX_NAME} value={typed} autoComplete="nickname" placeholder="A nickname, not your full name" aria-invalid={wrong || undefined} aria-describedby={wrong ? "chat-wrong" : undefined} onChange={(e) => { setName(e.target.value); setWrong(false); }} />
        <button type="submit">{go}</button>
      </div>
      {wrong && <p id="chat-wrong" className={s.wrong}>Type a name first. Anything you like.</p>}
    </form>
  );
}
