import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilmRoom } from "@/components/assemble/FilmRoom";
import s from "@/components/assemble/assemble.module.css";
import { coverFor } from "@/lib/boards";
import { getRoom, rooms } from "@/lib/rooms";

type Props = { params: Promise<{ room: string }> };
// Every address is built ahead of time, so there is nothing to wait for.
export const instant = false;
export const generateStaticParams = () => rooms.map((r) => ({ room: r.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = getRoom((await params).room);
  return room ? { title: `${room.title}, live chat`, description: `Talk about ${room.title} with whoever is here right now.` } : {};
}

/** Covers have a taller drawing of these places; the rest use the wide one. */
const tall = ["arena", "blood", "city", "desert", "forest", "gamma", "magic", "night", "quantum", "rays", "ruins", "sea", "space", "storm", "wakanda", "white"];

export default async function RoomPage({ params }: Props) {
  const room = getRoom((await params).room);
  if (!room) notFound();
  const place = room.film ? coverFor(room.film).place : "";
  return <main id="main" data-world="assemble" className={s.floor}><FilmRoom key={room.slug} room={room} place={place ? `${place}-${tall.includes(place) ? "c" : "1"}` : "bar-d"} /></main>;
}
