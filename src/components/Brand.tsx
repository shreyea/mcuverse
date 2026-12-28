import Link from "next/link";
import { site } from "@/lib/site";
import s from "./frame.module.css";

/** Six stones in a ring, and the seventh in the middle: the one the fans hold. One colour, so it can wear any world's ink. */
export function Stone({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="currentColor">
      <path d="M14.500 11h11l5 7H9.500zM9.300 20h6.200l3.700 9zM17.600 20h4.800L20 28.500zM24.500 20h6.200l-9.900 9z" />
      {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M20-1l3 3.500L20 6l-3-3.500z" transform={`rotate(${a} 20 20)`} />)}
    </svg>
  );
}

export function Brand() {
  return <Link href="/" className={s.brand} aria-label={`${site.name}, home`}><Stone /><span>{site.words[0]}</span><span>{site.words[1]}</span></Link>;
}
