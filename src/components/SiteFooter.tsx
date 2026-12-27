import Link from "next/link";
import s from "./frame.module.css";

export function SiteFooter({ next }: { next: { href: string; label: string; line: string } }) {
  return (
    <footer className={s.footer}>
      <Link href={next.href} className={s.next}>
        <span>{next.line}</span>
        <strong>{next.label}</strong>
        <svg viewBox="0 0 80 40" aria-hidden="true"><path d="M2 20h70M56 4l18 16-18 16" fill="none" stroke="currentColor" strokeWidth="6" /></svg>
      </Link>
      <p>
        Splash Page is an unofficial fan project. It is not affiliated with or endorsed by Marvel or Disney, who own the
        characters, names and films. All artwork here is original and drawn in code.
      </p>
    </footer>
  );
}
