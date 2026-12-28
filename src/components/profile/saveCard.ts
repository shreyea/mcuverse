import { site } from "@/lib/site";
import type { Profile } from "@/lib/profile";
import type { HeroLook } from "./heroLook";
import { barsFor } from "./ProfileDesk";

type Card = { me: Profile; name: string; code: string; rank: string; look: HeroLook; seen: number; total: number };

const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });

/** Redraws the front of the card at print size and downloads it. Nothing is uploaded. */
export async function saveCard({ me, name, code, rank, look, seen, total }: Card): Promise<boolean> {
  try {
    await document.fonts.ready;
    const root = getComputedStyle(document.documentElement);
    const face = (v: string, f: string) => `${root.getPropertyValue(v).trim() || f}, ${f}`;
    const slab = face("--f-slab", "serif"), type = face("--f-typewriter", "monospace");
    const c = document.createElement("canvas");
    c.width = 1000;
    c.height = 1560;
    const g = c.getContext("2d")!;
    const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
    const text = (t: string, x: number, y: number, font: string, fill: string, max?: number) => { g.font = font; g.fillStyle = fill; g.fillText(t, x, y, max); };
    box(0, 0, 1000, 1560, 60, "#e9d6a8");
    g.save(); g.beginPath(); g.roundRect(0, 0, 1000, 1560, 60); g.clip();
    g.fillStyle = "#c8511b"; g.fillRect(0, 0, 1000, 300);
    g.fillStyle = "#3a1a0b"; g.fillRect(0, 300, 1000, 14);
    g.restore();
    box(400, 40, 200, 34, 17, "#fff8e8");
    text("TVA", 64, 246, `400 170px ${slab}`, "#fbe9c8");
    text("Time Variance Authority", 470, 190, `700 32px ${type}`, "#fbe9c8", 480);
    text("Variant identification", 470, 236, `700 32px ${type}`, "#fbe9c8", 480);
    box(64, 368, 400, 500, 12, "#fff8e8");
    box(84, 388, 360, 450, 4, look.ground);
    if (me.photo) g.drawImage(await load(me.photo), 84, 388, 360, 450);
    else {
      const svg = document.querySelector(`[data-card-photo] svg`) ?? document.querySelector("main svg");
      if (svg) {
        const copy = svg.cloneNode(true) as SVGElement;
        copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        copy.setAttribute("width", "260"); copy.setAttribute("height", "260"); copy.setAttribute("color", look.ink);
        const src = new XMLSerializer().serializeToString(copy).replaceAll("var(--glyph-accent)", look.accent).replaceAll("var(--glyph-ground)", look.ground);
        g.drawImage(await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`), 134, 483, 260, 260);
      }
    }
    const field = (label: string, value: string, y: number) => { text(label, 510, y, `400 28px ${type}`, "#6a3517"); text(value, 510, y + 42, `700 38px ${type}`, "#2b1206", 430); g.fillStyle = "#2b1206"; g.fillRect(510, y + 58, 430, 3); };
    field("Variant", code, 420); field("Standing", rank, 540); field("Films on record", `${seen} of ${total}`, 660);
    text(name, 64, 970, `400 72px ${slab}`, "#2b1206", 872);
    box(64, 1020, 872, 170, 10, "#f7e9c6");
    text("Nexus event", 92, 1072, `400 28px ${type}`, "#6a3517"); text(me.nexus, 92, 1136, `700 38px ${type}`, "#2b1206", 816);
    let x = 64;
    barsFor(code).forEach((w, i) => { if (i % 2 === 0) { g.fillStyle = "#2b1206"; g.fillRect(x, 1270, w * 5, 190); } x += w * 5; });
    const aura = document.querySelector<HTMLCanvasElement>("canvas[class*=aura]");
    if (aura) { g.save(); g.beginPath(); g.roundRect(716, 1250, 220, 220, 20); g.clip(); g.drawImage(aura, 716, 1250, 220, 220); g.restore(); }
    text(`${site.name}, an unofficial fan project`, 64, 1522, `400 24px ${type}`, "#6a3517");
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
