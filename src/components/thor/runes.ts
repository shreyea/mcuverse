/** The Elder Futhark, cut the way it was meant to be: straight strokes, no curves. Each sits in a box 4 wide and 8 tall. */
const cuts: Record<string, string> = {
  f: "M0 0V8M0 2.6L3 .4M0 4.8L3 2.6", u: "M0 8V0L3 2.500V8", þ: "M0 0V8M0 2L2.500 4L0 6", a: "M0 0V8M0 .4L3 2.6M0 3L3 5.2", r: "M0 8V0L2.800 2L0 4L3 8", k: "M2.800 1L0 4L2.800 7", g: "M0 0L4 8M4 0L0 8", w: "M0 8V0L2.600 2L0 4",
  h: "M0 0V8M3.500 0V8M0 2.800L3.500 5.200", n: "M1.500 0V8M0 2.800L3 5.200", i: "M0 0V8", j: "M2 0L0 2.400L2 4.800M2 3.200L4 5.600L2 8", p: "M3.400 0L2.400 1.800L0 0V8L2.400 6.200L3.400 8", z: "M2 0V8M0 0L2 3L4 0", s: "M2.600 0L0 3L2.600 5L0 8", t: "M2 0V8M0 2.600L2 0L4 2.600",
  b: "M0 0V8M0 0L2.600 2L0 4L2.600 6L0 8", e: "M0 8V0L2 2.500L4 0V8", m: "M0 8V0L4 3.600M4 8V0L0 3.600", l: "M0 8V0L2.800 2.400", ŋ: "M2 1.400L4 4L2 6.600L0 4Z", d: "M0 0V8L4 0V8Z", o: "M0 8L3.600 3.400L2 .4L.4 3.400L4 8",
};
const wide: Record<string, number> = { i: 0, u: 3, þ: 2.5, a: 3, r: 3, k: 2.8, w: 2.6, h: 3.5, n: 3, s: 2.6, b: 2.6, l: 2.8, f: 3, p: 3.4 };
const spell = (text: string) => text.toLowerCase().replace(/ö/g, "o").replace(/th/g, "þ").replace(/ng/g, "ŋ").replace(/[cq]/g, "k").replace(/x/g, "ks").replace(/v/g, "w").replace(/y/g, "i");

/** Words in runes: each cut with where it goes, and the length of the whole line. Two dots part the words, as on real stones. */
export function carve(text: string) {
  let x = 0;
  const marks: { d: string; x: number }[] = [];
  for (const c of spell(text)) {
    if (c === " ") { marks.push({ d: "M0 2.6V3M0 5.200V5.600", x: x + 0.4 }); x += 2.6; continue; }
    if (!cuts[c]) continue;
    marks.push({ d: cuts[c], x }); x += (wide[c] ?? 4) + 1.7;
  }
  return { marks, length: Math.max(1, x - 1.7) };
}
/** One picture for each of his powers, in a 100 by 100 box. */
export const signs = [
  "M58 4L24 54H46L36 96L78 40H54L66 4Z",
  "M50 26V88M50 34C36 12 16 12 4 20C16 24 20 30 22 38C14 36 10 38 8 42C20 44 34 52 50 62M50 34C64 12 84 12 96 20C84 24 80 30 78 38C86 36 90 38 92 42C80 44 66 52 50 62M40 88H60",
  "M8 90L34 30L46 54L60 18L92 90ZM46 54L40 70L52 90M60 18L56 40L66 58",
  "M50 24A26 26 0 1 0 50 76A26 26 0 1 0 50 24M50 4V14M50 86V96M4 50H14M86 50H96M17 17L25 25M75 75L83 83M83 17L75 25M25 75L17 83M42 50L50 40L58 50L50 60Z",
  "M26 16H74V44H26ZM44 44V80H56V44M40 80H60M8 92L22 74M92 92L78 74M50 96V88M14 60L22 56M86 60L78 56",
  "M50 96V44M50 60L28 42M50 60L72 42M50 44L36 22M50 44L64 22M28 42L12 40M28 42L26 24M72 42L88 40M72 42L74 24M36 22L30 6M64 22L70 6M50 44V8M50 96L34 88M50 96L66 88",
];
