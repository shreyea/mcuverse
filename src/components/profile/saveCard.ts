import { heroCast } from "@/components/comic/cast";
import { portrait } from "@/components/comic/Portrait";
import { site } from "@/lib/site";
import type { Profile } from "@/lib/profile";
import type { HeroLook } from "./heroLook";
import { roster } from "@/lib/characters";

const failed = "The image could not be made in this browser.";
type Card = { me: Profile; name: string; code: string; rank: string; look: HeroLook; quiz: string; did: string; films: boolean[] };

const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });

/** Breaks text into lines that fit, where the room can differ from line to line. Endless words are cut. */
function wrap(g: CanvasRenderingContext2D, t: string, room: (line: number) => number) {
  const lines: string[] = [];
  let line = "";
  for (let word of t.split(" ")) {
    if (line && g.measureText(`${line} ${word}`).width <= room(lines.length)) { line += ` ${word}`; continue; }
    if (line) lines.push(line);
    while (g.measureText(word).width > room(lines.length)) {
      let n = word.length - 1;
      while (n > 1 && g.measureText(word.slice(0, n)).width > room(lines.length)) n--;
      lines.push(word.slice(0, n)); word = word.slice(n);
    }
    line = word;
  }
  return [...lines, line];
}

/** On a phone, offers the picture to Photos and other apps. Everywhere else it is downloaded. */
async function hand(blob: Blob, file: string) {
  const picture = new File([blob], file, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [picture] })) {
    try { await navigator.share({ files: [picture] }); return "Card saved."; }
    catch (e) { if ((e as Error).name === "AbortError") return "Not saved. Press the button again when you’re ready."; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = file; a.hidden = true;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  return "Card saved to your downloads.";
}

/** Redraws the front of the card at print size, your photo included, and hands it over. Returns what to tell you. */
export async function saveCard({ me, name, code, rank, look, quiz, did, films }: Card): Promise<string> {
  try {
    await document.fonts.ready;
    const root = getComputedStyle(document.documentElement);
    const face = (v: string, f: string) => `${root.getPropertyValue(v).trim() || f}, ${f}`;
    const slab = face("--f-slab", "serif"), type = face("--f-typewriter", "monospace");
    const c = document.createElement("canvas");
    c.width = 1600;
    c.height = 1024;
    const g = c.getContext("2d")!, INK = "#1c0d08", crt = face("--f-crt", "monospace");
    const text = (t: string, x: number, y: number, font: string, fill: string, max?: number) => { g.font = font; g.fillStyle = fill; g.fillText(t, x, y, max); };
    const box = (x: number, y: number, w: number, h: number, fill: string) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
    const heading = (t: string, x: number, y: number, font: string, fill: string, wide: number) => { g.font = font; g.lineJoin = "round"; g.lineWidth = wide; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
    g.beginPath(); g.roundRect(0, 0, 1600, 1024, 56); g.clip(); box(0, 0, 1600, 1024, INK);
    g.save(); g.beginPath(); g.roundRect(12, 12, 1576, 1000, 44); g.clip();
    const paper = g.createLinearGradient(0, 0, 1600, 1024); paper.addColorStop(0, "#fff6df"); paper.addColorStop(1, "#f3d9a2"); g.fillStyle = paper; g.fillRect(12, 12, 1576, 1000);
    g.fillStyle = "#e0a35a4d"; for (let y = 160; y < 880; y += 16) for (let x = 590; x < 1590; x += 16) { g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill(); }
    box(12, 12, 1576, 140, "#d9601f"); heading("TVA", 56, 122, `400 112px ${slab}`, "#ffd98a", 16); text("Variant identification", 330, 98, `700 42px ${type}`, "#fff3d6");
    g.font = `400 58px ${crt}`; const tag = g.measureText(code).width; box(1540 - tag - 40, 42, tag + 40, 78, INK); text(code, 1520 - tag, 100, `400 58px ${crt}`, "#ffb347");
    // The picture, on rays of the hero's colour
    const X = 12, Y = 164, W = 560, H = 700, cx = X + W / 2, cy = Y + H * 0.62;
    box(12, 152, 1576, 12, INK); g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); box(X, Y, W, H, look.ground); g.fillStyle = "#ffffff42";
    for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1200, cy + Math.sin(a) * 1200); g.lineTo(cx + Math.cos(a + 0.157) * 1200, cy + Math.sin(a + 0.157) * 1200); g.fill(); }
    const glow = g.createRadialGradient(cx, cy, 60, cx, cy, 380); glow.addColorStop(0, look.accent); glow.addColorStop(1, `${look.accent}00`); g.fillStyle = glow; g.fillRect(X, Y, W, H);
    const im = await load(me.photo || portrait(heroCast[me.hero] ?? "ironman")), k = Math.max(W / im.width, H / im.height);
    g.drawImage(im, X + (W - im.width * k) / 2, Y + (H - im.height * k) * (me.photo ? 0.25 : 0), im.width * k, im.height * k);
    g.drawImage(await load(`/ink/logo-${look.glyph}.webp`), X + 18, Y + H - 158, 140, 140); g.restore(); box(572, 164, 12, 700, INK);
    const aura = document.querySelector<HTMLCanvasElement>("canvas[class*=aura]");
    if (aura) { g.save(); g.beginPath(); g.arc(1452, 296, 100, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(1452, 296, 90, 0, 7); g.clip(); g.drawImage(aura, 1362, 206, 180, 180); g.restore(); }
    text(name, 632, 284, `400 88px ${slab}`, "#2b1206", 690);
    const field = (label: string, value: string, x: number, y: number, max: number) => { text(label, x, y, `400 34px ${type}`, "#7a3a14"); text(value, x, y + 48, `700 44px ${type}`, "#2b1206", max); };
    field("Allegiance", roster.find((h) => h.id === me.hero)?.name ?? "", 632, 390, 640); field("Quiz rank", quiz, 1010, 390, 330);
    g.font = `400 60px ${slab}`; const stampAt = 1530 - Math.min(620, g.measureText(rank).width) - 100;
    // Your own words shrink until they fit, and the lower lines keep clear of the stamp.
    text("Nexus event", 632, 510, `400 34px ${type}`, "#7a3a14");
    for (let size = 46; ; size -= 2) {
      const step = Math.round(size * 1.18), first = 516 + step;
      g.font = `700 ${size}px ${type}`;
      const said = wrap(g, did, (i) => (first + i * step > 676 ? stampAt : 1548) - 632);
      if (first + (said.length - 1) * step > 846 && size > 20) continue;
      said.forEach((l, i) => text(l, 632, first + i * step, `700 ${size}px ${type}`, "#2b1206"));
      break;
    }
    g.save(); g.translate(1530, 790); g.rotate(-0.1); g.font = `400 60px ${slab}`; const wide = Math.min(620, g.measureText(rank).width); box(-wide - 56, -78, wide + 56, 104, "#b3201b"); box(-wide - 50, -72, wide + 44, 92, "#fff6df"); box(-wide - 44, -66, wide + 32, 80, "#b3201b"); box(-wide - 40, -62, wide + 24, 72, "#fff6df"); text(rank, -wide - 28, -6, `400 60px ${slab}`, "#b3201b", wide); g.restore();
    box(12, 864, 1576, 148, "#2b1206"); box(12, 864, 1576, 10, INK); text(`${films.filter(Boolean).length} of ${films.length} films on file`, 56, 922, `400 40px ${crt}`, "#ffcf82");
    g.textAlign = "right"; text(`${site.name}, an unofficial fan project`, 1544, 922, `400 32px ${crt}`, "#ffcf82"); g.textAlign = "left";
    box(56, 965, 1488, 5, "#ff9a3c"); films.forEach((on, i) => { g.beginPath(); g.arc(68 + i * (1464 / (films.length - 1)), 967, 13, 0, 7); g.fillStyle = on ? "#fff6df" : "#5d2a0d"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#ff9a3c"; g.stroke(); });
    g.restore();
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    if (!blob) return failed;
    return await hand(blob, `tva-card-${code}.png`);
  } catch {
    return failed;
  }
}
