import type { CSSProperties } from "react";

export type SuitPaint = { main: [string, string, string]; trim: [string, string, string]; glow: string };

type Part = {
  id: string;
  tone: "main" | "trim" | "dark";
  d: string;
  detail?: string;
  /** Exploded offset [x, y, rotation]; mirrored automatically. */
  from: [number, number, number];
  /** Proportion tweak, applied inside the animated group. */
  t?: string;
};

const centre: Part[] = [
  { id: "neck", tone: "dark", d: "M176 182h48l8 32h-64z", detail: "M173 192h54M171 200h58", from: [0, -40, 0] },
  { id: "abs-3", t: "translate(-26 0) scale(1.13 1)", tone: "main", d: "M160 412h80l6 34H154z", detail: "M200 412v34", from: [0, 74, 0] },
  { id: "abs-2", t: "translate(-26 0) scale(1.13 1)", tone: "trim", d: "M164 380h72l5 34h-82z", detail: "M184 380l-3 34M216 380l3 34", from: [0, 44, 0] },
  { id: "abs-1", t: "translate(-26 0) scale(1.13 1)", tone: "main", d: "M158 344h84l-5 38h-74z", detail: "M200 350v32M178 348l4 32M222 348l-4 32", from: [0, 18, 0] },
  { id: "hips", t: "translate(-26 0) scale(1.13 1)", tone: "main", d: "M152 444h96l10 26-32 30-14 18h-24l-14-18-32-30z", detail: "M200 446v70M166 470l22 30M234 470l-22 30", from: [0, 108, 0] },
  { id: "chest", t: "translate(-18 0) scale(1.09 1)", tone: "main", d: "M200 214l36-8 46 16 14 40-12 58-34 24-50 10-50-10-34-24-12-58 14-40 46-16z", detail: "M200 296v56M120 246l46 6 14 14M280 246l-46 6-14 14M128 312l44-6 28 14 28-14 44 6M164 212l12 28h48l12-28", from: [0, -16, 0] },
  { id: "skull", t: "translate(28 27) scale(.86)", tone: "main", d: "M200 36c42 0 60 28 60 70l-4 38c-6 24-22 38-40 46h-32c-18-8-34-22-40-46l-4-38c0-42 18-70 60-70z", detail: "M200 36v28M160 52l12 22M240 52l-12 22", from: [0, -62, 0] },
  { id: "face", t: "translate(28 27) scale(.86)", tone: "trim", d: "M200 66l15 14 23 6c8 16 8 36 4 54l-14 28-14 14h-28l-14-14-14-28c-4-18-4-38 4-54l23-6z", detail: "M184 160h32M178 146l6 14-4 20M222 146l-6 14 4 20M168 100l22 8h20l22-8", from: [186, -34, 10] },
];

const side: Part[] = [
  { id: "arm", t: "translate(-26 -35) scale(1.14)", tone: "trim", d: "M304 290l36 10 5 62-32 4-11-32z", detail: "M308 312l34 6M311 340l33 2", from: [96, 14, 10] },
  { id: "shoulder", t: "translate(-51 -52) scale(1.22)", tone: "main", d: "M284 218c36-8 60 14 64 52l-6 34-38-10-12-32z", detail: "M296 232c22-2 36 12 40 34M300 280l42 10", from: [66, -40, 14] },
  { id: "forearm", t: "translate(-26 -35) scale(1.14)", tone: "main", d: "M312 364l36-4c14 32 16 72 7 112l-30 4c-13-34-19-74-13-112z", detail: "M330 368c8 32 8 70 4 104M316 392l36-4M320 446l38-4", from: [140, 54, 16] },
  { id: "hand", t: "translate(-26 -35) scale(1.14)", tone: "trim", d: "M325 474l30-4 9 32-4 36-13 16-17-6-9-36z", detail: "M334 548l2-26M346 552l2-28M326 500l36-4", from: [172, 116, 24] },
  { id: "thigh", tone: "trim", d: "M206 514l46-42 18 50c6 50 0 88-11 128h-41c-11-40-16-88-12-136z", detail: "M226 498c-6 50-4 104 4 152M214 600l50-2", from: [46, 96, -5] },
  { id: "thigh-plate", tone: "main", d: "M250 476l22 48c6 44 2 80-7 112l-15-14c5-46 6-96 0-146z", from: [104, 84, -9] },
  { id: "knee", tone: "main", d: "M214 648h47l5 36-26 18-26-16z", detail: "M222 658h32l-14 32z", from: [70, 122, -8] },
  { id: "shin", tone: "main", d: "M214 688l26 16 28-18c11 44 5 96-8 140h-36c-13-42-18-92-10-138z", detail: "M240 704v122M224 712c-2 40 2 80 10 114M258 708c2 40-2 80-10 114", from: [58, 152, -4] },
  { id: "boot", tone: "trim", d: "M221 822h41l14 34-2 20h-60l3-26z", detail: "M218 848l54-2M216 864h60", from: [50, 196, 0] },
];

const css = (from: Part["from"]) => ({ "--dx": from[0], "--dy": from[1], "--rot": from[2] }) as CSSProperties;

function Plate({ p, uid }: { p: Part; uid: string }) {
  return (
    <g data-part={p.id} data-x={p.from[0]} data-y={p.from[1]} data-r={p.from[2]} style={css(p.from)}>
      <g transform={p.t}>
      <g data-paint>
        <path d={p.d} fill={`url(#${uid}-${p.tone})`} />
        {p.detail && <path d={p.detail} fill="none" stroke="#000" strokeOpacity=".42" strokeWidth="2.4" />}
        {p.detail && <path d={p.detail} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1" transform="translate(1.500 1.500)" />}
      </g>
      <g data-lines fill="none" stroke="var(--suit-line, #1a0506)" strokeLinejoin="round">
        <path d={p.d} strokeWidth="2.2" />
        {p.detail && <path d={p.detail} strokeWidth="1" strokeOpacity=".6" />}
      </g>
      </g>
    </g>
  );
}

/** Front elevation of the armour. Assembled and painted by default, so it needs no script to look finished. */
export function Suit({ uid, paint, className, viewBox = "0 36 400 854", title }: { uid: string; paint: SuitPaint; className?: string; viewBox?: string; title?: string }) {
  const stops = (c: [string, string, string]) => (
    <><stop offset="0" stopColor={c[0]} /><stop offset=".45" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></>
  );
  return (
    <svg viewBox={viewBox} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${uid}-main`} x1="0" y1="0" x2="1" y2=".7">{stops(paint.main)}</linearGradient>
        <linearGradient id={`${uid}-trim`} x1="0" y1="0" x2="1" y2=".8">{stops(paint.trim)}</linearGradient>
        <linearGradient id={`${uid}-dark`}><stop stopColor="#30343a" /><stop offset="1" stopColor="#0d0f12" /></linearGradient>
        <radialGradient id={`${uid}-glow`}><stop stopColor="#fff" /><stop offset=".35" stopColor={paint.glow} /><stop offset="1" stopColor={paint.glow} stopOpacity="0" /></radialGradient>
      </defs>
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? "translate(400 0) scale(-1 1)" : undefined}>
          {side.map((p) => <Plate key={p.id} p={p} uid={uid} />)}
        </g>
      ))}
      {centre.map((p) => <Plate key={p.id} p={p} uid={uid} />)}
      <g data-light>
        <circle cx="200" cy="272" r="62" fill={`url(#${uid}-glow)`} opacity=".75" />
        <circle cx="200" cy="272" r="22" fill="#14181c" stroke="#d9e2e6" strokeWidth="3" />
        <circle cx="200" cy="272" r="15.500" fill="none" stroke={paint.glow} strokeWidth="6" strokeDasharray="7.700 2" />
        <circle cx="200" cy="272" r="8" fill="#fff" />
        <path transform="translate(28 27) scale(.86)" d="M207 118l28-8-3 12-22 5zM193 118l-28-8 3 12 22 5z" fill="#fff" stroke={paint.glow} strokeWidth="2.500" />
      </g>
    </svg>
  );
}

export const paints: Record<string, SuitPaint> = {
  "mark-1": { main: ["#a4a19a", "#6b6862", "#33312e"], trim: ["#8a7f70", "#574e43", "#2b2621"], glow: "#ffe3a8" },
  "mark-2": { main: ["#f4f7f8", "#aab4ba", "#59646b"], trim: ["#dfe5e8", "#8f9aa1", "#4a545a"], glow: "#8feaff" },
  "mark-3": { main: ["#e8402f", "#ad1519", "#4f070c"], trim: ["#ffdf86", "#d99a26", "#7d4a0c"], glow: "#8feaff" },
  "mark-5": { main: ["#ee4a3c", "#b81d20", "#5e0b10"], trim: ["#f5f6f7", "#a9b0b5", "#565d63"], glow: "#a5f0ff" },
  "mark-42": { main: ["#ffe7a1", "#deaa42", "#865814"], trim: ["#e8402f", "#a3161a", "#4d070b"], glow: "#b6f4ff" },
  "mark-50": { main: ["#d92c2c", "#8f0f18", "#36040a"], trim: ["#e9b64f", "#a86f1a", "#523206"], glow: "#7fe2ff" },
  "mark-85": { main: ["#c9242a", "#8a0e17", "#3a040a"], trim: ["#ffe08a", "#e3a42c", "#8a560f"], glow: "#a9f3ff" },
};
