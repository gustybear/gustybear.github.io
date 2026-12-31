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
  [-0.117, 0.026, 0.007, 0.016],
  [-0.093, 0.053, 0.036, 0.047],
  [-0.055, 0.067, 0.064, 0.068],
  [-0.012, 0.076, 0.08, 0.081],
  [0.027, 0.081, 0.085, 0.083],
  [0.067, 0.077, 0.087, 0.079],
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
      return a.slice(1).map((v, k) => v * (1 - u) + b[k + 1] * u);
    }
  }
  return PROFILE.at(-1).slice(1);
}

function scalpPoint(x, theta, extra = 0) {
  const [front, back, width] = profileAt(x);
  const c = Math.cos(theta),
    s = Math.sin(theta);
  const y = c >= 0 ? (back + extra) * c : -(front + extra) * Math.pow(-c, 0.68);
  return [x, y, (width + extra) * s];
}

/** Returns facial landmarks for optional close-up labels or inspection. */
export function drawHead(draw, pose, palette) {
  const center = pose.head;
  const roll = Number(pose.headRoll) || 0;
  const at = (p) => add(center, rotateX(p, roll));
  const basis = [[1, 0, 0], rotateX([0, 1, 0], roll), rotateX([0, 0, 1], roll)];
  const skin = palette.skin || [220, 177, 143];
  const ears = tint(skin, [199, 137, 115], 0.18);
  const lips = tint(skin, [157, 91, 84], 0.37);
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
  const slices = 16;
  const hairline = (theta) =>
    -0.007 - 0.075 * Math.cos(theta) + 0.004 * Math.sin(theta * 3) + 0.0025 * Math.cos(theta * 5);
  const skinPoint = (u, theta) => scalpPoint(-0.117 * (1 - u) + hairline(theta) * u, theta);
  const hairPoint = (u, theta) => {
    const x = hairline(theta) * (1 - u) + 0.136 * u;
    const lift = Math.sin(Math.PI * u) * (0.0045 + 0.002 * Math.sin(theta * 4 + u * 2));
    const p = scalpPoint(Math.min(0.133, x), theta, lift);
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
  surface(skinPoint, 8, () => skin);
  surface(hairPoint, 5, (j) => hair.map((v) => v + (j % 3) * 2));
  for (const theta of [1.7, 2.3, 3.15, 3.8]) {
    stroke(
      [hairPoint(0.12, theta), hairPoint(0.4, theta - 0.14), hairPoint(0.72, theta - 0.2)],
      0.0013,
      [39, 43, 47],
    );
  }

  // Small connected ears and concha shading, placed behind the cheek plane.
  for (const side of [-1, 1]) {
    oval([-0.008, 0.002, side * 0.083], [0.027, 0.014, 0.014], skin, 4, 8);
    oval([-0.01, -0.01, side * 0.089], [0.016, 0.004, 0.008], ears, 3, 8);
  }

  const eyes = {};
  for (const side of [-1, 1]) {
    const z = side * 0.034;
    const eye = [0.027, -0.077, z];
    // Narrow oval eye openings with a soft upper lid, not oversized cartoon eyes.
    oval(eye, [0.0068, 0.0067, 0.0185], sclera, 3, 10);
    oval([0.027, -0.0833, z], [0.006, 0.0026, 0.006], iris, 3, 8);
    oval([0.027, -0.0856, z], [0.0029, 0.0011, 0.0029], pupil, 3, 8);
    oval([0.029, -0.0867, z - 0.0015], [0.0012, 0.0006, 0.0012], [239, 239, 226], 2, 6);
    stroke(
      [
        [0.027, -0.077, z - 0.018],
        [0.033, -0.083, z - 0.006],
        [0.032, -0.081, z + 0.008],
        [0.027, -0.076, z + 0.018],
      ],
      0.0014,
      tint(skin, [114, 80, 67], 0.48),
    );
    stroke(
      [
        [0.046, -0.075, z - 0.019],
        [0.049, -0.078, z - 0.005],
        [0.048, -0.076, z + 0.01],
        [0.044, -0.07, z + 0.02],
      ],
      0.0027,
      eyebrows,
    );
    eyes[side === 1 ? "right" : "left"] = at(eye);

    // The goggle frame leaves the white, iris and pupil visible; no dark lens.
    const outline = [];
    for (let k = 0; k <= 10; k++) {
      const q = (k * TAU) / 10;
      outline.push([
        0.027 + 0.013 * Math.cos(q),
        -0.086 + 0.005 * Math.abs(Math.sin(q)),
        z + 0.025 * Math.sin(q),
      ]);
    }
    stroke(outline, 0.0019, rim, 5);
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

  // A restrained bridge, tip and nostril wings form a readable nose profile.
  oval([0.002, -0.083, 0], [0.027, 0.01, 0.009], skin, 4, 8);
  oval([-0.022, -0.094, 0], [0.014, 0.012, 0.013], skin, 4, 8);
  for (const side of [-1, 1])
    oval([-0.028, -0.086, side * 0.011], [0.008, 0.006, 0.008], skin, 3, 8);
  oval([-0.059, -0.07, 0], [0.0033, 0.004, 0.02], lips, 3, 8);
  oval([-0.066, -0.071, 0], [0.0046, 0.004, 0.018], tint(lips, skin, 0.18), 3, 8);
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
    chin: at([-0.117, -0.026, 0]),
  };
}
