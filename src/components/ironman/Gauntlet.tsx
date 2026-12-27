import type { Ref } from "react";

type Bone = [length: number, width: number];
type Finger = { id: string; x: number; y: number; bones: Bone[]; stone?: string };

/** Finger angles, in degrees from straight up. Each number is one joint, measured from the page. */
export const ready: Record<string, number[]> = { pinky: [10, -52, -112], ring: [-8, -70, -128], middle: [-38, -94, -141], index: [-20, -46, -70], thumb: [-54, -13] };
export const snapped: Record<string, number[]> = { pinky: [6, -70, -140], ring: [-14, -98, -168], middle: [-52, -158, -214], index: [-12, -28, -40], thumb: [-38, 8] };

const fingers: Finger[] = [
  { id: "pinky", x: 416, y: 330, bones: [[74, 46], [54, 41], [40, 36]], stone: "#ff9d2e" },
  { id: "ring", x: 382, y: 304, bones: [[88, 51], [66, 46], [46, 40]], stone: "#ff3b30" },
  { id: "middle", x: 340, y: 296, bones: [[104, 55], [82, 50], [56, 43]], stone: "#b14dff" },
  { id: "index", x: 298, y: 312, bones: [[96, 53], [70, 48], [50, 41]], stone: "#3f8dff" },
  { id: "thumb", x: 268, y: 446, bones: [[104, 60], [108, 50]], stone: "#35e07a" },
];

/** Places every joint for a pose. Called on each frame of the snap, so it writes straight to the drawing. */
export function pose(svg: SVGSVGElement, at: Record<string, number[]>) {
  for (const f of fingers) {
    let before = 0;
    at[f.id].forEach((angle, i) => {
      const x = i ? 0 : f.x, y = i ? -f.bones[i - 1][0] : f.y;
      svg.querySelector(`[data-joint="${f.id}-${i}"]`)?.setAttribute("transform", `translate(${x} ${y}) rotate(${angle - before})`);
      before = angle;
    });
  }
}

function Joint({ f, i }: { f: Finger; i: number }) {
  const [l, w] = f.bones[i], h = w / 2, tip = i === f.bones.length - 1, t = h * (tip ? 0.66 : 0.86);
  const angle = ready[f.id][i] - (i ? ready[f.id][i - 1] : 0);
  return (
    <g data-joint={`${f.id}-${i}`} transform={`translate(${i ? 0 : f.x} ${i ? -f.bones[i - 1][0] : f.y}) rotate(${angle})`}>
      {!tip && <Joint f={f} i={i + 1} />}
      <circle r={h * 0.8} fill="#17120f" stroke="#050303" strokeWidth="2" />
      <path d={`M${-h} ${-5}L${-h * 0.92} ${-l + 12}L${-t * 0.7} ${-l + (tip ? -6 : 3)}H${t * 0.7}L${h * 0.92} ${-l + 12}L${h} ${-5}L${h * 0.62} 7H${-h * 0.62}z`} fill={i % 2 ? "url(#g-red)" : "url(#g-gold)"} stroke="#0c0505" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${-h * 0.5} ${-9}L${-h * 0.45} ${-l + 15}`} stroke="#fff" strokeWidth="3.500" opacity=".5" strokeLinecap="round" />
      <path d={`M${-h * 0.86} ${-l * 0.42}H${h * 0.86}`} stroke="#0c0505" strokeWidth="2" opacity=".7" />
      {i === 0 && f.stone && <g data-stone style={{ color: f.stone }}><circle cy="-46" r="34" fill="currentColor" opacity=".42" filter="url(#g-glow)" /><path d="M-13-46l6-12h14l6 12-6 12H-7z" fill="currentColor" stroke="#fff" strokeWidth="2" /></g>}
    </g>
  );
}

/** The Mark LXXXV gauntlet, thumb against middle finger. All plates, no skin. */
export function Gauntlet({ ref, className }: { ref: Ref<SVGSVGElement>; className: string }) {
  return (
    <svg ref={ref} viewBox="40 60 520 800" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="g-red"><stop offset="0" stopColor="#3b0408" /><stop offset=".22" stopColor="#c01b22" /><stop offset=".34" stopColor="#ff8d7a" /><stop offset=".48" stopColor="#a80f17" /><stop offset=".82" stopColor="#56070c" /><stop offset="1" stopColor="#d1461f" /></linearGradient>
        <linearGradient id="g-gold"><stop offset="0" stopColor="#4d2c08" /><stop offset=".22" stopColor="#d6962f" /><stop offset=".34" stopColor="#fff0b8" /><stop offset=".5" stopColor="#c07f21" /><stop offset=".84" stopColor="#6b400d" /><stop offset="1" stopColor="#ff9c3f" /></linearGradient>
        <filter id="g-glow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="13" /></filter>
      </defs>
      {fingers.slice(0, 2).map((f) => <Joint key={f.id} f={f} i={0} />)}
      {/* forearm */}
      <g stroke="#0c0505" strokeWidth="4" strokeLinejoin="round">
        <path fill="#17120f" d="M284 520h122l22 360H252z" />
        <path fill="url(#g-red)" d="M262 604l34-34h100l32 34 26 280H222z" />
        <path fill="url(#g-gold)" d="M304 640l20-22h52l20 22 18 244H284z" />
        <path fill="url(#g-red)" d="M330 690h40l8 194h-58z" />
        <path fill="url(#g-gold)" d="M276 540l18-20h104l18 20-10 34H286z" />
        {/* back of the hand */}
        <path fill="#17120f" d="M262 330l60-44h70l52 46-6 104-34 84H290l-30-70z" />
        <path fill="url(#g-red)" d="M270 348l54-46h64l46 42-8 86-34 70h-86l-34-60z" />
        <path fill="url(#g-gold)" d="M306 366l28-26h42l24 24-6 58-22 38h-40l-24-36z" />
      </g>
      <path d="M288 356l40-38M282 380l4 56" stroke="#fff" strokeWidth="4" opacity=".55" strokeLinecap="round" />
      <g data-stone style={{ color: "#ffd83a" }}><circle cx="352" cy="400" r="56" fill="currentColor" opacity=".45" filter="url(#g-glow)" /><path d="M330 400l10-22h24l10 22-10 22h-24z" fill="currentColor" stroke="#fff" strokeWidth="3" /></g>
      {fingers.slice(2).map((f) => <Joint key={f.id} f={f} i={0} />)}
      {/* energy running down the arm */}
      <g data-veins fill="none" strokeWidth="5" strokeLinecap="round" filter="url(#g-vein)">
        {[["#b14dff", "M340 300C330 360 350 380 346 440S330 560 318 640 326 780 306 880"], ["#3f8dff", "M298 316C296 380 318 420 312 480S296 600 290 700 268 800 262 880"], ["#ff3b30", "M382 306C392 370 372 420 382 490S396 620 392 700 404 800 398 880"], ["#35e07a", "M268 446C300 470 330 500 336 560S352 700 348 760 356 840 352 880"], ["#ff9d2e", "M416 332C420 400 400 450 408 520S424 640 424 720 438 820 440 880"]].map(([c, d]) => <path key={c} d={d} stroke={c} pathLength="1" strokeDasharray="1" strokeDashoffset="1" />)}
      </g>
    </svg>
  );
}
