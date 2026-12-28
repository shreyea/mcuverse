"use client";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "@/lib/motion";
import type { SceneFactory, SceneView } from "@/lib/three/stage";

/** Every 3D scene on the site, loaded only as it comes near the screen. Add new ones here. */
const scenes: Record<string, () => Promise<SceneFactory>> = {
  snap: () => import("./ironman/snapScene").then((m) => m.createSnap),
  core: () => import("./jarvis/coreScene").then((m) => m.createCore),
  swing: () => import("./spider/swingScene").then((m) => m.createSwing),
  mask: () => import("./spider/maskScene").then((m) => m.createMask),
  tape: () => import("./mixtape/tapeScene").then((m) => m.createTape),
  map: () => import("./starmap/mapScene").then((m) => m.createMap),
  call: () => import("./thor/callScene").then((m) => m.createCall),
  stones: () => import("./thor/stonesScene").then((m) => m.createStones),
  wall: () => import("./hulk/wallScene").then((m) => m.createWall),
  forge: () => import("./thor/forgeScene").then((m) => m.createForge),
  bridge: () => import("./thor/bridgeScene").then((m) => m.createBridge),
  dark: () => import("./quiz/darkScene").then((m) => m.createDark),
  door: () => import("./vault/doorScene").then((m) => m.createDoor),
  lots: () => import("./vault/lotScene").then((m) => m.createLots),
  shield: () => import("./cap/shieldScene").then((m) => m.createShield),
};

type Props = { scene: keyof typeof scenes; mode?: string; pick?: string; view?: RefObject<SceneView | null>; className?: string; label?: string; fallback?: ReactNode };

/** `fallback` shows while the scene loads, and stays if the browser has no WebGL. */
export function SceneCanvas({ scene, mode = "", pick = "", view, className, label, fallback }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const own = useRef<SceneView | null>(null);
  const wanted = useRef(pick);
  const [ready, setReady] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    let gone = false;
    let canvas: HTMLCanvasElement | null = null;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const create = await scenes[scene]();
        if (gone) return;
        canvas = document.createElement("canvas");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y";
        host.append(canvas);
        const asked = wanted.current;
        const made = await create(canvas, { still, mode, pick: asked });
        if (gone) { made.dispose(); return; }
        own.current = made;
        if (wanted.current !== asked) made.set?.(wanted.current);
        if (view) view.current = own.current;
        setReady(true);
      } catch {
        canvas?.remove();
      }
    }, { rootMargin: "500px" });
    near.observe(host);
    return () => {
      gone = true;
      near.disconnect();
      own.current?.dispose();
      own.current = null;
      if (view) view.current = null;
      canvas?.remove();
    };
  }, [scene, mode, still, view]);

  useEffect(() => {
    if (wanted.current === pick) return;
    wanted.current = pick;
    own.current?.set?.(pick);
  }, [pick]);

  return <div ref={box} className={className} data-state={ready ? "ready" : "waiting"} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>{!ready && fallback}</div>;
}
