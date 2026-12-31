/**
 * One continuous upper-chest, shoulder-girdle and cervical surface. The suited
 * chest and skin neck share their collar ring, eliminating the interpenetrating
 * ellipsoids that previously made the throat look like a separate column.
 *
 * Integration: this REPLACES the upper chest ellipsoid centered at
 * pose.thorax+[.105,0,0] as well as the old neck ellipsoid. Keep waist/pelvis.
 * The upper end is tucked into the posterior skull, never into the chin tip.
 */
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const unit = (a) => {
  const n = Math.max(1e-10, Math.hypot(...a));
  return a.map((v) => v / n);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const rotateX = (p, a) => [
  p[0],
  p[1] * Math.cos(a) - p[2] * Math.sin(a),
  p[1] * Math.sin(a) + p[2] * Math.cos(a),
];

// x relative to thorax, depth, half width. The shoulder line remains broad at
// the arm joints (+.265), then slopes toward the neck instead of ending in the
// pointed cap of an ellipsoid. Lower rows overlap the retained waist mesh.
const CHEST = [
  [-0.16, 0.005, 0.005],
  [-0.125, 0.058, 0.082],
  [-0.065, 0.09, 0.126],
  [0.005, 0.108, 0.151],
  [0.105, 0.117, 0.166],
  [0.205, 0.105, 0.174],
  [0.265, 0.081, 0.173],
  [0.295, 0.067, 0.144],
  [0.325, 0.056, 0.106],
];

// Longitudinal fraction, half width, throat depth, nape depth. The collar ring
// is shared with the suited chest. Remaining rings turn gradually with the jaw.
const CERVICAL = [
  [0, 0.069, 0.045, 0.051],
  [0.2, 0.047, 0.039, 0.045],
  [0.45, 0.044, 0.035, 0.043],
  [0.72, 0.043, 0.033, 0.04],
  [1, 0.042, 0.033, 0.036],
];

/** Draws 208 connected quads; returns the shared rings for mesh inspection. */
export function drawNeck(draw, pose, palette) {
  const roll = Number(pose.roll) || 0;
  const headRoll = Number(pose.headRoll) || 0;
  const root = add(pose.thorax, rotateX([0.347, 0.007, 0], roll));
  const attachment = add(pose.head, rotateX([-0.038, 0.022, 0], headRoll));
  const skin = palette.skin || [220, 177, 143];
  const suit = palette.suit || [28, 106, 122];
  const slices = 16;
  const ringAt = (center, width, front, back, angle) =>
    Array.from({ length: slices }, (_, j) => {
      const theta = (j * Math.PI * 2) / slices;
      const c = Math.cos(theta);
      return add(center, rotateX([0, c * (c < 0 ? front : back), Math.sin(theta) * width], angle));
    });
  const chestRings = CHEST.map(([x, depth, width]) => {
    const y = Math.max(0, x - 0.265) * 0.07;
    return ringAt(add(pose.thorax, rotateX([x, y, 0], roll)), width, depth, depth, roll);
  });
  const neckRings = CERVICAL.map(([t, width, front, back]) => {
    const center = mix(root, attachment, t);
    const ease = t * t * (3 - 2 * t);
    return ringAt(center, width, front, back, roll * (1 - ease) + headRoll * ease);
  });
  const rings = [...chestRings, ...neckRings];
  const collarIndex = chestRings.length;
  for (let row = 0; row < rings.length - 1; row++)
    for (let j = 0; j < slices; j++) {
      const next = (j + 1) % slices;
      const points = [rings[row][j], rings[row + 1][j], rings[row + 1][next], rings[row][next]];
      const normal = unit(cross(sub(points[3], points[0]), sub(points[1], points[0])));
      draw.face(points, row < collarIndex ? suit : skin, normal);
    }
  return { root, attachment, rings, neckRings, collarIndex };
}
