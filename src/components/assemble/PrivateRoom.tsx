"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { isCode } from "@/lib/chat";
import { rooms } from "@/lib/rooms";
import { ChatRoom } from "./ChatRoom";
import s from "./assemble.module.css";

const listen = (fn: () => void) => { window.addEventListener("hashchange", fn); return () => window.removeEventListener("hashchange", fn); };

/** The code sits after the # in the address, so it is never sent along when the page is asked for. */
export function PrivateRoom() {
  const code = useSyncExternalStore(listen, () => window.location.hash.slice(1), () => null), [copied, setCopied] = useState("");
  if (code === null) return <div className={s.lone} />;
  if (!isCode(code)) return <section className={s.lone}><h1>No such room</h1><p>The link is missing its code. Ask your friend to send it again.</p><div className={s.row}><Link href="/assemble">Back to all rooms</Link></div></section>;
  const n = [...code].reduce((a, c) => a + c.charCodeAt(0), 0), copy = async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied("Link copied."); } catch { setCopied("Copy the address from your browser instead."); } };
  return (
    <ChatRoom key={code} room={code} title="Private room" question={rooms[n % rooms.length].prompts[0]} place={["bar-2", "roof-1", "night-c"][n % 3]}
      invite={<div className={s.invite}><h2>Bring someone in</h2><p>Code <code>{code}</code></p><button type="button" onClick={copy}>Copy the link</button><p role="status">{copied}</p></div>} />
  );
}
