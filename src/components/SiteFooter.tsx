import Link from "next/link";
import { roster } from "@/lib/characters";
import { site } from "@/lib/site";
import { Brand } from "./Brand";
import s from "./frame.module.css";

const reels: [string, [string, string][]][] = [
  ["Watch", [["/timeline", "All 39 films"], ["/star-map", "Star map"], ["/box-office", "Plan a marathon"]]],
  ["Read", [["/stories", "The newsstand"], ["/stories#primer", "Two-minute version"], ["/facts", "Fact machine"]]],
  ["Play", [["/quiz", "The time loop"], ["/vault", "The vault"], ["/mixtape", "The mixtape"]]],
  ["Talk", [["/assemble", "Assemble"], ["/jarvis", "Ask J.A.R.V.I.S."], ["/profile", "Your TVA card"]]],
];

/** The end credits: where to go next, then everything else in order, then a row of stones. */
export function SiteFooter({ next }: { next: { href: string; label: string; line: string } }) {
  return (
    <footer className={s.footer}>
      <Link href={next.href} className={s.next}>
        <span>{next.line}</span>
        <strong>{next.label}</strong>
        <svg viewBox="0 0 80 40" aria-hidden="true"><path d="M2 20h70M56 4l18 16-18 16" fill="none" stroke="currentColor" strokeWidth="6" /></svg>
      </Link>
      <div className={s.credits}>
        <div className={s.about}>
          <Brand />
          <p>{site.name} is an unofficial fan project. It is not affiliated with or endorsed by Marvel or Disney, who own the characters, names and films. All artwork here is original and drawn in code.</p>
        </div>
        <nav aria-label="Everything on this site">
          {reels.map(([title, list]) => <div key={title}><h2>{title}</h2><ul>{list.map(([href, name]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul></div>)}
          <div className={s.cast}><h2>Starring</h2><ul>{roster.map((h) => <li key={h.id}><Link href={"href" in h ? h.href : `/stories/heroes/${h.id}`}>{h.name}</Link></li>)}</ul></div>
        </nav>
      </div>
      <div className={s.seats} aria-hidden="true" />
    </footer>
  );
}
