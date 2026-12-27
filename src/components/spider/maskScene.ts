import * as THREE from "three";
import { createStage, studio, turntable, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { buildMask, looks } from "./spiderModel";

/** The mask on a turntable. Mode "card" is the smaller, non-draggable version on the home page. */
export async function createMask(canvas: HTMLCanvasElement, { still, mode, pick }: SceneOptions): Promise<SceneView> {
  const model = await buildMask(looks[pick] ?? looks.stark);
  let swap = 1, next = "";
  const stage = createStage(canvas, still, (dt, t) => {
    if (swap < 1) {
      swap = Math.min(1, swap + dt * (still ? 99 : 2.2));
      if (next && swap >= 0.5) { model.wear(looks[next] ?? looks.stark); next = ""; }
    }
    model.group.rotation.y = turn(dt, t) + (swap < 1 ? swap * swap * (3 - 2 * swap) * Math.PI * 2 : 0);
  }, (aspect) => { stage.camera.position.set(0, -0.55, Math.max(10.6, 8.6 / aspect)); stage.camera.lookAt(0, -0.95, 0); });
  const turn = turntable(canvas, still, stage.draw, (t) => -0.25 + Math.sin(t * 0.5) * 0.45, mode !== "card");
  const { scene, renderer } = stage;
  renderer.toneMappingExposure = 1.15;
  scene.environment = studio(renderer, [[-7, 6, 8, 5, 8, 8, 0xffffff], [9, 2, 3, 2, 12, 12, 0xbfd4ff], [-9, 0, -6, 2, 12, 14, 0xff9ab0], [0, -10, 6, 12, 4, 1.4, 0x8fb0ff]], 0x26262c);
  scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-3, 5, 7);
  scene.add(key, model.group);
  return {
    set(id) { next = id; swap = 0; stage.draw(); if (still) { model.wear(looks[id] ?? looks.stark); next = ""; swap = 1; } },
    dispose: stage.dispose,
  };
}
