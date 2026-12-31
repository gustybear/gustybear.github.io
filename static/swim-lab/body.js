/**
 * Original articulated athlete surface. A continuous thorax/abdomen/neck loft
 * follows the existing skeleton; muscle relief is part of that surface rather
 * than a stack of separate spheres. Lengths, timing and hydrodynamic estimates
 * remain owned by pose.js / model.js. This is not a body scan.
 */
const TAU = Math.PI * 2;
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (a) => Math.hypot(...a);
const unit = (a) => mul(a, 1 / Math.max(1e-10, length(a)));
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const rotateX = (p, r) => [
  p[0],
  p[1] * Math.cos(r) - p[2] * Math.sin(r),
  p[1] * Math.sin(r) + p[2] * Math.cos(r),
];
const gaussian = (x, center, width) => Math.exp(-(((x - center) / width) ** 2));

// x, ventral depth, dorsal depth, half width, center elevation. Coordinates
// are body-local metres. Broad scapulae and lats taper to a compact waist.
const TORSO = [
  [-0.445, 0.016, 0.02, 0.028, -0.01],
  [-0.405, 0.079, 0.086, 0.105, -0.007],
  [-0.345, 0.105, 0.111, 0.135, -0.005],
  [-0.255, 0.09, 0.098, 0.122, -0.003],
  [-0.155, 0.082, 0.094, 0.115, 0.0],
  [-0.055, 0.088, 0.102, 0.13, 0.002],
  [0.055, 0.104, 0.108, 0.156, 0.003],
  [0.15, 0.111, 0.105, 0.177, 0.003],
  [0.23, 0.09, 0.092, 0.181, 0.004],
  [0.285, 0.07, 0.079, 0.174, 0.005],
  [0.325, 0.057, 0.063, 0.128, 0.006],
  [0.365, 0.045, 0.051, 0.072, 0.007],
  [0.39, 0.037, 0.044, 0.047, 0.008],
];

// Non-uniform cubic interpolation preserves broad, rounded silhouettes without
// visible changes in slope at anatomical stations. Catmull tangent is bounded
// to prevent tiny cap rings overshooting into negative widths.
function profileAt(profile, x) {
  let i = 0;
  while (i < profile.length - 2 && x > profile[i + 1][0]) i++;
  const a = profile[i],
    b = profile[i + 1];
  const span = b[0] - a[0],
    t = clamp((x - a[0]) / span);
  const before = profile[Math.max(0, i - 1)],
    after = profile[Math.min(profile.length - 1, i + 2)];
  return a.slice(1).map((v, k) => {
    const j = k + 1;
    const ma = (b[j] - before[j]) / (b[0] - before[0]);
    const mb = (after[j] - a[j]) / (after[0] - a[0]);
    const value =
      (2 * t ** 3 - 3 * t * t + 1) * v +
      (t ** 3 - 2 * t * t + t) * span * ma +
      (-2 * t ** 3 + 3 * t * t) * b[j] +
      (t ** 3 - t * t) * span * mb;
    return clamp(
      value,
      Math.min(v, b[j]) - Math.abs(v - b[j]) * 0.15,
      Math.max(v, b[j]) + Math.abs(v - b[j]) * 0.15,
    );
  });
}

function emitLoft(draw, rings, colorAt) {
  const slices = rings[0].length;
  for (let row = 0; row < rings.length - 1; row++) {
    for (let j = 0; j < slices; j++) {
      const next = (j + 1) % slices;
      const points = [rings[row][j], rings[row + 1][j], rings[row + 1][next], rings[row][next]];
      const normal = unit(cross(sub(points[3], points[0]), sub(points[1], points[0])));
      draw.face(points, colorAt(row, j), normal);
    }
  }
}

function drawTorso(draw, pose, colors) {
  const origin = sub(pose.thorax, [0.035, 0, 0]);
  const slices = 28,
    rows = 31;
  const xs = Array.from({ length: rows }, (_, i) => -0.445 + (0.835 * i) / (rows - 1));
  // Exact waistband makes the material boundary crisp and anatomically placed.
  xs.push(-0.245, -0.235);
  xs.sort((a, b) => a - b);
  const reach = Object.fromEntries(
    ["left", "right"].map((side) => [
      side,
      smooth((pose.arms[side].wrist[0] - pose.arms[side].shoulder[0] - 0.15) / 0.42),
    ]),
  );
  const rings = xs.map((x) => {
    const [front, back, width, y] = profileAt(TORSO, x);
    const roll = pose.hipRoll + (pose.roll - pose.hipRoll) * smooth((x + 0.23) / 0.5);
    return Array.from({ length: slices }, (_, j) => {
      const theta = (TAU * j) / slices,
        c = Math.cos(theta),
        s = Math.sin(theta);
      const z = width * s;
      const ventral = Math.max(0, -c) ** 3,
        dorsal = Math.max(0, c) ** 3;
      // Pectoral volume, paired rectus abdominis and restrained oblique relief.
      const pectoral = 0.01 * gaussian(x, 0.135, 0.085) * gaussian(Math.abs(z), 0.073, 0.053);
      const abdominals =
        0.0035 *
        [0.025, -0.045, -0.112, -0.177].reduce((v, center) => v + gaussian(x, center, 0.026), 0) *
        gaussian(Math.abs(z), 0.033, 0.026);
      const sternum = -0.0025 * gaussian(z, 0, 0.013) * gaussian(x, 0.11, 0.17);
      const oblique = 0.003 * gaussian(Math.abs(z), 0.09, 0.025) * gaussian(x, -0.1, 0.13);
      // The reaching side subtly protracts its scapular contour; the skeleton
      // and hand path remain unchanged. This keeps the back from looking rigid.
      const extension = z < 0 ? reach.left : reach.right;
      const scapula =
        (0.0065 - 0.0015 * extension) *
        gaussian(x, 0.18 + 0.015 * extension, 0.085) *
        gaussian(Math.abs(z), 0.075 + 0.008 * extension, 0.046);
      const spinalGroove = -0.003 * gaussian(z, 0, 0.015) * gaussian(x, 0.045, 0.24);
      const erectors = 0.0025 * gaussian(Math.abs(z), 0.029, 0.02) * gaussian(x, -0.07, 0.23);
      const clavicle =
        0.0035 *
        gaussian(x, 0.266 + 0.025 * (Math.abs(z) / 0.15), 0.013) *
        gaussian(Math.abs(z), 0.075, 0.065);
      const depth =
        c < 0
          ? front + ventral * (pectoral + abdominals + sternum + oblique + clavicle)
          : back + dorsal * (scapula + spinalGroove + erectors);
      return add(origin, rotateX([x, y + c * depth, z], roll));
    });
  });
  const torsoRingCount = rings.length;
  const root = add(origin, rotateX([0.39, 0.008, 0], pose.roll));
  const attachment = add(pose.head, rotateX([-0.038, 0.022, 0], pose.headRoll));
  // Neck is a continuation of the same surface. Rotation blends into the nape
  // while its far ring stays behind the jaw instead of becoming a long column.
  for (let i = 1; i <= 7; i++) {
    const t = i / 7,
      blend = smooth(t),
      center = mix(root, attachment, t);
    const angle = pose.roll * (1 - blend) + pose.headRoll * blend;
    const w = 0.047 * (1 - t) + 0.041 * t - 0.003 * Math.sin(Math.PI * t);
    const front = 0.037 * (1 - t) + 0.032 * t,
      back = 0.044 * (1 - t) + 0.036 * t;
    rings.push(
      Array.from({ length: slices }, (_, j) => {
        const theta = (TAU * j) / slices,
          c = Math.cos(theta);
        return add(center, rotateX([0, c * (c < 0 ? front : back), Math.sin(theta) * w], angle));
      }),
    );
  }
  emitLoft(draw, rings, (row, j) => {
    const x = xs[Math.min(row, xs.length - 1)];
    if (x < -0.245) return colors.shorts;
    if (x < -0.235) return colors.band;
    return colors.skin;
  });
  return { rings, torsoRingCount, root, attachment, xs };
}

// All section radii are smooth longitudinal envelopes. At elbows and knees the
// same shared ring joins both segments, so there is no floating joint sphere.
const ARM_UPPER = [
  [0, 0.053, 0.053],
  [0.1, 0.064, 0.063],
  [0.25, 0.064, 0.055],
  [0.47, 0.055, 0.046],
  [0.68, 0.046, 0.039],
  [0.86, 0.035, 0.031],
  [1, 0.029, 0.03],
];
const ARM_LOWER = [
  [0, 0.029, 0.03],
  [0.16, 0.04, 0.036],
  [0.32, 0.042, 0.035],
  [0.56, 0.034, 0.029],
  [0.78, 0.024, 0.023],
  [1, 0.017, 0.024],
];
const LEG_UPPER = [
  [0, 0.08, 0.073],
  [0.16, 0.088, 0.076],
  [0.34, 0.086, 0.072],
  [0.55, 0.075, 0.062],
  [0.76, 0.061, 0.05],
  [0.91, 0.047, 0.042],
  [1, 0.04, 0.04],
];
const LEG_LOWER = [
  [0, 0.04, 0.04],
  [0.18, 0.047, 0.042],
  [0.34, 0.05, 0.044],
  [0.52, 0.043, 0.037],
  [0.72, 0.031, 0.028],
  [0.9, 0.023, 0.024],
  [1, 0.021, 0.025],
];

function drawLimb(draw, a, b, c, normalHint, colors, isLeg, rootAnchor) {
  const slices = isLeg ? 22 : 20;
  const upperAxis = unit(sub(b, a)),
    lowerAxis = unit(sub(c, b));
  let bendNormal = unit(cross(upperAxis, lowerAxis));
  if (length(cross(upperAxis, lowerAxis)) < 1e-6) bendNormal = unit(cross(upperAxis, normalHint));
  const orientation = dot(unit(cross(bendNormal, upperAxis)), normalHint) < 0 ? -1 : 1;
  const station = [];
  for (let i = 0; i <= 11; i++) station.push({ segment: 0, t: i / 11 });
  for (let i = 1; i <= 11; i++) station.push({ segment: 1, t: i / 11 });
  if (isLeg) station.push({ segment: 0, t: 0.76 }, { segment: 0, t: 0.78 });
  station.sort((a, b) => a.segment + a.t - (b.segment + b.t));
  const rings = station.map(({ segment, t }) => {
    const center = mix(segment ? b : a, segment ? c : b, t);
    const axis = unit(mix(upperAxis, lowerAxis, smooth((segment + t - 0.8) / 0.4)));
    // Parallel-transport through the bend. The fixed bend plane avoids twist
    // popping when an arm crosses a vertical direction during recovery.
    const n = mul(unit(cross(bendNormal, axis)), orientation);
    const across = unit(cross(axis, n));
    const profile = segment ? (isLeg ? LEG_LOWER : ARM_LOWER) : isLeg ? LEG_UPPER : ARM_UPPER;
    const [depth, width] = profileAt(profile, t);
    return Array.from({ length: slices }, (_, j) => {
      const theta = (TAU * j) / slices,
        cc = Math.cos(theta),
        ss = Math.sin(theta);
      // Low relief separates biceps/triceps, forearm extensor planes, quadriceps
      // and calf without disconnected volumes or exaggerated bodybuilding cuts.
      let relief;
      if (isLeg)
        relief = segment
          ? 1 + 0.07 * Math.cos(2 * theta) * gaussian(t, 0.35, 0.25)
          : 1 + 0.035 * Math.cos(3 * theta) * gaussian(t, 0.5, 0.32);
      else
        relief = segment
          ? 1 + 0.045 * Math.cos(2 * theta) * gaussian(t, 0.36, 0.3)
          : 1 + 0.055 * Math.cos(2 * theta) * gaussian(t, 0.43, 0.3);
      return add(center, add(mul(n, cc * depth * relief), mul(across, ss * width * relief)));
    });
  });
  // A short rounded root enters the torso before reaching the shoulder/hip
  // ring. The tiny open end stays well inside the chest or pelvis; no exposed
  // rim is left around the deltoid or above the jammer leg. Its Bezier tangent
  // meets the upper segment along the same axis, preserving a soft transition.
  const rootNormal = mul(unit(cross(bendNormal, upperAxis)), orientation);
  const rootAcross = unit(cross(upperAxis, rootNormal));
  const control = add(a, mul(upperAxis, -0.025));
  const firstRadii = (isLeg ? LEG_UPPER : ARM_UPPER)[0].slice(1);
  const roots = [0, 0.55].map((t, index) => {
    const center = add(
      add(mul(rootAnchor, (1 - t) ** 2), mul(control, 2 * (1 - t) * t)),
      mul(a, t * t),
    );
    const factor = index === 0 ? (isLeg ? 0.12 : 0.15) : 0.72;
    return Array.from({ length: slices }, (_, j) => {
      const theta = (TAU * j) / slices;
      return add(
        center,
        add(
          mul(rootNormal, Math.cos(theta) * firstRadii[0] * factor),
          mul(rootAcross, Math.sin(theta) * firstRadii[1] * factor),
        ),
      );
    });
  });
  rings.unshift(...roots);
  station.unshift({ segment: -1, t: 0 }, { segment: -1, t: 0.55 });
  emitLoft(draw, rings, (row, j) => {
    const { segment, t } = station[row];
    if (isLeg && (segment < 0 || (segment === 0 && t < 0.76))) {
      const side = Math.abs(Math.sin((TAU * (j + 0.5)) / slices));
      return side > 0.98 ? colors.panel : colors.shorts;
    }
    if (isLeg && segment === 0 && t < 0.78) return colors.band;
    return colors.skin;
  });
  return { rings, station, rootAnchor };
}

/** Replaces the torso, neck, shoulder balls and old cylindrical limb segments. */
export function drawAthleteBody(draw, pose, palette = {}) {
  const colors = {
    skin: palette.skin || [222, 177, 141],
    shorts: palette.shorts || [19, 45, 68],
    band: [32, 62, 78],
    panel: [45, 147, 152],
  };
  const torso = drawTorso(draw, pose, colors),
    arms = {},
    legs = {};
  const origin = sub(pose.thorax, [0.035, 0, 0]);
  for (const side of ["left", "right"]) {
    const sign = side === "left" ? -1 : 1;
    const arm = pose.arms[side],
      leg = pose.legs[side];
    arms[side] = drawLimb(
      draw,
      arm.shoulder,
      arm.elbow,
      arm.wrist,
      rotateX([0, -1, 0], pose.roll),
      colors,
      false,
      add(origin, rotateX([0.265, 0.002, sign * 0.11], pose.roll)),
    );
    legs[side] = drawLimb(
      draw,
      leg.hip,
      leg.knee,
      leg.ankle,
      rotateX([0, -1, 0], pose.hipRoll),
      colors,
      true,
      add(origin, rotateX([-0.3, -0.005, sign * 0.06], pose.hipRoll)),
    );
  }
  return { torso, arms, legs };
}
