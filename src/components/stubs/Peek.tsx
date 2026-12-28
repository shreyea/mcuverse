"use client";
import Link from "next/link";
import { films } from "@/lib/films";
import { useWatched } from "@/lib/watched";
import { Stubs } from "./Stubs";
import s from "./stubs.module.css";

/** Stubs leaning in from the bottom of a page with a word about what to watch next. */
export function Peek() {
  const watched = useWatched(), next = films.find((f) => !watched.includes(f.slug));
  return (
    <aside className={s.lobby} aria-label="A word from Stubs, the usher"><div className={s.peek}>
      <Stubs mood={!next ? "starry" : watched.length ? "happy" : "wink"} />
      <p className={s.say}>{!next ? "All of them? All of them! Take a bow." : watched.length ? `${watched.length} down. ${next.title} is next.` : "New here? I can fit all 39 around your week."}<br /><Link href="/box-office">{next ? "Plan it at the box office" : "Visit the box office"}</Link></p>
    </div></aside>
  );
}
