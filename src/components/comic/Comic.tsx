import type { CSSProperties } from "react";
import type { Item, Shot } from "@/lib/boards";
import { cast } from "./cast";
import { Figure } from "./Figure";
import { tones } from "./tones";
import { props, Thing } from "./props";
import s from "./comic.module.css";

const H = 260, S = 0.8;
const ACTION = ["punch", "fly", "run", "cast", "fall", "raise"];

/** Works out where everyone stands: people and ground props share the width, some a step nearer than others, and things in the sky go behind them. */
function Scene({ items, wide, near = 0, width, cover }: { items: Item[]; wide: boolean; near?: number; width?: number; cover?: boolean }) {
  const W = width ?? (wide ? 760 : 400), isProp = (i: Item) => !cast[i.id];
  for (const i of items) if (isProp(i) && !props[i.id]) throw new Error(`Nothing called ${i.id} to draw`);
  const high = items.filter((i) => isProp(i) && props[i.id].high), back = items.filter((i) => i.back && !high.includes(i)), front = items.filter((i) => !i.back && !high.includes(i));
  const need = front.map((i) => (i.close ? 200 : isProp(i) ? (props[i.id].w ?? 90) + 8 : i.pose === "down" ? 200 : (({ arms: 128, punch: 150, cast: 158, shrug: 122, point: 140, fall: 146, fly: 146, run: 124, kneel: 110 } as Record<string, number>)[i.pose] ?? 92) * Math.max(0.74, (cast[i.id].size ?? 1) * (0.72 + 0.28 * (cast[i.id].bulk ?? 1)))));
  const total = need.reduce((a, b) => a + b, 0), upright = front.every((i) => !["down", "fall", "kneel"].includes(i.pose) && !isProp(i)), fit = (W - 6) / Math.max(1, total), tall = Math.max(0.1, ...front.filter((i) => !isProp(i) && !i.close).map((i) => cast[i.id].size ?? 1)), most = tall > 1.050 ? 1.550 / tall : 9, k = Math.min(upright && near ? near : 1.120, fit, most), slack = Math.min(60, (W - total * k) / (front.length + 1));
  const starts = need.map((_, i) => need.slice(0, i).reduce((a, b) => a + b * k + slack, (W - total * k - slack * (front.length - 1)) / 2));
  // One person facing one big thing: they share the panel instead of standing in front of it.
  const facing = front.length === 1 && high.length === 1 && !["portal", "sun", "zap", "boom", "hexes", "crack", "bolt", "hole", "dust", "webs", "bridge"].includes(high[0].id);
  const spots = front.map((_, i) => (facing ? W * 0.32 : starts[i] + (need[i] * k) / 2));
  const draw = (i: Item, x: number, y: number, z: number, key: string) => (
    <g key={key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(i.flip ? -z : z).toFixed(3)} ${z.toFixed(3)})`}>{isProp(i) ? <Thing id={i.id} /> : <Figure who={i.id} pose={i.pose} mood={i.mood} close={i.close} cover={cover} />}</g>
  );
  // Every other person takes a step towards the reader, unless there are only two of them.
  const step = (n: number) => (front.length > 2 && !isProp(front[n]) ? (n % 2 ? 1.130 : 0.940) : 1), order = front.map((_, n) => n).sort((a, b) => step(a) - step(b));
  return (
    <>
      <svg className={s.people} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {high.map((i, n) => draw(i, facing ? W * 0.74 : (W * (n + 1)) / (high.length + 1), i.id === "bridge" ? 120 : facing ? 104 : 78, high.length > 2 ? 0.8 : facing ? 1.350 : 1.120, `h${n}`))}
        {back.map((i, n) => { const size = cast[i.id]?.size ?? 1, z = isProp(i) ? 1.500 : (1.780 * S) / size; return draw(i, (W * (n + 1)) / (back.length + 1) + (front.length === 1 ? (n ? -1 : 1) * W * (["fall", "down"].includes(i.pose) ? 0.3 : 0.18) : 0), isProp(i) ? 200 : H + 118, z, `b${n}`); })}
        {order.map((n) => {
          const i = front[n];
          if (i.close) { const size = cast[i.id].size ?? 1, z = (2.500 * S) / size; return draw(i, spots[n], 116 + 222 * size * z, z, `f${n}`); }
          const z = k * step(n), y = H - 9 + Math.max(0, k - 1.120) * 200 + (step(n) - 1) * 70;
          return <g key={n}>{!["fly", "fall"].includes(i.pose) && <ellipse cx={spots[n]} cy={y + 1} rx={need[n] * k * 0.42} ry={8 * k} fill="#120a24" fillOpacity=".5" />}{draw(i, spots[n], y, isProp(i) ? k : z * S, `f${n}`)}</g>;
        })}
      </svg>
      {front.map((i, n) => i.say && <p key={n} className={s.say} style={{ "--x": `${Math.round((spots[n] / W) * 100)}%` } as CSSProperties}>{i.say}</p>)}
    </>
  );
}

/** Lines that pull the eye to the middle, each one a little different. */
const focus = (seed: number) => Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * 6.283 + ((i * 37 + seed * 13) % 10) * 0.009, r = 175 + ((i * 53 + seed * 29) % 9) * 15, t = 0.011 + ((i * 17 + seed) % 5) * 0.005, x = (q: number, d: number) => `${(400 + Math.cos(q) * d * 1.250).toFixed(0)} ${(165 + Math.sin(q) * d * 0.800).toFixed(0)}`; return `M${x(a, r)}L${x(a - t, 640)}L${x(a + t, 640)}Z`; }).join("");

function Backdrop({ shot, seed, first }: { shot: Shot; seed: number; first?: boolean }) {
  const tone = shot.tone ? tones[shot.tone] : null, action = Boolean(shot.sfx) || shot.items.some((i) => ACTION.includes(i.pose)), rays = ["rays", "blood", "gamma", "magic", "storm", "gold", "void"].includes(shot.place);
  if (shot.tone && !tone) throw new Error(`No place called ${shot.place}.${shot.tone}`);
  return (
    <div className={s.behind} data-cam={action ? (seed % 2 ? "left" : "right") : ["wide", "low", "near"][seed % 3]}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.place} src={`/ink/place-${shot.place}-${first ? "c" : (seed % 2) + 1}.webp`} alt="" width={first ? 1260 : 1500} height={first ? 945 : 563} loading={first ? "eager" : "lazy"} decoding="async" />
      {tone && <span className={s.tone} style={{ background: tone[0], opacity: tone[1] }} />}
      {action && !rays && <svg className={s.lines} viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={focus(seed)} fill={["space", "night", "ship", "quantum", "cave", "under"].includes(shot.place) || shot.tone === "dark" ? "#fff" : "#120c14"} /></svg>}
    </div>
  );
}

export function Panel({ shot, span = 6, seed = 1, left, right }: { shot: Shot; span?: number; seed?: number; left?: boolean; right?: boolean }) {
  return (
    <li className={s.panel} style={{ "--span": span } as CSSProperties} data-l={left || undefined} data-r={right || undefined} data-splash={span === 12 || undefined}>
      <div className={s.frame}>
        <Backdrop shot={shot} seed={seed} />
        <p className={s.caption}>{shot.text}</p>
        <div className={s.stage} data-talk={shot.items.some((i) => i.say) || undefined}><Scene items={shot.items} wide={span > 8} width={span > 8 && shot.items.length < 4 ? 560 : undefined} near={span > 8 ? 1.550 : seed % 3 ? 1.620 : 1.120} /></div>
        {shot.sfx && <span className={s.sfx} aria-hidden="true" data-n={seed % 3} data-long={shot.sfx.length > (span < 6 ? 5 : 7) || undefined}>{shot.sfx}</span>}
      </div>
    </li>
  );
}

/** Ways to break up a page. The one that gives the busiest panels the most room wins. */
const plans: Record<number, number[][][]> = {
  1: [[[12]]], 2: [[[7, 5]], [[5, 7]]], 3: [[[7, 5], [12]], [[12], [5, 7]], [[5, 7], [12]], [[12], [7, 5]]],
  4: [[[7, 5], [5, 7]], [[5, 7], [7, 5]], [[12], [4, 4, 4]], [[4, 4, 4], [12]]], 5: [[[7, 5], [12], [5, 7]], [[5, 7], [4, 4, 4]], [[4, 4, 4], [7, 5]], [[12], [5, 7], [7, 5]], [[5, 7], [7, 5], [12]]],
  6: [[[12], [4, 4, 4], [5, 7]], [[7, 5], [5, 7], [7, 5]], [[7, 5], [12], [4, 4, 4]]],
};
export function Strip({ shots, seed }: { shots: Shot[]; seed: number }) {
  const weight = shots.map((x) => x.items.reduce((a, i) => a + (i.close || i.back ? 0.8 : 1), 0) + x.text.length / 130);
  const score = (p: number[][], i: number) => p.flat().reduce((a, span, n) => a - Math.abs(span / 3 - weight[n]), 0) + (((seed * 31 + i * 17) % 10) / 10) * 1.400;
  const plan = plans[shots.length].reduce((best, p, i, all) => (score(p, i) > score(best, all.indexOf(best)) ? p : best));
  const cells = plan.flatMap((row) => row.map((span, i) => ({ span, left: i > 0, right: i < row.length - 1 })));
  return <ol className={s.strip}>{shots.map((x, n) => <Panel key={n} shot={x} seed={seed * 7 + n} {...cells[n]} />)}</ol>;
}

/** One person in one place, for a small square panel. */
export function Vignette({ who, shot, seed }: { who: string; shot: Shot; seed: number }) {
  const [i] = shot.items;
  return <span className={s.vignette}><Backdrop shot={shot} seed={seed} /><svg className={s.people} viewBox="0 0 300 300" aria-hidden="true"><g transform="translate(150 372) scale(1.350)"><Figure who={who} pose={i.pose} mood={i.mood} /></g></svg></span>;
}

/** The cover art. Everyone stands closer than they do inside, cut off at the knee. */
export function CoverArt({ shot, seed }: { shot: Shot; seed: number }) {
  const crowd = shot.items.filter((i) => cast[i.id] && !i.back).length;
  return <><Backdrop shot={shot} seed={seed} first /><div className={s.coverStage} data-crowd={crowd > 3 || undefined}><Scene items={shot.items} wide cover near={1.850} width={crowd > 3 ? 560 : crowd > 1 ? 440 : 400} /></div></>;
}
