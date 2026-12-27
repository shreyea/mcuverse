import type { ReactNode } from "react";

/**
 * One original emblem per film on a 64×64 grid.
 * Two inks only: currentColor and the accent (`.a` fills, `.as` strokes).
 */
const A = "var(--glyph-accent)";
const line = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const aline = { ...line, stroke: A };
const web = (r: number) => {
  const p = Array.from({ length: 8 }, (_, i) => {
    const t = (i * Math.PI) / 4;
    return [(32 + r * Math.cos(t)).toFixed(1), (32 + r * Math.sin(t)).toFixed(1)];
  });
  return `M${p[0].join(" ")}` + p.slice(1).concat([p[0]]).map(([x, y], i) => {
    const t = ((i + 0.5) * Math.PI) / 4;
    return `Q${(32 + r * 0.72 * Math.cos(t)).toFixed(1)} ${(32 + r * 0.72 * Math.sin(t)).toFixed(1)} ${x} ${y}`;
  }).join("");
};
const webSpokes = "M32 6V58M6 32H58M13.6 13.6L50.4 50.4M50.4 13.6L13.6 50.4";
const star = "M32 18l4.1 8.7 9.5 1.2-7 6.5 1.8 9.4L32 39.2l-8.4 4.6 1.8-9.4-7-6.5 9.5-1.2z";
const ant = <><ellipse cx="32" cy="46" rx="7" ry="10" fill="currentColor" /><circle cx="32" cy="31" r="5" fill="currentColor" /><circle cx="32" cy="20" r="6.5" fill="currentColor" /><path {...line} strokeWidth={2.5} d="M27 29L15 22M27 32H13M28 35L15 44M37 29l12-7M37 32h14M36 35l13 9M29 14l-6-8M35 14l6-8" /></>;

const glyphs: Record<string, ReactNode> = {
  // Heroes whose emblem is not a film's
  "scarlet-witch": <><path fill="currentColor" d="M6 14l14 14 4-16 8 14 8-14 4 16 14-14-6 30-12 4-4-8h-8l-4 8-12-4z" /><path fill={A} d="M32 28l5 8-5 8-5-8z" /></>,
  loki: <><path fill="currentColor" d="M22 58V36h20v22l-10 4zM21 34C10 32 6 18 12 4c2 10 6 14 15 18v12zM43 34c11-2 15-16 9-30-2 10-6 14-15 18v12z" /><path fill={A} d="M27 26h10l-5 14z" /></>,
  "iron-man": <><circle cx="32" cy="32" r="25" {...line} /><circle cx="32" cy="32" r="17" {...line} strokeDasharray="7.2 3.48" strokeWidth={6} strokeLinecap="butt" /><circle cx="32" cy="32" r="8" fill={A} /></>,
  "incredible-hulk": <><ellipse cx="32" cy="32" rx="26" ry="9" {...line} /><ellipse cx="32" cy="32" rx="26" ry="9" {...line} transform="rotate(60 32 32)" /><ellipse cx="32" cy="32" rx="26" ry="9" {...line} transform="rotate(120 32 32)" /><circle cx="32" cy="32" r="6" fill={A} /></>,
  "iron-man-2": <><path {...line} d="M8 54C14 30 24 44 28 28S40 8 56 10" /><path {...aline} d="M56 54C50 30 40 44 36 28S24 8 8 10" /><path fill={A} d="M32 22l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" /></>,
  thor: <><path fill="currentColor" d="M14 10h36l5 6v12l-5 6H14l-5-6V16z" /><path fill={A} d="M28 34h8v20h-8z" /><path {...line} d="M32 54v5" /></>,
  "first-avenger": <><circle cx="32" cy="32" r="27" fill={A} /><circle cx="32" cy="32" r="20" fill="currentColor" /><circle cx="32" cy="32" r="14.5" fill="var(--glyph-ground)" /><path fill="currentColor" transform="translate(6.4 6.4) scale(.8)" d={star} /></>,
  avengers: <><path fill="currentColor" d="M6 58V44h7V34h8v12h5V26l6-8 6 8v20h5V36h8v10h7v12z" /><ellipse cx="32" cy="10" rx="20" ry="5" {...aline} /><path {...aline} d="M32 10v7" /></>,
  "iron-man-3": <><path fill="currentColor" d="M16 10h32l6 16-5 24-10 8H25l-10-8-5-24z" /><path fill="var(--glyph-ground)" d="M18 28l11 4-1 4-9-2zM46 28l-11 4 1 4 9-2z" /><path {...aline} d="M40 8L34 22l6 8-7 12 4 16" /></>,
  "dark-world": <><circle cx="32" cy="32" r="22" fill="currentColor" /><path {...aline} strokeWidth={4} d="M10 40c10-16 14 8 22-6s14 4 22-10" /><path {...line} d="M32 3v7M32 54v7" /></>,
  "winter-soldier": <><path {...line} strokeWidth={4} d="M10 12h44M10 22h44M10 32h44M10 42h44M10 52h44" /><path fill={A} d={star} transform="translate(-9.6 -9.6) scale(1.3)" /></>,
  guardians: <><rect x="6" y="14" width="52" height="36" rx="4" fill="currentColor" /><rect x="13" y="20" width="38" height="16" rx="2" fill="var(--glyph-ground)" /><circle cx="22" cy="28" r="5" fill={A} /><circle cx="42" cy="28" r="5" fill={A} /><path fill="var(--glyph-ground)" d="M18 50l4-8h20l4 8z" /></>,
  "age-of-ultron": <><path fill="currentColor" d="M32 6l20 10 2 22-10 18H20L10 38l2-22z" /><path fill={A} d="M17 27l12 6v4l-11-3zM47 27l-12 6v4l11-3zM24 45h16l-3 5H27z" /></>,
  "ant-man": <><circle cx="32" cy="32" r="28" {...aline} />{ant}</>,
  "civil-war": <><path fill="currentColor" d="M29 6A26 26 0 0029 58l-5-14 7-10-7-12z" /><path fill={A} d="M36 6a26 26 0 010 52l-5-14 7-10-7-12z" /></>,
  "doctor-strange": <><circle cx="32" cy="32" r="26" {...line} /><path {...line} d="M6 32C16 14 48 14 58 32M6 32c10 18 42 18 52 0M32 6v52M14 13l36 38M50 13L14 51" /><circle cx="32" cy="32" r="7" fill={A} /></>,
  "guardians-2": <><circle cx="32" cy="32" r="18" fill="currentColor" /><path {...aline} strokeWidth={4} d="M4 42C14 50 58 34 60 22" /><path fill="var(--glyph-ground)" d="M24 28a3 3 0 106 0 3 3 0 10-6 0M35 25a3 3 0 106 0 3 3 0 10-6 0" /></>,
  homecoming: <><path {...line} strokeWidth={2.2} d={web(12) + web(20) + web(26) + webSpokes} /><path fill={A} d="M32 22l5 10-5 12-5-12z" /></>,
  ragnarok: <><path fill="currentColor" d="M20 54V32h24v22l-12 5zM20 30C8 28 6 16 8 6c4 8 8 12 16 14zM44 30c12-2 14-14 12-24-4 8-8 12-16 14z" /><path fill={A} d="M24 38l7 3v3l-7-2zM40 38l-7 3v3l7-2z" /></>,
  "black-panther": <><path fill="currentColor" d="M10 8l12 8h20l12-8-2 28-12 20H24L12 36z" /><path fill={A} d="M18 30l11 5-1 4-9-3zM46 30l-11 5 1 4 9-3z" /><path {...line} stroke="var(--glyph-ground)" strokeWidth={2} d="M32 16v10M26 18l3 9M38 18l-3 9M28 48h8" /></>,
  "infinity-war": <><path fill="currentColor" d="M12 28h40l-4 30H16z" />{[14, 23, 32, 41, 50].map((x) => <circle key={x} cx={x} cy={x === 32 ? 16 : 19} r="4.4" fill={A} />)}<circle cx="32" cy="42" r="7" fill={A} /></>,
  "ant-man-wasp": <><path fill="currentColor" d="M32 20c-4-14-26-16-26-6s14 18 24 18zM32 20c4-14 26-16 26-6S44 32 34 32z" /><ellipse cx="32" cy="42" rx="7" ry="17" fill={A} /><path stroke="var(--glyph-ground)" strokeWidth="3" d="M25 38h14M25 45h14M27 52h10" /></>,
  "captain-marvel": <><path fill="currentColor" d="M32 4l5 18 18-8-11 16 16 8-19 2 5 18-14-12-14 12 5-18-19-2 16-8L9 14l18 8z" /><circle cx="32" cy="33" r="6" fill={A} /></>,
  endgame: <><path {...line} strokeWidth={5} d="M46 14A23 23 0 1052 44" /><path fill={A} d="M36 20h9v18h13l-3 8H36z" /></>,
  "far-from-home": <><circle cx="32" cy="34" r="22" {...line} /><path {...line} strokeWidth={2.5} d="M10 34h44M32 12c-14 12-14 32 0 44M32 12c14 12 14 32 0 44" /><path fill={A} d="M44 4l16 14-16 4-6-6z" /></>,
  "black-widow": <><path fill="currentColor" d="M12 6h40L36 32l16 26H12l16-26z" /><path fill={A} d="M22 12h20L32 27zM22 52h20L32 38z" /></>,
  "shang-chi": <>{[[20, 14], [44, 14], [12, 32], [32, 32], [52, 32]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" {...line} />)}{[[20, 50], [44, 50]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" {...aline} />)}</>,
  eternals: <><circle cx="32" cy="32" r="26" {...aline} strokeWidth={2} /><path {...line} d="M32 6l22.5 39h-45zM32 58L9.500 19h45z" /><circle cx="32" cy="32" r="5" fill={A} /></>,
  "no-way-home": <><path {...line} strokeWidth={2.2} d={web(10) + web(18) + webSpokes} /><circle cx="32" cy="32" r="27" {...aline} strokeWidth={5} strokeDasharray="10 3 3 3" strokeLinecap="butt" /></>,
  "multiverse-of-madness": <><path {...line} d="M4 32C16 12 48 12 60 32 48 52 16 52 4 32z" /><circle cx="32" cy="32" r="11" fill={A} /><path {...line} strokeWidth={2.5} d="M32 4v8M32 52v8M14 8l5 8M50 8l-5 8M14 56l5-8M50 56l-5-8" /></>,
  "love-and-thunder": <><path fill="currentColor" d="M32 58C6 40 4 26 8 17c5-10 19-9 24 2 5-11 19-12 24-2 4 9 2 23-24 41z" /><path fill={A} d="M37 14L22 36h9l-5 16 16-22h-9z" /></>,
  "wakanda-forever": <><path fill="currentColor" d="M10 6l22 26L54 6v14L38 38l16 14v8L32 44 10 60v-8l16-14L10 20z" /><path {...aline} d="M4 32c5-5 9-5 14 0M46 32c5-5 9-5 14 0" /></>,
  quantumania: <><path {...line} d="M32 4l24 14v28L32 60 8 46V18z" /><path {...aline} d="M32 14l15 9v18l-15 9-15-9V23z" /><path fill="currentColor" d="M32 24l7 4v8l-7 4-7-4v-8z" /></>,
  "guardians-3": <><path fill="currentColor" d="M8 8l14 8h20l14-8-4 26-20 24L12 34z" /><path fill="var(--glyph-ground)" d="M12 26l17 4-5 9-9-3zM52 26l-17 4 5 9 9-3z" /><circle cx="23" cy="32" r="2.600" fill={A} /><circle cx="41" cy="32" r="2.600" fill={A} /><circle cx="32" cy="50" r="3" fill={A} /></>,
  "the-marvels": <><circle cx="32" cy="22" r="14" {...line} /><circle cx="22" cy="40" r="14" {...line} /><circle cx="42" cy="40" r="14" {...line} /><path fill={A} d="M32 26l2 6 6 1-5 4 2 6-5-4-5 4 2-6-5-4 6-1z" /></>,
  "deadpool-wolverine": <><circle cx="32" cy="32" r="27" fill="currentColor" /><path stroke={A} strokeWidth="4.500" strokeLinecap="round" d="M20 10l-6 42M33 7l-6 50M46 10l-6 46" /></>,
  "brave-new-world": <><path fill="currentColor" d="M2 20c12 2 20 6 24 14l-3 12C14 46 6 34 2 20zM62 20c-12 2-20 6-24 14l3 12c9 0 17-12 21-26z" /><circle cx="32" cy="36" r="13" fill={A} /><path fill="currentColor" transform="translate(12 16) scale(.62)" d={star} /></>,
  thunderbolts: <><path stroke="currentColor" strokeWidth="9" strokeLinecap="butt" d="M32 6v52M9.500 19l45 26M54.500 19l-45 26" /><circle cx="32" cy="32" r="6" fill={A} /></>,
  "first-steps": <><circle cx="32" cy="32" r="27" {...line} /><path fill="currentColor" d="M36 14h7v22h5v6h-5v9h-8v-9H18v-6zM35 25l-8 11h8z" /><path {...aline} d="M4 52C20 62 48 60 60 44" /></>,
  "brand-new-day": <><path fill="currentColor" d="M4 58V40h10V28h10v14h6V22h12v20h6V34h12v24z" /><circle cx="32" cy="15" r="9" fill={A} /><path {...line} strokeWidth={2} d="M62 2L36 34" /></>,
  doomsday: <><path fill={A} d="M32 2C10 6 8 26 6 60h52C56 26 54 6 32 2z" /><path fill="currentColor" d="M20 20h24l3 18-8 16H25l-8-16z" /><path fill="var(--glyph-ground)" d="M22 28h8v5h-8zM34 28h8v5h-8zM26 43h12v2H26zM26 47h12v2H26z" /></>,
};

export function FilmGlyph({ slug, className }: { slug: string; className?: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{glyphs[slug]}</svg>;
}
