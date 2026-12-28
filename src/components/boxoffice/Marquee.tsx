"use client";
import Link from "next/link";
import { films } from "@/lib/films";
import { useWatched } from "@/lib/watched";
import s from "./boxoffice.module.css";

/** The lit sign over the box office door: what to watch next. */
export function Marquee() {
  const watched = useWatched(), next = films.find((f) => !watched.includes(f.slug));
  return (
    <aside className={s.lobby} aria-label="From the box office"><div className={s.marquee}>
      <p>{!next ? "All of them? All of them! Take a bow." : watched.length ? `${watched.length} down. Next: ${next.title}` : `${films.length} films, one free evening at a time`}</p>
      <Link href="/box-office">{next ? "Plan it at the box office" : "Visit the box office"}</Link>
    </div></aside>
  );
}
