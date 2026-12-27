"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Suit, paints } from "@/components/Suit";
import { useReducedMotion } from "@/lib/motion";
import type { SuitView } from "./suitScene";

/** The 3D armour. The flat drawing stands in until it loads, and stays if WebGL is missing. */
export function SuitCanvas({ mode, finish = "mark-3", view, className, label }: { mode: "hero" | "bay" | "bust"; finish?: string; view?: RefObject<SuitView | null>; className?: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const own = useRef<SuitView | null>(null);
  const wanted = useRef(finish);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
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
        const { createSuit } = await import("./suitScene");
        if (gone) return;
        canvas = document.createElement("canvas");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        host.append(canvas);
        own.current = createSuit(canvas, { still, mode, finish: wanted.current });
        if (view) view.current = own.current;
        setState("ready");
      } catch {
        canvas?.remove();
        if (!gone) setState("failed");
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
  }, [mode, still, view]);

  useEffect(() => {
    if (wanted.current === finish) return;
    wanted.current = finish;
    own.current?.finish(finish, true);
  }, [finish]);

  return (
    <div ref={box} className={className} role="img" aria-label={label} data-state={state}>
      {state === "failed" && <Suit uid={`flat-${mode}`} paint={paints[finish]} viewBox={mode === "bust" ? "40 34 320 340" : undefined} />}
    </div>
  );
}
