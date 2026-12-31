/**
 * Original generic East Asian swimmer head. The face is not a portrait of an
 * athlete or family member. +X points toward the crown, -Y out of the face.
 * Short dark hair, brown eyes and balanced facial forms remain visible through
 * thin goggle rims; there are no opaque lenses hiding the eyes.
 */
const TAU = Math.PI * 2;
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const unit = (a) => mul(a, 1 / Math.max(1e-10, Math.hypot(...a)));
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const tint = (color, target, amount) => color.map((v, i) => v + (target[i] - v) * amount);
const rotateX = (p, a) => [
  p[0],
  p[1] * Math.cos(a) - p[2] * Math.sin(a),
  p[1] * Math.sin(a) + p[2] * Math.cos(a),
];

// A tapered jaw, full cheek plane, temple, forehead and rounded crown.
// x, forward face depth, back depth, half width.
const PROFILE = [
  [-0.108, 0.03, 0.012, 0.029],
  [-0.088, 0.054, 0.038, 0.055],
  [-0.051, 0.067, 0.064, 0.069],
  [-0.012, 0.076, 0.08, 0.081],
  [0.027, 0.079, 0.085, 0.08],
  [0.067, 0.076, 0.087, 0.077],
  [0.104, 0.048, 0.07, 0.059],
  [0.129, 0.009, 0.015, 0.015],
  [0.134, 0.001, 0.001, 0.001],
];

function profileAt(x) {
  if (x <= PROFILE[0][0]) return PROFILE[0].slice(1);
  for (let i = 1; i < PROFILE.length; i++) {
    if (x <= PROFILE[i][0]) {
      const a = PROFILE[i - 1],
        b = PROFILE[i];
      const u = (x - a[0]) / (b[0] - a[0]);
      // Shared tangents keep the forehead, cheek and jaw contour C1 smooth.
      const prev = PROFILE[Math.max(0, i - 2)];
      const next = PROFILE[Math.min(PROFILE.length - 1, i + 1)];
      const span = b[0] - a[0];
      return a.slice(1).map((v, k) => {
        const m0 = (b[k + 1] - prev[k + 1]) / (b[0] - prev[0]);
        const m1 = (next[k + 1] - a[k + 1]) / (next[0] - a[0]);
        return Math.max(
          0.001,
          (2 * u ** 3 - 3 * u ** 2 + 1) * v +
            (u ** 3 - 2 * u ** 2 + u) * span * m0 +
            (-2 * u ** 3 + 3 * u ** 2) * b[k + 1] +
            (u ** 3 - u ** 2) * span * m1,
        );
      });
    }
  }
  return PROFILE.at(-1).slice(1);
}

export function headSurfacePoint(x, theta, extra = 0) {
  const [front, back, width] = profileAt(x);
  const c = Math.cos(theta),
    s = Math.sin(theta);
  const z = (width + extra) * s;
  let y = c >= 0 ? (back + extra) * c : -(front + extra) * Math.pow(-c, 0.7);
  if (c < 0 && extra === 0) {
    const g = (value, mean, spread) => Math.exp(-(((value - mean) / spread) ** 2));
    const frontWeight = Math.pow(-c, 5);
    // Continuous low-relief facial anatomy, rather than detached nose/cheek balls.
    const bridge = 0.01 * g(x, 0.003, 0.036) * g(z, 0, 0.01);
    const noseTip = 0.019 * g(x, -0.024, 0.014) * g(z, 0, 0.013);
    const cheeks = 0.0035 * g(x, -0.009, 0.026) * g(Math.abs(z), 0.047, 0.018);
    const brow = 0.0025 * g(x, 0.046, 0.011) * g(Math.abs(z), 0.032, 0.021);
    const sockets = 0.002 * g(x, 0.027, 0.011) * g(Math.abs(z), 0.032, 0.016);
    const chin = 0.002 * g(x, -0.083, 0.015) * g(z, 0, 0.024);
    y -= frontWeight * (bridge + noseTip + cheeks + brow + chin - sockets);
  }
  return [x, y, z];
}

/** Returns facial landmarks for optional close-up labels or inspection. */
export function drawHead(draw, pose, palette) {
  const center = pose.head;
  const roll = Number(pose.headRoll) || 0;
  const at = (p) => add(center, rotateX(p, roll));
  const basis = [[1, 0, 0], rotateX([0, 1, 0], roll), rotateX([0, 0, 1], roll)];
  const skin = palette.skin || [220, 177, 143];
  const ears = tint(skin, [199, 137, 115], 0.18);
  const lips = tint(skin, [157, 91, 84], 0.25);
  const hair = [20, 24, 29];
  const eyebrows = [35, 30, 29];
  const sclera = [228, 224, 210];
  const iris = [63, 42, 29];
  const pupil = [14, 16, 18];
  const rim = palette.glass || [31, 65, 72];
  const { ellipsoid, tube, face } = draw;
  const oval = (p, r, color, rings = 3, slices = 8) =>
    ellipsoid(at(p), r, color, basis, rings, slices);
  const stroke = (points, radius, color, slices = 6) => {
    for (let i = 1; i < points.length; i++)
      tube(at(points[i - 1]), at(points[i]), radius, radius * 0.9, color, slices);
  };

  // Skin and hair share one boundary and never overlap. This avoids painter-
  // sorted facets showing through a separate scalp shell in the close-up view.
  const slices = 32;
  const hairline = (theta) =>
    -0.007 - 0.075 * Math.cos(theta) + 0.004 * Math.sin(theta * 3) + 0.0025 * Math.cos(theta * 5);
  const skinPoint = (u, theta) => headSurfacePoint(-0.108 * (1 - u) + hairline(theta) * u, theta);
  const hairPoint = (u, theta) => {
    const x = hairline(theta) * (1 - u) + 0.136 * u;
    const lift = Math.sin(Math.PI * u) * (0.003 + 0.0008 * Math.sin(theta * 5 + u * 2));
    const p = headSurfacePoint(Math.min(0.133, x), theta, lift);
    p[0] = x;
    return p;
  };
  const surface = (point, rows, colorFor) => {
    for (let row = 0; row < rows; row++)
      for (let j = 0; j < slices; j++) {
        const a = (j * TAU) / slices,
          b = ((j + 1) * TAU) / slices;
        const points = [
          point(row / rows, a),
          point((row + 1) / rows, a),
          point((row + 1) / rows, b),
          point(row / rows, b),
        ];
        const normal = unit(cross(sub(points[3], points[0]), sub(points[1], points[0])));
        face(points.map(at), colorFor(j), rotateX(normal, roll));
      }
  };
  surface(skinPoint, 18, () => skin);
  surface(hairPoint, 10, () => hair);
  for (const theta of [0.6, 1.1, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6, 4.0, 4.5, 5.0, 5.5]) {
    stroke(
      [
        hairPoint(0.08, theta),
        hairPoint(0.24, theta - 0.08),
        hairPoint(0.44, theta - 0.18),
        hairPoint(0.68, theta - 0.28),
      ],
      0.00055,
      [30, 34, 38],
      4,
    );
  }

  // Small connected ears and concha shading, placed behind the cheek plane.
  for (const side of [-1, 1]) {
    oval([-0.008, 0.002, side * 0.081], [0.026, 0.013, 0.012], skin, 6, 12);
    oval([-0.01, -0.01, side * 0.087], [0.015, 0.004, 0.007], ears, 4, 10);
  }

  const eyes = {};
  for (const side of [-1, 1]) {
    const z = side * 0.032;
    const eye = [0.027, -0.078, z];
    // Narrow oval eye openings with a soft upper lid, not oversized cartoon eyes.
    oval(eye, [0.0049, 0.0054, 0.0155], sclera, 4, 12);
    oval([0.027, -0.083, z], [0.0047, 0.0017, 0.0047], iris, 4, 12);
    oval([0.027, -0.0845, z], [0.0022, 0.0007, 0.0022], pupil, 3, 10);
    oval([0.0285, -0.0853, z - 0.0013], [0.0008, 0.0004, 0.0008], [239, 239, 226], 2, 6);
    stroke(
      [
        [0.027, -0.078, z - 0.015],
        [0.0318, -0.083, z - 0.005],
        [0.031, -0.082, z + 0.006],
        [0.027, -0.078, z + 0.015],
      ],
      0.001,
      tint(skin, [114, 80, 67], 0.3),
    );
    stroke(
      [
        [0.046, -0.075, z - 0.019],
        [0.049, -0.078, z - 0.005],
        [0.048, -0.076, z + 0.01],
        [0.044, -0.07, z + 0.02],
      ],
      0.0016,
      eyebrows,
    );
    eyes[side === 1 ? "right" : "left"] = at(eye);

    // The goggle frame leaves the white, iris and pupil visible; no dark lens.
    const outline = [];
    for (let k = 0; k <= 18; k++) {
      const q = (k * TAU) / 18;
      outline.push([
        0.027 + 0.012 * Math.cos(q),
        -0.086 + 0.005 * Math.abs(Math.sin(q)),
        z + 0.0235 * Math.sin(q),
      ]);
    }
    // Soft silicone gasket and a narrower contrasting frame.
    stroke(
      outline.map(([x, y, z]) => [x, y + 0.0017, z]),
      0.0027,
      [42, 58, 61],
      6,
    );
    stroke(outline, 0.0015, rim, 6);
  }
  stroke(
    [
      [0.028, -0.085, -0.009],
      [0.029, -0.087, 0],
      [0.028, -0.085, 0.009],
    ],
    0.0018,
    rim,
  );
  // Slim straps hug the temples toward the back, leaving hair visible.
  for (const side of [-1, 1])
    stroke(
      [
        [0.029, -0.078, side * 0.058],
        [0.023, -0.025, side * 0.087],
        [0.012, 0.028, side * 0.083],
      ],
      0.0022,
      rim,
    );

  // The bridge and tip are sculpted into the continuous facial surface.
  // Small nostril rims complete the underside without a prominent spherical nose.
  for (const side of [-1, 1]) {
    oval([-0.031, -0.084, side * 0.009], [0.0055, 0.004, 0.006], skin, 4, 10);
    oval(
      [-0.034, -0.087, side * 0.008],
      [0.0015, 0.0006, 0.0028],
      tint(skin, [95, 64, 51], 0.46),
      3,
      8,
    );
  }
  oval([-0.059, -0.07, 0], [0.0025, 0.0028, 0.018], lips, 4, 12);
  oval([-0.066, -0.071, 0], [0.0032, 0.0028, 0.017], tint(lips, skin, 0.18), 4, 12);
  stroke(
    [
      [-0.062, -0.074, -0.018],
      [-0.063, -0.075, 0],
      [-0.062, -0.074, 0.018],
    ],
    0.0008,
    tint(lips, [93, 61, 55], 0.35),
    5,
  );

  return {
    head: center,
    eyes,
    nose: at([-0.022, -0.103, 0]),
    mouth: at([-0.063, -0.075, 0]),
    crown: at([0.136, 0, 0]),
    chin: at([-0.108, -0.03, 0]),
  };
}
