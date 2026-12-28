import Link from "next/link";
import { site } from "@/lib/site";
import s from "./frame.module.css";

/** An open comic, standing up, whose pages make an M. One colour, so it can wear any world's ink. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="currentColor">
      <path d="M2 9l9-4 9 13 9-13 9 4v26l-8-3.500V17L20 31.500 10 17v14.500L2 35z" />
      <path d="M20 1l1.700 4.300L26 7l-4.300 1.700L20 13l-1.700-4.300L14 7l4.300-1.700z" />
    </svg>
  );
}

export function Brand() {
  return <Link href="/" className={s.brand} aria-label={`${site.name}, home`}><Mark /><span>{site.words[0]}</span><span>{site.words[1]}</span></Link>;
}
