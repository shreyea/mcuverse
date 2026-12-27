/** Signed distance: negative inside the shape, positive outside. */
export type Sdf = (x: number, y: number, z: number) => number;
export type V3 = readonly [number, number, number];

export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** A limb: a capsule whose radius changes from one end to the other. */
export const limb = (a: V3, b: V3, ra: number, rb = ra): Sdf => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l = bx * bx + by * by + bz * bz || 1e-6;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l));
    return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - ra - (rb - ra) * t;
  };
};
export const ellipsoid = (c: V3, r: V3): Sdf => (x, y, z) => {
  const px = x - c[0], py = y - c[1], pz = z - c[2];
  const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]), k1 = Math.hypot(px / r[0] ** 2, py / r[1] ** 2, pz / r[2] ** 2);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
export const blend = (k: number, ...parts: Sdf[]): Sdf => (x, y, z) => parts.reduce((d, f, i) => (i ? smin(d, f(x, y, z), k) : f(x, y, z)), 0);

/** Distance to a flat polygon, for shapes that get pressed onto a surface. */
export const polygon = (pts: readonly (readonly [number, number])[]) => (x: number, y: number) => {
  let d = Infinity, inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j];
    const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside ? -d : d;
};

/** `tag` is an extra number stored per point, used to split a surface into two colours. */
export type Shape = { sdf: Sdf; min: V3; max: V3; cell: number; tag?: Sdf };
export type Mesh = { position: number[]; normal: number[]; tag: number[]; index: number[] };

/** Turns a distance function into a smooth mesh (surface nets), skipping empty space. */
export function sculpt({ sdf, min, max, cell, tag }: Shape): Mesh {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell) + 1);
  const [nx, ny, nz] = n;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const val = new Float32Array(nx * ny * nz);
  const B = 6, reach = B * cell * 0.87 * 1.7;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const mid = sdf(min[0] + (i0 + B / 2) * cell, min[1] + (j0 + B / 2) * cell, min[2] + (k0 + B / 2) * cell);
    const skip = Math.abs(mid) > reach;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++) val[at(i, j, k)] = skip ? mid : sdf(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
  }
  const ids = new Int32Array(val.length).fill(-1);
  const pos: number[] = [], normal: number[] = [], tags: number[] = [], index: number[] = [];
  const e = cell * 0.5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let q = 0; q < 12; q++) {
      const ax = q >> 2, u = q & 1, v = (q >> 1) & 1;
      const a = ax === 0 ? [0, u, v] : ax === 1 ? [u, 0, v] : [u, v, 0];
      const b = [...a];
      b[ax] = 1;
      const va = val[at(i + a[0], j + a[1], k + a[2])], vb = val[at(i + b[0], j + b[1], k + b[2])];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb);
      sx += a[0] + (ax === 0 ? t : 0); sy += a[1] + (ax === 1 ? t : 0); sz += a[2] + (ax === 2 ? t : 0);
      c++;
    }
    if (!c) continue;
    const x = min[0] + (i + sx / c) * cell, y = min[1] + (j + sy / c) * cell, z = min[2] + (k + sz / c) * cell;
    ids[at(i, j, k)] = pos.length / 3;
    pos.push(x, y, z);
    const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
    normal.push(gx / gl, gy / gl, gz / gl);
    if (tag) tags.push(tag(x, y, z));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const here = val[at(i, j, k)] < 0;
    for (let ax = 0; ax < 3; ax++) {
      const next = val[at(i + (ax === 0 ? 1 : 0), j + (ax === 1 ? 1 : 0), k + (ax === 2 ? 1 : 0))] < 0;
      if (here === next) continue;
      const cellAt = (u: number, v: number) => ids[ax === 0 ? at(i, j - u, k - v) : ax === 1 ? at(i - v, j, k - u) : at(i - u, j - v, k)];
      const a = cellAt(1, 1), b = cellAt(0, 1), c = cellAt(0, 0), d = cellAt(1, 0);
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (here) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
    }
  }
  return { position: pos, normal, tag: tags, index };
}
