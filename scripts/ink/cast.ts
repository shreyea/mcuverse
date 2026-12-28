/** Which drawings the comics need, and who is drawn with a woman's build. */
import { films } from "../../src/lib/films"; import { boardFor, coverFor } from "../../src/lib/boards"; import { cast } from "../../src/components/comic/cast"; import { chapterPose, heroCast } from "../../src/components/comic/cast"; import { lives } from "../../src/lib/stories"; import { inkKey } from "../../src/components/comic/ink";
export const women = new Set("pepper betty frigga jane mighty hela valkyrie love peggy nat yelena melina littlenat littleyel gamora mantis nebula ayesha hope wasp janet cassie teencass cross ghost ancient wanda witch america mj may liz jean shuri shuripanther ramonda riri vers carol pilot monica kamala darbenn katy mum sersi ajak thena val sue nova morgan".split(" ").filter((w) => cast[w]));
export function needed(slugs?: string[]) {
  const out = new Set<string>(), put = (i: { id: string; pose: string; mood: string; close?: boolean }, cover = false) => cast[i.id] && out.add(inkKey(i.id, i.pose, i.mood, i.close, cover));
  for (const { slug } of films) { if (slugs && !slugs.includes(slug)) continue; const b = boardFor(slug); for (const s of [...b.start, ...b.middle, ...b.end]) s.items.forEach((i) => put(i)); coverFor(slug).items.forEach((i) => put(i, true)); }
  // The hero stories: one small panel for each chapter of a life, and a portrait for the card.
  if (!slugs) for (const [hero, id] of Object.entries(heroCast)) { put({ id, pose: "hero", mood: "calm", close: true }); lives.find((l) => l.id === hero)?.chapters.forEach((_, n) => put({ id, ...chapterPose(n) })); }
  return [...out];
}
