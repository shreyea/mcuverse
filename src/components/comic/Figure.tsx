import { cast } from "./cast";
import { inkKey, inkSize } from "./ink";

/** Panel units per centimetre, so a grown man is about 255 high. */
const CM = 1.34;

/** One person, standing with their feet on 0,0. The drawings are made by scripts/ink and listed in ink.json. */
export function Figure({ who, pose = "stand", mood = "calm", close, cover }: { who: string; pose?: string; mood?: string; close?: boolean; cover?: boolean }) {
  const key = inkKey(who, pose, mood, close, cover), d = inkSize(key);
  if (!d) throw new Error(`${key} has not been drawn`);
  const [w, h, x, y, px] = d, k = (CM * (cast[who].size ?? 1)) / px;
  return <image href={`/ink/${key}.webp`} width={+(w * k).toFixed(1)} height={+(h * k).toFixed(1)} x={+(-x * k).toFixed(1)} y={+(-y * k).toFixed(1)} />;
}
