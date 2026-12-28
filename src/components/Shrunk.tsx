import Link from "next/link";
import type { ReactNode } from "react";
import s from "./shrunk.module.css";

/** For anything that goes missing or breaks: the page has been through the shrink ray, seen from the kitchen floor. */
export function Shrunk({ big, title, children }: { big: string; title: string; children: ReactNode }) {
  return (
    <main id="main" data-world="tiny" className={s.kitchen}>
      <div className={s.floor} aria-hidden="true" />
      <p className={s.big} aria-hidden="true">{big}</p>
      <div className={s.walk} aria-hidden="true">
        <svg viewBox="0 0 150 90">
          <g fill="none" stroke="#1c1010" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <g className={s.legs}><path d="M62 60 48 70 40 86" /><path d="M76 62 76 74 70 87" /><path d="M90 60 100 71 110 86" /></g>
            <g className={`${s.legs} ${s.other}`}><path d="M66 60 56 73 54 87" /><path d="M80 62 86 74 90 87" /><path d="M94 58 108 66 122 85" /></g>
            <path d="M118 44Q126 30 137 32M114 42Q118 26 128 22" />
          </g>
          <g fill="#1c1010"><ellipse cx="42" cy="54" rx="24" ry="14" transform="rotate(8 42 54)" /><ellipse cx="80" cy="56" rx="17" ry="9" /><circle cx="108" cy="50" r="13" /></g>
          <circle cx="113" cy="47" r="3.200" fill="#fff" />
          <g transform="rotate(-7 74 26)"><path d="M48 4h52v42H48z" fill="#fffdf4" stroke="#1c1010" strokeWidth="3.500" /><path d="M54 11h22M54 19h40M54 26h36M54 33h40" stroke="#c9201d" strokeWidth="3" /></g>
        </svg>
      </div>
      <div className={s.card}><h1>{title}</h1>{children}</div>
    </main>
  );
}
export function WaysBack() {
  return <nav aria-label="Ways back"><Link href="/">Grow back to the front page</Link><Link href="/timeline">All 39 films</Link><Link href="/stories">The newsstand</Link><Link href="/jarvis">Ask J.A.R.V.I.S.</Link></nav>;
}
