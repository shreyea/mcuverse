"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { Brand } from "@/components/Brand";
import { FilmGlyph } from "@/components/FilmGlyph";
import { callAuntie, useAuntieAway } from "@/components/host/Host";
import { heroLook } from "@/components/profile/heroLook";
import { roster } from "@/lib/characters";
import s from "./frame.module.css";

const links = [
  { href: "/timeline", label: "Films" }, { href: "/#roster", label: "Heroes", under: "/heroes", wide: true }, { href: "/stories", label: "Stories", under: "/stories/" }, { href: "/quiz", label: "Quiz", wide: true }, { href: "/assemble", label: "Assemble", under: "/assemble/", wide: true },
];
/** Every place on the site, each in its own colours and lettering. */
const places: { href: string; name: string; line: string; ground: string; ink: string; font: string; size: "big" | "tall" | "small" }[] = [
  { href: "/stories", name: "The newsstand", line: "Every film and hero, told in three minutes", ground: "#f0567a", ink: "#150a10", font: "var(--font-headline)", size: "big" },
  { href: "/timeline", name: "The Sacred Timeline", line: "All 39 films, in either order", ground: "#5d2a0d", ink: "#ffd9a0", font: "var(--font-slab)", size: "big" },
  { href: "/quiz", name: "The time loop", line: "Ten questions against something enormous", ground: "#1c0740", ink: "#5dffa0", font: "var(--font-showtime)", size: "big" },
  { href: "/facts", name: "Fact machine", line: "Turn the handle", ground: "#17b3a3", ink: "#07211f", font: "var(--font-shop)", size: "small" },
  { href: "/star-map", name: "Star map", line: "Fly any film’s route", ground: "#0e0529", ink: "#8ff1ff", font: "var(--font-cosmic)", size: "small" },
  { href: "/vault", name: "The vault", line: "Eleven relics, one door", ground: "#07142e", ink: "#dcebff", font: "var(--font-auction)", size: "small" },
  { href: "/mixtape", name: "The mixtape", line: "Every song that mattered", ground: "#ff7a1a", ink: "#1a1108", font: "var(--font-stereo)", size: "small" },
  { href: "/assemble", name: "Assemble", line: "Talk about it with someone", ground: "#1b1220", ink: "#ff9b8a", font: "var(--font-neon)", size: "small" },
  { href: "/jarvis", name: "J.A.R.V.I.S.", line: "Ask him anything", ground: "#04213a", ink: "#8fe0ff", font: "var(--font-butler)", size: "small" },
  { href: "/box-office", name: "Box office", line: "Plan a marathon", ground: "#6a2465", ink: "#ffc93d", font: "var(--font-ticket)", size: "small" },
  { href: "/profile", name: "Your TVA card", line: "Name, rank, films seen", ground: "#a5531c", ink: "#fbe9c8", font: "var(--font-crt)", size: "small" },
];

export function SiteNav() {
  const path = usePathname(), menu = useRef<HTMLDialogElement>(null), away = useAuntieAway(), [open, setOpen] = useState(false), close = () => menu.current?.close();
  return (
    <header className={s.nav}>
      <a className={s.skip} href="#main">Skip to content</a>
      <Brand />
      <nav aria-label="Main">
        {links.map((l) => <Link key={l.href} href={l.href} className={l.wide ? s.wide : undefined} aria-current={path === l.href || (l.under && path.startsWith(l.under)) ? "page" : undefined}>{l.label}</Link>)}
        <Link href="/profile" className={s.me} aria-label="My card" aria-current={path === "/profile" ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M3 3h18q1 0 1 1v16q0 1-1 1H3q-1 0-1-1V4q0-1 1-1zM8.500 6.500a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200zM4.500 17.500h8q0-4-4-4t-4 4zM14.500 8h5v2h-5zM14.500 12h5v2h-5z" fill="currentColor" /></svg><span>My card</span></Link>
        <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => { menu.current?.showModal(); setOpen(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2h9v12H2zM13 2h9v6h-9zM13 10h9v12h-9zM2 16h9v6H2z" fill="currentColor" /></svg><span>Menu</span></button>
      </nav>
      <dialog ref={menu} className={s.menu} aria-label="Everything on this site" onClose={() => setOpen(false)} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
        <div className={s.menuTop}><Brand /><button type="button" onClick={close}>Close</button></div>
        <ul className={s.tiles}>{places.map((p, i) => <li key={p.href} data-size={p.size} style={{ "--g": p.ground, "--i": p.ink, "--n": i } as CSSProperties}><Link href={p.href} aria-current={path === p.href ? "page" : undefined}><strong style={{ fontFamily: p.font }}>{p.name}</strong><span>{p.line}</span></Link></li>)}</ul>
        <ul className={s.faces}>{roster.map((h) => { const l = heroLook[h.id]; return <li key={h.id} style={{ "--g": l.ground, "--i": l.ink, "--glyph-accent": l.accent, "--glyph-ground": l.ground } as CSSProperties}><Link href={"href" in h ? h.href : `/stories/heroes/${h.id}`}><i><FilmGlyph slug={l.glyph} /></i>{h.name}</Link></li>; })}</ul>
        {away && <button type="button" className={s.recall} onClick={() => { callAuntie(); close(); }}>Call Auntie Meridiem back from tea</button>}
      </dialog>
    </header>
  );
}
