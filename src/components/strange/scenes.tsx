import type { ReactNode } from "react";

const svg = (children: ReactNode) => <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{children}</svg>;
const windows = (x: number, y: number, cols: number, rows: number, fill: string) =>
  Array.from({ length: cols * rows }, (_, i) => ((i * 7 + x) % 5 ? <path key={i} fill={fill} d={`M${x + (i % cols) * 30} ${y + Math.floor(i / cols) * 44}h14v24h-14z`} /> : null));

/** One illustrated place per key moment, in the same order as the character data. */
export const scenes: ReactNode[] = [
  // New York, folding over itself
  svg(<>
    <path fill="#f4b46a" d="M0 0h1600v900H0z" /><circle cx="800" cy="450" r="210" fill="#ffe3b0" />
    <g id="fold-block">
      <path fill="#c4653a" d="M0 900V560h150v-70h120v120h90v-190h130v260h110v-90h110v210h180v-150h120v90h110V520h140v110h90V460h130v150h120v290z" />
      <path fill="#7d2a22" d="M0 900V690h110V560h140v170h100V600h60l20-90 20 90h50v170h210V680h120v90h240v-90h130V560h110v140h120V630h170v270z" />
      <path fill="#2f0f14" d="M0 900V800h240v-80h130v90h330v50h260v-60h230v-90h150v70h260v120z" />
      {windows(140, 590, 3, 4, "#ffcf8a")}{windows(1200, 590, 3, 4, "#ffcf8a")}{windows(420, 640, 2, 3, "#ffcf8a")}{windows(1450, 660, 4, 3, "#ffcf8a")}
    </g>
    <use href="#fold-block" transform="translate(1600 900) rotate(180)" />
    <path d="M0 450C300 380 500 520 800 450s500-70 800 0" fill="none" stroke="#fff3d6" strokeWidth="5" strokeDasharray="28 18" />
  </>),
  // The Dark Dimension
  svg(<>
    <path fill="#1b0b3a" d="M0 0h1600v900H0z" />
    <path fill="#4a1470" d="M0 620C260 500 380 760 700 640s420-300 900-180v440H0z" /><path fill="#a01f7a" d="M0 760c300-120 520 60 800-20s480-220 800-90v250H0z" />
    <path d="M0 160c300 160 420-120 760 40s520 60 840-90M200 900C360 600 300 420 520 200M1400 900c-60-300 100-420-80-760" fill="none" stroke="#38d6c0" strokeWidth="9" />
    <g><circle cx="330" cy="260" r="130" fill="#f0622d" /><path fill="#8a1f4d" d="M330 130a130 130 0 010 260c70-60 70-200 0-260z" /><circle cx="1330" cy="560" r="96" fill="#38d6c0" /><path fill="#146b78" d="M1330 464a96 96 0 010 192c50-50 50-140 0-192z" /><circle cx="520" cy="690" r="54" fill="#ffc03a" /><circle cx="1120" cy="170" r="42" fill="#ff5ea0" /></g>
    <path fill="#0c0420" d="M560 420c60-190 420-190 480 0 30 130-60 300-240 330-180-30-270-200-240-330z" />
    <g fill="none" stroke="#c94be0" strokeWidth="8"><path d="M600 420c60-130 340-130 400 0M590 480c120-60 300-60 420 0M610 560c120 40 260 40 380 0M650 640c90 40 210 40 300 0" /></g>
    <path fill="#ff7ad9" d="M650 470l110 40-20 40-80-20zM950 470l-110 40 20 40 80-20z" /><path fill="#fff" d="M690 500l50 18-8 14-36-10zM910 500l-50 18 8 14 36-10z" />
  </>),
  // Titan
  svg(<>
    <path fill="#e8743b" d="M0 0h1600v900H0z" /><path fill="#f6a65a" d="M0 380h1600v520H0z" /><circle cx="1180" cy="270" r="190" fill="#ffd9a0" /><path d="M900 330c180 60 420-10 580-140" fill="none" stroke="#a83a24" strokeWidth="16" />
    <path fill="#b04428" d="M0 640l170-160 90 70 150-210 80 130 140-60 110 170 210-110 170 130 170-190 120 120 190-70v440H0z" />
    <g fill="none" stroke="#6b1e1c" strokeWidth="34"><path d="M220 900C120 620 260 420 470 400" /><path d="M1420 900c60-240-60-430-260-470" /></g>
    <path fill="#6b1e1c" d="M0 780l260-70 240 60 330-50 270 60 260-70 240 60v130H0z" /><path fill="#33090f" d="M0 850l400-40 380 30 420-40 400 30v70H0z" />
    <g fill="#33090f"><path d="M776 812c-8-60-60-60-86-30 30-90 60-120 110-122 50 2 80 32 110 122-26-30-78-30-86 30z" /><circle cx="800" cy="640" r="24" /></g>
    <g fill="none" stroke="#62e89a" strokeWidth="5"><ellipse cx="800" cy="720" rx="180" ry="46" /><ellipse cx="800" cy="720" rx="230" ry="66" strokeDasharray="30 16" /></g>
  </>),
  // The battlefield, every door open
  svg(<>
    <path fill="#46525e" d="M0 0h1600v900H0z" /><path fill="#6f7d86" d="M0 300c300-80 500 50 800 0s520-60 800 10v590H0z" /><path fill="#a8a797" d="M0 480c400-60 900-10 1600-40v460H0z" />
    {[[250, 440, 120, "#f1c36a"], [560, 390, 84, "#74c0a4"], [800, 430, 150, "#ffe2a0"], [1070, 380, 90, "#7ab4ea"], [1360, 440, 128, "#e98f5a"], [410, 610, 66, "#c9a0ea"], [1210, 610, 70, "#74c0a4"]].map(([x, y, r, c]) => (
      <g key={`${x}`}><circle cx={x} cy={y} r={r} fill={c as string} /><circle cx={x} cy={y} r={r} fill="none" stroke="#ff8a1e" strokeWidth="13" /><circle cx={x} cy={y} r={r} fill="none" stroke="#fff1c9" strokeWidth="4" strokeDasharray="26 8" />
        <g fill="#1f262d" transform={`translate(${x} ${+y + +r * 0.92}) scale(${+r / 100})`}>{[-44, 0, 44].map((d) => <path key={d} d={`M${d - 15} 0l4-44c-10-4-10-34 11-36 21 2 21 32 11 36l4 44z`} />)}{[-44, 0, 44].map((d) => <circle key={d} cx={d} cy="-92" r="11" />)}</g></g>
    ))}
    <path fill="#3a3d3c" d="M0 720l210-40 190 50 260-60 290 50 260-40 390 50v170H0z" /><path fill="#171a1c" d="M0 810l330-30 420 40 400-50 450 40v90H0z" />
  </>),
  // The New York Sanctum and its window
  svg(<>
    <path fill="#0d3b45" d="M0 0h1600v900H0z" /><path fill="#1d6472" d="M330 0h940v900H330z" />
    <circle cx="800" cy="400" r="320" fill="#ffc46a" /><circle cx="800" cy="400" r="320" fill="none" stroke="#24110c" strokeWidth="30" />
    <g fill="none" stroke="#24110c" strokeWidth="15"><path d="M482 370C640 130 960 130 1118 370M482 430c158 240 478 240 636 0M590 170c40 200 380 260 500 80M1010 630c-40-200-380-260-500-80" /><circle cx="800" cy="400" r="120" /></g>
    <circle cx="800" cy="400" r="66" fill="#ff8a3a" />
    <path fill="#ffc46a" opacity=".4" d="M560 760h480l240 140H320z" />
    <g fill="#24110c"><path d="M0 0h190v900H0zM1410 0h190v900h-190z" /><path d="M190 760h1220v26H190z" /></g>
    {[0, 1, 2, 3, 4, 5].map((r) => <g key={r}>{[0, 1, 2, 3, 4].map((c) => <g key={c}><path fill={["#a8322c", "#d99a4a", "#2d7f78", "#e4d1a6", "#6d2a4e"][(r + c) % 5]} d={`M${18 + c * 33} ${40 + r * 145 + ((c * 17) % 24)}h24v${104 - ((c * 17) % 24)}h-24zM${1428 + c * 33} ${40 + r * 145 + ((c * 23) % 28)}h24v${104 - ((c * 23) % 28)}h-24z`} /></g>)}<path stroke="#5a3020" strokeWidth="9" d={`M0 ${149 + r * 145}h190M1410 ${149 + r * 145}h190`} /></g>)}
  </>),
];
