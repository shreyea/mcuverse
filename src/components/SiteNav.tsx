"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./frame.module.css";

const links = [
  { href: "/timeline", label: "Timeline", short: "Films" },
  { href: "/#roster", label: "Heroes", under: "/heroes" },
  { href: "/assemble", label: "Assemble", short: "Talk", under: "/assemble/" },
  { href: "/mixtape", label: "Mixtape", short: "Tapes" },
  { href: "/jarvis", label: "J.A.R.V.I.S.", short: "Jarvis" },
  { href: "/profile", label: "TVA card", short: "Card" },
];

export function SiteNav() {
  const path = usePathname();
  return (
    <header className={s.nav}>
      <a className={s.skip} href="#main">Skip to content</a>
      <Link href="/" className={s.brand} aria-label="Splash Page, home"><span>Splash</span><span>Page</span></Link>
      <nav aria-label="Main">
        {links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href || (l.under && path.startsWith(l.under)) ? "page" : undefined}>{l.short ? <><span className={s.long}>{l.label}</span><span className={s.short}>{l.short}</span></> : l.label}</Link>)}
      </nav>
    </header>
  );
}
