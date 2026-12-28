"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import type { Stop } from "@/lib/travel";
import { paint } from "./jumps";
import { isMuted } from "./mute";
import { createVoice } from "./voice";
import s from "./float.module.css";

const CALL = "jarvis:go";
/** Ask J.A.R.V.I.S. to send the visitor somewhere. Works from any component. */
export const teleport = (stop: Stop) => window.dispatchEvent(new CustomEvent<Stop>(CALL, { detail: stop }));

const IN = 1050, OUT = 720;
/** Sits above every page: covers the screen with the trip, changes page behind it, then opens onto the new one. */
export function Teleport() {
  const router = useRouter(), path = usePathname(), still = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null), now = useRef(path), busy = useRef(false), [trip, setTrip] = useState<Stop>();
  useEffect(() => { now.current = path; }, [path]);
  useEffect(() => {
    let frame = 0; const voice = createVoice(() => {}, () => {});
    const go = (e: globalThis.Event) => {
      const stop = (e as CustomEvent<Stop>).detail;
      if (busy.current) return;
      if (stop.href === now.current) { window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); return; }
      if (!isMuted()) voice.say({ line: `Right away. ${stop.href === "/jarvis" ? "My full display" : stop.name}.` });
      if (still) { router.push(stop.href); return; }
      busy.current = true; router.prefetch(stop.href); setTrip(stop); document.documentElement.dataset.jump = "";
      const c = canvas.current!, ctx = c.getContext("2d")!, w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, 1.25, 1600 / w);
      c.width = w * k; c.height = h * k; c.style.display = "block";
      const begun = performance.now(); let sent = false, opened = 0, n = 0, there = 0;
      const tick = () => {
        const t = performance.now(), age = t - begun, into = Math.min(1, age / IN);
        if (into === 1 && !sent) { sent = true; router.push(stop.href); }
        // Open once the new page is there. If it never comes, open anyway rather than trap anyone.
        // The short wait gives it time to paint, so nobody sees a blank page through the hole.
        if (sent && !there && now.current === stop.href) there = t;
        if (sent && !opened && ((there && t - there > 420) || age > 9000)) opened = t;
        const out = opened ? Math.min(1, (t - opened) / OUT) : 0;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        // Covered and waiting: draw every fourth frame, so the browser can get on with building the new page.
        if (!sent || opened || n++ % 4 === 0) paint(ctx, w, h, stop, into, out, age / 1000);
        if (out < 1) { frame = requestAnimationFrame(tick); return; }
        c.style.display = "none"; busy.current = false; setTrip(undefined); delete document.documentElement.dataset.jump;
      };
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener(CALL, go);
    return () => { window.removeEventListener(CALL, go); cancelAnimationFrame(frame); voice.dispose(); busy.current = false; delete document.documentElement.dataset.jump; };
  }, [router, still]);
  return <><canvas ref={canvas} className={s.jump} aria-hidden="true" /><p className={s.bound} role="status">{trip && <><span>Destination</span>{trip.name}</>}</p></>;
}
