import * as THREE from "three";

type Part = { name: string; points: number; corners: number; min: number[]; size: number[]; tagged: boolean };

/** Reads a mesh file written by scripts/bake-models.mjs: a JSON header, then packed numbers for each part. */
export async function loadModel(name: string): Promise<Record<string, THREE.BufferGeometry>> {
  const res = await fetch(`/models/${name}.bin`);
  if (!res.ok) throw new Error(`Model ${name} is missing. Run npm run models.`);
  const data = await res.arrayBuffer();
  const headed = new DataView(data).getUint32(0, true);
  const parts: Part[] = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, headed)));
  let at = 4 + headed;
  const take = (bytes: number) => { const start = at; at += Math.ceil(bytes / 4) * 4; return start; };
  return Object.fromEntries(parts.map((p) => {
    const g = new THREE.BufferGeometry();
    const packed = new Uint16Array(data, take(p.points * 6), p.points * 3), pos = new Float32Array(p.points * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = p.min[i % 3] + (packed[i] / 65535) * p.size[i % 3];
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(data, take(p.points * 4), p.points * 4), 4, true));
    if (p.tagged) g.setAttribute("tag", new THREE.BufferAttribute(new Int16Array(data, take(p.points * 2), p.points), 1, true));
    g.setIndex(new THREE.BufferAttribute(p.points > 65535 ? new Uint32Array(data, take(p.corners * 4), p.corners) : new Uint16Array(data, take(p.corners * 2), p.corners), 1));
    return [p.name, g];
  }));
}
