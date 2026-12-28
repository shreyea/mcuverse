import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { chapterPose, heroCast } from "@/components/comic/cast";
import { Vignette } from "@/components/comic/Comic";
import { Portrait } from "@/components/comic/Portrait";
import { heroLook } from "@/components/profile/heroLook";
import { SiteFooter } from "@/components/SiteFooter";
import { Life } from "@/components/stories/Reader";
import s from "@/components/stories/stories.module.css";
import { roster } from "@/lib/characters";
import { coverFor } from "@/lib/boards";
import { lives } from "@/lib/stories";

type Props = { params: Promise<{ hero: string }> };
// Every address is built ahead of time, so there is nothing to wait for.
export const instant = false;
export const generateStaticParams = () => lives.map((l) => ({ hero: l.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { hero } = await params, h = roster.find((x) => x.id === hero); return h ? { title: `${h.name}, the story so far`, description: lives.find((l) => l.id === hero)?.line } : {}; }

export default async function HeroStory({ params }: Props) {
  const { hero } = await params, life = lives.find((l) => l.id === hero), h = roster.find((x) => x.id === hero);
  if (!life || !h) notFound();
  const l = heroLook[h.id], i = lives.indexOf(life), after = roster.find((x) => x.id === lives[(i + 1) % lives.length].id)!;
  // Each chapter is drawn where its film's cover is set.
  const art = life.chapters.map((c, n) => { const at = c.film ? coverFor(c.film) : { place: "room", tone: undefined }, item = { id: heroCast[h.id], ...chapterPose(n), flip: false, close: false, back: false }; return <Vignette key={n} who={heroCast[h.id]} shot={{ text: "", place: at.place, tone: at.tone, items: [item] }} seed={n + 1} />; });
  return (
    <>
      <main id="main" data-world="story" className={s.book} style={{ "--g": l.ground, "--i": l.ink, "--a": l.accent, "--glyph-accent": l.accent, "--glyph-ground": l.ground } as CSSProperties}>
        <header className={s.splash} data-hero>
          <i aria-hidden="true"><Portrait who={heroCast[h.id]} /></i>
          <div><h1 style={{ fontFamily: l.font }}>{h.name}</h1><p>{life.line}</p></div>
        </header>
        <section className={s.safe} aria-labelledby="safe"><h2 id="safe">The short version, nothing spoiled</h2><p>{life.safe}</p>{"href" in h && <Link href={h.href}>Go to {h.name}’s own world</Link>}</section>
        <section className={s.chapters} aria-labelledby="life"><h2 id="life">The long version</h2><Life name={h.name} chapters={life.chapters} art={art} /></section>
      </main>
      <SiteFooter next={{ href: `/stories/heroes/${after.id}`, label: after.name, line: "Next person" }} />
    </>
  );
}
