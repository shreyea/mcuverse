import { blend, ellipsoid, limb, polygon, smax, type Sdf, type Shape } from "./sculpt";

/**
 * Every sculpted model on the site, as named parts. Nothing here runs in the browser:
 * after changing a shape, run `npm run models` to write the meshes to public/models.
 */
type Model = Record<string, Shape>;

/** Head and shoulders, roughly six units wide, face toward +z. Eyes are the right-hand one; the page mirrors it. */
function mask(): Model {
  const head = blend(0.42, ellipsoid([0, 0.12, -0.08], [0.79, 0.98, 0.92]), ellipsoid([0, -0.5, 0.2], [0.5, 0.52, 0.56]), limb([0, -0.02, 0.76], [0, -0.2, 0.8], 0.1, 0.13));
  const side = (s: 1 | -1) => blend(0.4, limb([0, -1.3, -0.35], [s * 1.3, -1.92, -0.3], 0.3, 0.3), ellipsoid([s * 1.5, -2.28, -0.28], [0.46, 0.62, 0.5]), ellipsoid([s * 0.6, -2.62, 0.16], [0.76, 0.6, 0.38]));
  const body = blend(0.4, limb([0, -0.75, -0.18], [0, -1.7, -0.3], 0.44, 0.54), side(1), side(-1), ellipsoid([0, -2.7, -0.2], [1.2, 1.0, 0.6]));
  const all: Sdf = (x, y, z) => smax(blend(0.22, head, body)(x, y, z), -3.05 - y, 0.1);
  // Red over the head, collar and middle of the chest; the second colour takes the sides.
  const tag: Sdf = (x, y) => { const a = Math.abs(x); return y > -1.45 ? 1 : Math.max(0.78 + (y + 2.6) * 0.32 - a, y + 2.12 + (a - 1) * 0.42); };
  const eye = polygon([[0.1, -0.02], [0.2, 0.13], [0.36, 0.28], [0.54, 0.38], [0.645, 0.38], [0.66, 0.24], [0.6, 0.06], [0.47, -0.08], [0.3, -0.12], [0.16, -0.1]]);
  const press = (shape: (x: number, y: number) => number, lift: number, cell: number): Shape => ({ sdf: (x, y, z) => smax(Math.abs(head(x, y, z)) - lift, shape(x, y), 0.018), min: [-0.04, -0.4, 0.05], max: [0.88, 0.62, 1.2], cell });
  const round = (x: number, y: number) => Math.hypot(x - 0.37, y - 0.11);
  return {
    cloth: { sdf: all, min: [-2.6, -3.2, -1.4], max: [2.6, 1.3, 1.2], cell: 0.055, tag },
    frame: press((x, y) => eye(x, y) - 0.062, 0.034, 0.018),
    lens: press((x, y) => eye(x, y) - 0.004, 0.052, 0.018),
    rim: press((x, y) => Math.abs(round(x, y) - 0.27) - 0.05, 0.12, 0.024),
    glass: press((x, y) => round(x, y) - 0.25, 0.07, 0.024),
  };
}

/** The whole figure mid-swing, seen from behind: about 2.2 units tall, facing -z, right arm on the web. */
function swinger(): Model {
  const parts: Sdf[] = [
    ellipsoid([0, 1.3, 0], [0.205, 0.2, 0.135]), limb([-0.15, 1.36, 0], [0.15, 1.36, 0], 0.09), limb([0.11, 1.26, 0.03], [0.06, 1.0, 0], 0.11, 0.09), limb([-0.11, 1.26, 0.03], [-0.06, 1.0, 0], 0.11, 0.09),
    ellipsoid([0, 0.9, 0.02], [0.155, 0.12, 0.125]), limb([0, 1.42, 0], [0, 1.58, -0.02], 0.062, 0.05),
    // right arm up, holding the line
    limb([0.2, 1.42, 0], [0.27, 1.72, -0.06], 0.08, 0.052), limb([0.27, 1.72, -0.06], [0.17, 2.0, -0.12], 0.054, 0.034), ellipsoid([0.16, 2.05, -0.12], [0.04, 0.06, 0.045]),
    // left arm thrown out behind
    limb([-0.2, 1.41, 0], [-0.46, 1.3, 0.12], 0.08, 0.052), limb([-0.46, 1.3, 0.12], [-0.68, 1.46, 0.24], 0.054, 0.034), limb([-0.7, 1.48, 0.25], [-0.77, 1.54, 0.29], 0.036, 0.022),
    // right knee driven forward, left leg trailing
    limb([0.09, 0.88, 0], [0.2, 0.68, -0.38], 0.105, 0.066), limb([0.2, 0.68, -0.38], [0.18, 0.36, -0.1], 0.072, 0.04), limb([0.18, 0.33, -0.08], [0.18, 0.25, -0.24], 0.043, 0.032),
    limb([-0.09, 0.88, 0], [-0.19, 0.46, 0.06], 0.105, 0.064), limb([-0.19, 0.46, 0.06], [-0.25, 0.13, 0.38], 0.072, 0.038), limb([-0.25, 0.11, 0.4], [-0.27, -0.05, 0.42], 0.042, 0.028),
  ];
  const head = ellipsoid([0, 1.7, -0.03], [0.1, 0.135, 0.12]);
  const body: Sdf = (x, y, z) => blend(0.05, head, blend(0.075, ...parts))(x, y, z);
  // Red: head, shoulders, a tapering back panel, gloves and boots. Blue: the rest.
  const tag: Sdf = (x, y, z) => {
    if (y > 1.5 && x < 0.13) return 1;
    if (x < -0.52 || y > 1.84) return 1;
    if ((x > 0.05 && y < 0.56) || (x <= 0.05 && y < 0.36)) return 1;
    if (Math.abs(x) > 0.24 && y > 1.2) return -0.05;
    if (y < 0.84 || z < -0.2) return -0.05;
    return Math.max(0.075 + (y - 0.95) * 0.3 - Math.abs(x), y - 1.4 + Math.abs(x) * 0.1, 0.03 - Math.abs(y - 0.95));
  };
  return { body: { sdf: body, min: [-0.86, -0.12, -0.52], max: [0.44, 2.16, 0.52], cell: 0.02, tag } };
}

export const models: Record<string, () => Model> = { mask, swinger };
