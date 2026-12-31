/**
 * Proportional hands and feet for the generic SwimCoach AI mannequin.
 * All lengths scale from the pose's wrist-to-fingertip / ankle-to-toe vectors.
 * Fingers flex toward the palm; toes and nails sit on the dorsal foot surface.
 * Geometry is original and schematic, not a scanned or personalized anatomy.
 */
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, s) => a.map((x) => x * s);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (a) => Math.hypot(...a);
const unit = (a) => mul(a, 1 / Math.max(1e-10, length(a)));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tint = (color, target, amount) => color.map((c, i) => c + (target[i] - c) * amount);

function frame(start, tip, normalHint) {
  const extent = Math.max(1e-5, length(sub(tip, start)));
  const axis = unit(sub(tip, start));
  let normal = sub(normalHint, mul(axis, dot(normalHint, axis)));
  if (length(normal) < 1e-7) {
    const fallback = Math.abs(axis[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1];
    normal = sub(fallback, mul(axis, dot(fallback, axis)));
  }
  normal = unit(normal);
  const across = unit(cross(axis, normal));
  return {
    extent,
    axis,
    normal,
    across,
    basis: [axis, normal, across],
    at: (x, y, z) => add(start, add(add(mul(axis, x), mul(normal, y)), mul(across, z))),
  };
}

function segmentBasis(a, b, normal) {
  const axis = unit(sub(b, a));
  const n = unit(sub(normal, mul(axis, dot(normal, axis))));
  return [axis, n, unit(cross(axis, n))];
}

// A connected, softly interpolated envelope avoids the stacked-sphere look of
// the palm and instep. Each ring is [axis distance, center height, half depth,
// half width]; local coordinates are mapped through the actual wrist/ankle frame.
function organicEnvelope(draw, f, rings, color, scale, relief = () => 0) {
  const slices = 16;
  const ringCount = (rings.length - 1) * 2 + 1;
  const rows = Array.from({ length: ringCount }, (_, row) => {
    const q = row / 2;
    const i = Math.min(rings.length - 2, Math.floor(q));
    const u = q - i;
    const p0 = rings[Math.max(0, i - 1)],
      p1 = rings[i];
    const p2 = rings[i + 1],
      p3 = rings[Math.min(rings.length - 1, i + 2)];
    const value = p1.map((v, k) =>
      k === 0
        ? v + (p2[k] - v) * u
        : 0.5 *
          (2 * v +
            (-p0[k] + p2[k]) * u +
            (2 * p0[k] - 5 * v + 4 * p2[k] - p3[k]) * u ** 2 +
            (-p0[k] + 3 * v - 3 * p2[k] + p3[k]) * u ** 3),
    );
    return Array.from({ length: slices }, (_, j) => {
      const theta = (j * Math.PI * 2) / slices;
      const x = value[0],
        z = Math.sin(theta) * value[3];
      const y = value[1] + Math.cos(theta) * value[2] + relief(x, theta, z);
      return f.at(x * scale, y * scale, z * scale);
    });
  });
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < slices; j++) {
      const next = (j + 1) % slices;
      const points = [rows[i][j], rows[i + 1][j], rows[i + 1][next], rows[i][next]];
      const normal = unit(cross(sub(points[3], points[0]), sub(points[1], points[0])));
      draw.face(points, color, normal);
    }
  }
  return rows;
}

function renderDigit(draw, points, radius, color, nailColor, normal, nailSide = -1, thumb = false) {
  const { ellipsoid, tube } = draw;
  // Two/three tapered phalanges, joined at their shared knuckles.
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1];
    const r0 = radius * (1 - i * 0.12);
    const r1 = radius * (1 - (i + 1) * 0.12);
    tube(a, b, r0, r1, color, 10);
    if (i > 0) ellipsoid(a, [r0 * 1.04, r0 * 0.96, r0], color, segmentBasis(a, b, normal), 3, 8);
  }
  const tip = points.at(-1),
    prior = points.at(-2);
  const r = radius * (1 - (points.length - 1) * 0.12);
  const basis = segmentBasis(prior, tip, normal);
  ellipsoid(tip, [r * 1.05, r * 0.93, r], color, basis, 3, 8);
  const nailCenter = add(
    add(tip, mul(basis[0], -radius * 0.35)),
    mul(basis[1], nailSide * r * 0.93),
  );
  ellipsoid(
    nailCenter,
    [radius * (thumb ? 0.95 : 0.82), radius * 0.09, radius * 0.57],
    nailColor,
    basis,
    3,
    8,
  );
}

/** Draw four fingers plus a separate medial thumb. Returns visible landmarks. */
export function drawHand(draw, arm, side, palette) {
  const f = frame(arm.wrist, arm.fingertip, arm.palmNormal);
  const scale = f.extent / 0.19;
  const at = (x, y, z) => f.at(x * scale, y * scale, z * scale);
  const medial = side === "left" ? -1 : 1;
  const skin = palette.skin || [218, 170, 137];
  const nailColor = tint(skin, [231, 199, 187], 0.4);
  const requestedCurl = Number(arm.fingerCurl);
  const curl = clamp(Number.isFinite(requestedCurl) ? requestedCurl : 0.08, 0, 0.45);
  const { ellipsoid, tube } = draw;

  // One carpal-to-metacarpal shell with a shallow palmar hollow. The thumb
  // mound is blended into this envelope rather than attached as a separate ball.
  organicEnvelope(
    draw,
    f,
    [
      [-0.014, 0, 0.014, 0.022],
      [0.006, 0, 0.016, 0.026],
      [0.032, 0, 0.018, 0.033],
      [0.059, 0, 0.017, 0.039],
      [0.082, 0, 0.015, 0.038],
      [0.1, 0, 0.011, 0.031],
      [0.108, 0, 0.006, 0.018],
    ],
    skin,
    scale,
    (x, theta, z) => {
      const palmar = Math.max(0, Math.cos(theta));
      const thenar =
        0.006 * Math.exp(-(((x - 0.04) / 0.026) ** 2) - ((z - medial * 0.024) / 0.019) ** 2);
      const hollow = 0.003 * Math.exp(-(((x - 0.063) / 0.026) ** 2) - (z / 0.021) ** 2);
      return palmar * (thenar - hollow);
    },
  );

  const definitions = [
    { name: "index", root: [0.092, 0.001, 0.026], size: 0.086, radius: 0.0087 },
    { name: "middle", root: [0.099, 0, 0.007], size: 0.087, radius: 0.009 },
    { name: "ring", root: [0.094, 0.001, -0.012], size: 0.08, radius: 0.0084 },
    { name: "little", root: [0.081, 0.002, -0.029], size: 0.064, radius: 0.0071 },
  ];
  const digits = definitions.map((d, index) => {
    const root = at(d.root[0], d.root[1], medial * d.root[2]);
    const points = [root];
    const segments = [0.45, 0.32, 0.23];
    const spread = (1.5 - index) * 0.015;
    for (let i = 0; i < 3; i++) {
      const bend = curl * [0.12, 0.6, 1][i];
      const direction = unit(
        add(
          add(mul(f.axis, Math.cos(bend)), mul(f.normal, Math.sin(bend))),
          mul(f.across, medial * spread),
        ),
      );
      points.push(add(points.at(-1), mul(direction, d.size * segments[i] * scale)));
    }
    renderDigit(draw, points, d.radius * scale, skin, nailColor, f.normal);
    return { name: d.name, points, tip: points.at(-1) };
  });

  const thumb = [
    at(0.04, 0.001, medial * 0.028),
    at(0.063, 0.002, medial * 0.047),
    at(0.089, 0.006, medial * 0.055),
    at(0.104, 0.008, medial * 0.053),
  ];
  renderDigit(draw, thumb, 0.0108 * scale, skin, nailColor, f.normal, -1, true);
  digits.push({ name: "thumb", points: thumb, tip: thumb.at(-1) });
  // Low-relief dorsal tendons make the hand orientation legible in close view.
  const tendonColor = tint(skin, [185, 137, 113], 0.1);
  for (const z of [-0.014, 0.007, 0.025]) {
    tube(
      at(0.025, -0.014, medial * z * 0.55),
      at(0.083, -0.017, medial * z),
      0.0013 * scale,
      0.001 * scale,
      tendonColor,
      6,
    );
  }
  return {
    kind: "hand",
    wrist: arm.wrist,
    digits,
    axis: f.axis,
    normal: f.normal,
    across: f.across,
    extent: f.extent,
  };
}

/** Draw an ankle, heel, instep, forefoot and five individually shaped toes. */
export function drawFoot(draw, leg, side, palette) {
  const f = frame(leg.ankle, leg.toe, leg.footNormal);
  const scale = f.extent / 0.22;
  const at = (x, y, z) => f.at(x * scale, y * scale, z * scale);
  const medial = side === "left" ? -1 : 1;
  const skin = palette.skin || [218, 170, 137];
  const nail = tint(skin, [231, 199, 187], 0.36);
  const { ellipsoid } = draw;

  // Continuous heel, instep, arch and forefoot, with a raised medial arch.
  // The forefoot fans toward the toe roots; the ankle remains much narrower.
  organicEnvelope(
    draw,
    f,
    [
      [-0.047, -0.012, 0.006, 0.008],
      [-0.032, -0.012, 0.023, 0.026],
      [-0.006, -0.004, 0.03, 0.029],
      [0.028, 0.002, 0.031, 0.028],
      [0.07, -0.002, 0.026, 0.031],
      [0.112, -0.01, 0.024, 0.042],
      [0.148, -0.014, 0.022, 0.047],
      [0.174, -0.014, 0.014, 0.038],
      [0.181, -0.014, 0.008, 0.026],
    ],
    skin,
    scale,
    (x, theta, z) => {
      const soleFacing = Math.max(0, -Math.cos(theta));
      const medialFacing = Math.max(0, medial * Math.sin(theta));
      return (
        0.013 * Math.exp(-(((x - 0.06) / 0.042) ** 2)) * soleFacing * (0.4 + 0.6 * medialFacing)
      );
    },
  );
  // Malleoli are restrained bony contours, not large spherical ankle joints.
  for (const z of [-1, 1])
    ellipsoid(
      at(0.002, 0.005, z * 0.025),
      [0.012, 0.014, 0.007].map((x) => x * scale),
      skin,
      f.basis,
      4,
      10,
    );

  const definitions = [
    { name: "big", root: [0.171, -0.01, 0.032], size: 0.039, radius: 0.0132 },
    { name: "second", root: [0.176, -0.012, 0.011], size: 0.039, radius: 0.0095 },
    { name: "third", root: [0.173, -0.014, -0.007], size: 0.034, radius: 0.0087 },
    { name: "fourth", root: [0.165, -0.015, -0.023], size: 0.027, radius: 0.0077 },
    { name: "little", root: [0.153, -0.016, -0.037], size: 0.021, radius: 0.0071 },
  ];
  const toes = definitions.map((d, index) => {
    const root = at(d.root[0], d.root[1], medial * d.root[2]);
    const relaxed = -0.05 - index * 0.018;
    const direction = unit(add(mul(f.axis, Math.cos(relaxed)), mul(f.normal, Math.sin(relaxed))));
    const mid = add(root, mul(direction, d.size * 0.52 * scale));
    const tip = add(mid, mul(unit(add(direction, mul(f.normal, -0.055))), d.size * 0.48 * scale));
    const points = [root, mid, tip];
    renderDigit(draw, points, d.radius * scale, skin, nail, f.normal, 1, index === 0);
    return { name: d.name, points, tip };
  });
  return {
    kind: "foot",
    ankle: leg.ankle,
    heel: at(-0.048, -0.012, 0),
    toes,
    axis: f.axis,
    normal: f.normal,
    across: f.across,
    extent: f.extent,
  };
}
