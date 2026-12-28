import { heroCast } from "@/components/comic/cast";
import { portrait } from "@/components/comic/Portrait";
import { site } from "@/lib/site";
import type { Profile } from "@/lib/profile";
import type { HeroLook } from "./heroLook";
import { roster } from "@/lib/characters";

type Card = { me: Profile; name: string; code: string; rank: string; look: HeroLook; quiz: string; films: boolean[] };

const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });

/** Redraws the front of the card at print size and downloads it. Nothing is uploaded. */
export async function saveCard({ me, name, code, rank, look, quiz, films }: Card): Promise<boolean> {
  try {
    await document.fonts.ready;
    const root = getComputedStyle(document.documentElement);
    const face = (v: string, f: string) => `${root.getPropertyValue(v).trim() || f}, ${f}`;
    const slab = face("--f-slab", "serif"), type = face("--f-typewriter", "monospace");
    const c = document.createElement("canvas");
    c.width = 1000;
    c.height = 1560;
    const g = c.getContext("2d")!;
    const text = (t: string, x: number, y: number, font: string, fill: string, max?: number) => { g.font = font; g.fillStyle = fill; g.fillText(t, x, y, max); };
    // Foil edge
    const foil = g.createLinearGradient(0, 0, 1000, 1560);
    ["#8a3a10", "#ffcf7a", "#c8611f", "#fff0c0", "#d9742a", "#ffd98a", "#8a3a10"].forEach((k, i) => foil.addColorStop(i / 6, k));
    g.beginPath(); g.roundRect(0, 0, 1000, 1560, 64); g.fillStyle = foil; g.fill();
    g.save(); g.beginPath(); g.roundRect(30, 30, 940, 1500, 40); g.clip();
    g.fillStyle = "#2b1206"; g.fillRect(30, 30, 940, 940);
    text("TVA", 70, 116, `400 84px ${slab}`, "#ff9a3c");
    g.textAlign = "right"; text(`Variant ${code}`, 930, 106, `700 40px ${type}`, "#ffd98a"); g.textAlign = "left";
    // The picture, on rays of the hero's colour
    const X = 30, Y = 146, W = 940, H = 790, cx = X + W / 2, cy = Y + H * 0.62;
    g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip();
    g.fillStyle = look.ground; g.fillRect(X, Y, W, H);
    g.fillStyle = "#ffffff42";
    for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1200, cy + Math.sin(a) * 1200); g.lineTo(cx + Math.cos(a + 0.157) * 1200, cy + Math.sin(a + 0.157) * 1200); g.fill(); }
    const glow = g.createRadialGradient(cx, cy, 90, cx, cy, 480); glow.addColorStop(0, look.accent); glow.addColorStop(1, `${look.accent}00`); g.fillStyle = glow; g.fillRect(X, Y, W, H);
    const im = await load(me.photo || portrait(heroCast[me.hero] ?? "ironman")), k = Math.max(W / im.width, H / im.height);
    g.drawImage(im, X + (W - im.width * k) / 2, Y + (H - im.height * k) * (me.photo ? 0.25 : 0), im.width * k, im.height * k);
    g.restore();
    const aura = document.querySelector<HTMLCanvasElement>("canvas[class*=aura]");
    if (aura) { g.save(); g.beginPath(); g.arc(850, 816, 86, 0, 7); g.fillStyle = "#ffe9b8"; g.fill(); g.beginPath(); g.arc(850, 816, 78, 0, 7); g.clip(); g.drawImage(aura, 772, 738, 156, 156); g.restore(); }
    g.save(); g.translate(76, 880); g.rotate(-0.1); g.font = `400 54px ${slab}`; const wide = Math.min(560, g.measureText(rank).width + 60);
    g.fillStyle = "#2b1206"; g.fillRect(-10, -74, wide + 20, 106); g.fillStyle = "#ffe9b8"; g.fillRect(0, -64, wide, 86); text(rank, 30, -4, `400 54px ${slab}`, "#a8260c", wide - 60); g.restore();
    const paper = g.createLinearGradient(0, 946, 0, 1530); paper.addColorStop(0, "#fff3d6"); paper.addColorStop(1, "#ecd29a"); g.fillStyle = paper; g.fillRect(30, 946, 940, 584);
    text(name, 72, 1036, `400 78px ${slab}`, "#2b1206", 856);
    const field = (label: string, value: string, x: number, y: number, max: number) => { text(label, x, y, `400 32px ${type}`, "#6a3517"); text(value, x, y + 42, `700 40px ${type}`, "#2b1206", max); };
    field("Allegiance", roster.find((h) => h.id === me.hero)?.name ?? "", 72, 1100, 400); field("Quiz rank", quiz, 520, 1100, 410); field("Nexus event", me.nexus, 72, 1204, 856);
    text(`${films.filter(Boolean).length} of ${films.length} films`, 72, 1326, `700 36px ${type}`, "#2b1206");
    films.forEach((on, i) => { g.beginPath(); g.arc(90 + (i % 20) * 43.200, 1366 + Math.floor(i / 20) * 46, 15, 0, 7); g.fillStyle = on ? look.ground : "#2b120630"; g.fill(); if (on) { g.lineWidth = 5; g.strokeStyle = "#2b1206"; g.stroke(); } });
    text(`${site.name}, an unofficial fan project`, 72, 1496, `400 28px ${type}`, "#6a3517");
    g.restore();
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    if (!blob) return false;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tva-card-${code}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  } catch {
    return false;
  }
}
