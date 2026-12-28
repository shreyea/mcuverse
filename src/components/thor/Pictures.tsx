import type { ReactNode } from "react";
import { carve } from "./runes";

/** A line of real runes. The same words are always nearby in plain English, so this stays silent for screen readers. */
export function Runes({ text, className }: { text: string; className?: string }) {
  const { marks, length } = carve(text);
  return <svg viewBox={`-1 -1 ${(length + 2).toFixed(1)} 10`} className={className} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">{marks.map((m, i) => <path key={i} d={m.d} transform={`translate(${m.x.toFixed(1)} 0)`} />)}</svg>;
}

type Pose = { x: number; y: number; k?: number; flip?: boolean; cape?: string; tunic?: string; skin?: string; hat?: "helm" | "horns" | "hair" | "bare"; arm?: "up" | "out" | "down"; children?: ReactNode };
/** One small person, the way old weavers and carvers drew them. Feet at x, y. */
function Man({ x, y, k = 1, flip, cape, tunic = "currentColor", skin = "currentColor", hat = "helm", arm = "down", children }: Pose) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      {cape && <path d="M-8-62L-34-6L-22-10L-14-2L4-20V-60Z" fill={cape} />}
      <path d="M-13-24h11v24h-14v-4l4-2zM3-24h11l1 18 6 2v4H4z" fill={tunic} /><path d="M-13-62H13L18-22H-18Z" fill={tunic} />
      <path d={{ up: "M8-60L26-84L32-80L16-52ZM-8-58L-22-40L-17-36L-6-46Z", out: "M8-60L38-52L37-45L10-48ZM-8-58L-22-40L-17-36L-6-46Z", down: "M8-60L24-36L18-32L6-46ZM-8-60L-24-36L-18-32L-6-46Z" }[arm]} fill={tunic} />
      <circle cy="-73" r="10.500" fill={skin} />{hat === "hair" && <path d="M-11-72C-14-90 14-90 11-74L4-80L-6-80L-8-58L-14-58Z" fill={cape ?? tunic} />}{hat === "helm" && <path d="M-12-75Q0-98 12-75Z" fill={tunic} />}{hat === "horns" && <path d="M-12-75Q0-94 12-75ZM-11-80Q-26-84-22-104Q-16-90-6-88ZM11-80Q26-84 22-104Q16-90 6-88Z" fill={tunic} />}
      {children}
    </g>
  );
}
const Hammer = ({ x, y, r = 0, k = 1, fill = "currentColor" }: { x: number; y: number; r?: number; k?: number; fill?: string }) => <path transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} fill={fill} d="M-20-10L-15-15H15L20-10V10L15 15H-15L-20 10ZM-3.500-15V-44H3.500V-15ZM-6-48H6V-43H-6Z" />;
const waves = (y: number, w: number, n: number) => Array.from({ length: Math.ceil(w / n) }, (_, i) => `${i ? "" : `M0 ${y}`}q${n / 4}-${n / 3} ${n / 2} 0t${n / 2} 0`).join("");

/** Three picture stones for how it began. */
export const picture = [
  <g key="prince"><path d="M40 250H320M60 250V120L74 96L88 120V250M112 250V76L130 44L148 76V250M212 250V76L230 44L248 76V250M272 250V120L286 96L300 120V250" fill="none" stroke="currentColor" strokeWidth="6" /><path d="M150 250V212H210V250ZM158 212V140L180 118L202 140V212Z" fill="currentColor" opacity=".35" /><Man x={180} y={212} k={1.05} arm="up" cape="currentColor" /><Hammer x={214} y={104} r={28} k={0.9} /><Man x={66} y={302} k={0.62} arm="up" /><Man x={104} y={302} k={0.62} arm="up" hat="horns" /><Man x={256} y={302} k={0.62} arm="up" flip /><Man x={296} y={302} k={0.62} arm="up" flip /></g>,
  <g key="war"><path d="M0 306L40 214L66 250L104 150L138 236L160 200L190 260L360 306Z" fill="currentColor" opacity=".28" /><Man x={262} y={300} k={2.5} arm="up" flip hat="bare" /><path d="M214 86L188 34L204 40L200 18L222 60Z" fill="currentColor" /><Man x={92} y={300} k={1.15} arm="up" cape="currentColor" /><Hammer x={134} y={178} r={52} k={1.05} /><path d="M150 160L176 138L170 156L192 146" fill="none" stroke="currentColor" strokeWidth="6" /><Man x={34} y={302} k={0.8} arm="out" /><path d="M30 40l8 14-8 14-8-14zM90 70l8 14-8 14-8-14zM150 36l8 14-8 14-8-14zM330 40l8 14-8 14-8-14z" fill="currentColor" /></g>,
  <g key="nobody"><path d="M180 0L150 74L176 70L148 150L214 58L186 62L206 0Z" fill="currentColor" /><path d="M0 252H360M20 268H120M190 276H340" stroke="currentColor" strokeWidth="6" fill="none" /><path d="M206 244V212L228 206L246 176H314L332 208L350 214V244Z" fill="currentColor" /><circle cx="240" cy="246" r="17" fill="currentColor" stroke="var(--rock)" strokeWidth="6" /><circle cx="318" cy="246" r="17" fill="currentColor" stroke="var(--rock)" strokeWidth="6" /><path d="M252 184H278V204H240ZM286 184H308L320 204H286Z" fill="var(--rock)" /><g transform="rotate(-82 128 240)"><Man x={128} y={292} hat="hair" arm="up" /></g><path d="M34 210c-8 0-8-26 0-26v-28h10v28c8 0 8 26 0 26v42H34z" fill="currentColor" /></g>,
];

const red = "#a5301f", blue = "#1f4468", gold = "#d9a032", cream = "#efe2c0", dark = "#241c1a", green = "#4c6a3a", skin = "#e0ae84";
const hero = { tunic: blue, cape: red, skin, hat: "hair" } as const;
/** Six scenes on one long strip of wool. */
export const weave = [
  <g key="mud"><path fill={blue} d="M0 0h440v300H0z" /><path stroke={cream} strokeWidth="4" opacity=".55" d="M30 10l-14 46M96 40l-14 46M160 6l-14 46M236 44l-14 46M300 12l-14 46M372 40l-14 46M420 90l-14 46M56 120l-14 46M130 130l-14 46M336 130l-14 46" /><path fill={cream} d="M52 250V120H64V250ZM376 250V120H388V250ZM44 116H396V128H44Z" /><path fill={dark} d="M0 250Q220 214 440 250V300H0Z" /><path fill={gold} opacity=".5" d="M220 226L120 60H320Z" /><Hammer x={226} y={214} k={1.5} fill={cream} /><g transform="translate(156 250)"><path fill={red} d="M-20-6L-10-52L16-44L30-6Z" /><path fill={skin} d="M10-46L56-40L56-32L12-36Z" /><circle cx="6" cy="-60" r="13" fill={skin} /><path fill={gold} d="M-8-56C-14-80 14-82 18-66L8-70L-2-68L-4-44L-12-44Z" /></g></g>,
  <g key="bridge"><path fill={dark} d="M0 0h440v300H0z" />{["#a5301f", "#d9a032", "#4c6a3a", "#1f6a88", "#5b3a78"].map((c, i) => <path key={c} fill={c} d={`M0 ${206 + i * 13}H262L${274 - i * 3} ${219 + i * 13}H0Z`} />)}<path fill={gold} d="M352 208A48 48 0 0 1 440 178V280H352Z" /><path fill={cream} d="M286 214l22-14-6 24zM318 236l18 12-24 6zM292 262l12-18 12 20zM330 196l14-8 2 16zM276 246l10 6-12 8z" /><Man x={226} y={206} k={1.35} arm="up" {...hero} /><Hammer x={276} y={92} r={64} k={1.25} fill={cream} /><path fill={cream} d="M40 60l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM130 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM340 70l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM400 26l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" /></g>,
  <g key="boats"><path fill="#12283c" d="M0 0h440v300H0z" />{[[60, 60], [112, 30], [170, 74], [226, 34], [286, 66], [340, 28], [392, 72], [84, 108], [316, 112], [250, 104]].map(([x, y]) => <g key={`${x}`}><circle cx={x} cy={y} r="9" fill={gold} /><circle cx={x} cy={y} r="4" fill={cream} /></g>)}<path d={waves(210, 440, 44)} fill="none" stroke="#3f7390" strokeWidth="7" /><path d={waves(238, 440, 44)} fill="none" stroke="#3f7390" strokeWidth="7" /><path fill={red} d="M96 200Q92 160 70 142Q92 146 108 168H300Q318 146 344 140Q318 164 312 200Q200 238 96 200Z" /><path fill={gold} d="M150 168Q160 130 176 146Q184 106 204 134Q216 92 232 134Q250 112 254 148Q270 138 272 168Z" /><path fill={cream} d="M176 168L186 158H238L250 168Z" /><path d={waves(270, 440, 44)} fill="none" stroke="#3f7390" strokeWidth="7" /></g>,
  <g key="arena"><path fill={gold} d="M0 0h440v300H0z" /><path fill={red} d="M0 0H440V74Q220 128 0 74Z" /><g fill={cream}>{Array.from({ length: 19 }, (_, i) => <circle key={i} cx={14 + i * 23} cy={30 + Math.round(Math.sin((i / 18) * Math.PI) * 26)} r="7" />)}</g><path fill="#1d7a86" d="M0 262H440V300H0Z" /><g transform="translate(318 266) scale(-1.95 1.95)"><path fill={green} d="M-20-24h15v24h-20v-5l5-2zM5-24h15l2 18 8 2v4H7z" /><path fill={green} d="M-24-66H24L20-20H-20Z" /><path fill={green} d="M14-66L44-88L52-78L22-46ZM-14-66L-42-40L-34-32L-14-46Z" /><path fill={cream} d="M-22-36H22V-20H-22Z" /><circle cy="-75" r="12" fill={green} /><path fill={red} d="M-14-78Q0-104 14-78ZM-3-94H3V-108H-3Z" /></g><path fill={cream} d="M202 74L226 62L240 78L216 92ZM219 88L190 120L184 114L212 84Z" /><Man x={112} y={266} k={1.45} tunic={dark} skin={skin} hat="helm" arm="up"><path fill={cream} d="M27-78L52-132L58-128L34-74Z" /></Man></g>,
  <g key="worthy"><path fill="#7a4a24" d="M0 0h440v300H0z" /><path fill={gold} d="M30 270V90Q70 36 110 90V270ZM330 270V90Q370 36 410 90V270Z" /><path fill={cream} d="M44 270V96Q70 60 96 96V270ZM344 270V96Q370 60 396 96V270Z" /><path fill={dark} d="M0 262H440V300H0Z" /><Man x={150} y={266} k={1.4} tunic={cream} skin={skin} hat="hair" cape={gold} arm="out" /><g transform="translate(262 266) scale(1.45)"><path fill={red} d="M-10-60L-36-4L6-16Z" /><path fill={dark} d="M-14-24h12v24h-15zM3-24h12l3 24H4z" /><path fill={blue} d="M-14-62H14Q30-38 20-20H-20Q-28-40-14-62Z" /><path fill={skin} d="M6-60L26-86L33-81L17-50Z" /><circle cy="-73" r="11" fill={skin} /><path fill={gold} d="M-12-70C-16-92 16-92 12-72L4-80L-8-78L-9-54L-15-54ZM-8-68H8L5-50L0-46L-5-50Z" /></g><Hammer x={310} y={112} r={14} k={1.25} fill={cream} /><path fill={gold} d="M330 66l22-20-6 18 18-6-24 26 4-16z" /></g>,
  <g key="uncle"><path fill="#c8653a" d="M0 0h440v300H0z" /><circle cx="330" cy="104" r="62" fill={gold} /><circle cx="330" cy="104" r="42" fill={cream} /><path fill={green} d="M0 250Q110 196 220 246T440 236V300H0Z" /><Man x={160} y={262} k={1.6} arm="up" {...hero} /><Hammer x={222} y={112} r={22} k={1.3} fill={cream} /><Man x={262} y={264} k={0.95} arm="up" tunic={gold} skin={skin} hat="hair" cape={dark} /><path fill={cream} d="M288 188L296 118L302 119L296 190ZM290 118Q262 112 262 150Q276 138 298 142Z" /><path fill={cream} d="M40 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM110 70l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" /></g>,
];

/** What each person has painted on their shield, in a 100 by 100 circle. */
export const boss = [
  <path key="loki" d="M50 30Q18 34 14 8Q8 44 34 54L38 82L50 92L62 82L66 54Q92 44 86 8Q82 34 50 30Z" />,
  <path key="odin" d="M50 20L62 40L94 26Q88 58 60 62L50 90L40 62Q12 58 6 26L38 40Z" />,
  <path key="frigga" d="M50 12C64 26 64 38 50 48C36 38 36 26 50 12ZM88 50C74 64 62 64 52 50C62 36 74 36 88 50ZM50 88C36 74 36 62 50 52C64 62 64 74 50 88ZM12 50C26 36 38 36 48 50C38 64 26 64 12 50Z" />,
  <path key="jane" d="M46 8H54V18H46ZM50 20L56 44L80 50L56 56L50 80L44 56L20 50L44 44ZM18 18L30 26L26 30ZM82 18L74 30L70 26ZM18 82L26 70L30 74ZM82 82L70 74L74 70Z" />,
  <path key="valkyrie" d="M50 16V90L42 82V30ZM54 16V90L62 82V30ZM36 34C22 28 12 34 4 46C14 44 18 48 20 54C26 52 32 54 36 60ZM68 34C82 28 92 34 98 46C90 44 86 48 84 54C78 52 72 54 68 60Z" />,
  <path key="hulk" d="M22 34L32 20H46L50 26L54 20H68L78 34L82 56L70 82H34L20 62ZM36 40V58H42V40ZM50 38V58H56V38ZM64 40V58H69V40Z" fillRule="evenodd" />,
  <path key="rocket" d="M14 14L34 28Q50 20 66 28L86 14L82 48L64 74L50 88L36 74L18 48ZM28 44L44 50L36 58ZM72 44L56 50L64 58Z" fillRule="evenodd" />,
  <path key="heimdall" d="M50 6L58 20V62H80V70H57V92H43V70H20V62H42V20Z" />,
  <path key="love" d="M50 88C20 62 12 46 18 30C24 16 44 16 50 32C56 16 76 16 82 30C88 46 80 62 50 88ZM54 34L38 56H48L44 74L62 50H51Z" fillRule="evenodd" />,
];
