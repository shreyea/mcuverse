import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomFloor } from "@/components/assemble/RoomFloor";
import { SiteFooter } from "@/components/SiteFooter";
import { getRoom, rooms } from "@/lib/rooms";

type Props = { params: Promise<{ room: string }> };
// Every address is built ahead of time, so there is nothing to wait for.
export const instant = false;
export const generateStaticParams = () => rooms.map((r) => ({ room: r.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = getRoom((await params).room);
  return room ? { title: `${room.title}, at the table`, description: `Theories, votes and rewatch nights: ${room.title}.` } : {};
}

export default async function RoomPage({ params }: Props) {
  const room = getRoom((await params).room);
  if (!room) notFound();
  return <><RoomFloor key={room.slug} room={room} /><SiteFooter next={{ href: "/assemble", label: "Assemble", line: "Back to the whole menu" }} /></>;
}
