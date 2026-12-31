/* Original, dependency-free procedural swimmer. No video or personal assets.
 * Coordinate system: +X swimming direction, +Y up, Z across the lane.
 * strokeRate = individual arm strokes/min; kickBeats = total alternating
 * downbeats per complete left+right arm cycle. This is a kinematic display,
 * not a fluid solver. Speed/performance estimates are supplied by the app.
 */
import { instantSignals, normalizeSettings } from "./model.js";

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const fract = (x) => x - Math.floor(x);
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => mul(a, 1 / Math.max(1e-8, Math.hypot(...a)));
const rx = (p, a) => [
  p[0],
  p[1] * Math.cos(a) - p[2] * Math.sin(a),
  p[1] * Math.sin(a) + p[2] * Math.cos(a),
];
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const palette = {
  skin: [226, 166, 116],
  suit: [54, 170, 169],
  shorts: [19, 45, 68],
  cap: [255, 157, 77],
  glass: [12, 39, 53],
  light: [118, 230, 241],
};
const light = unit([-0.25, 0.9, 0.6]);

function settingsOf(s = {}) {
  return normalizeSettings(s);
}

/**
 * createPoolRenderer(canvas) -> { render, setView, resize, dispose, getMetrics }
 * render({time, settings, speed, distance, running}) returns rhythm counters.
 * `time` is elapsed simulation seconds; `distance` is supplied metres traveled.
 * Counts describe the current cadence from time zero. The app owns the clock.
 * Views: 'angled' (also 'angle'/'oblique'), 'side', 'top' (also 'overhead').
 */
export function createPoolRenderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("This browser does not support a canvas drawing context.");
  let width = 1,
    height = 1,
    pixelRatio = 1,
    disposed = false;
  let view = "angled",
    metrics = {},
    lastArgs = null;
  let camera = {},
    faces = [];

  function resize() {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width || canvas.clientWidth || 800);
    height = Math.max(1, rect.height || canvas.clientHeight || 480);
    pixelRatio = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = Math.round(width * pixelRatio),
      h = Math.round(height * pixelRatio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function setView(name) {
    view = ["top", "overhead"].includes(name) ? "top" : name === "side" ? "side" : "angled";
    if (lastArgs) render(lastArgs);
  }

  function makeCamera() {
    const eye = view === "top" ? [0, 8, 0.025] : view === "side" ? [0, 1.6, 7.5] : [3.1, 3.4, 6.8];
    const back = unit(eye),
      right = unit(cross([0, 1, 0], back)),
      up = cross(back, right);
    const scale = Math.min(
      width / (view === "top" ? 4.4 : 4.6),
      height / (view === "top" ? 2.9 : 3.1),
    );
    camera = {
      back,
      right,
      up,
      scale,
      origin: [width * 0.5, height * (view === "top" ? 0.51 : 0.45)],
    };
  }

  function project(p) {
    const perspective = view === "top" ? 1 : 1 / Math.max(0.35, 1 - dot(p, camera.back) / 13);
    return [
      camera.origin[0] + dot(p, camera.right) * camera.scale * perspective,
      camera.origin[1] - dot(p, camera.up) * camera.scale * perspective,
    ];
  }

  function path(points) {
    if (!points.length) return;
    const first = project(points[0]);
    ctx.beginPath();
    ctx.moveTo(...first);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...project(points[i]));
  }

  function line(points, color, weight = 1) {
    path(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function polygon(points, color) {
    path(points);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function face(points, color, normal, water = true) {
    const center = mul(
      points.reduce((sum, p) => add(sum, p), [0, 0, 0]),
      1 / points.length,
    );
    const n = unit(normal);
    let shade =
      0.56 + 0.42 * Math.max(0, dot(n, light)) + 0.09 * Math.max(0, dot(n, unit([0.5, 0.2, -1])));
    let rgb = color.map((v) => clamp(v * shade, 0, 255));
    if (water && center[1] < -0.025)
      rgb = mix(rgb, [52, 158, 184], clamp(-center[1] * 0.4, 0.04, 0.25));
    faces.push({
      points,
      depth: dot(center, camera.back),
      color: `rgb(${rgb.map(Math.round).join(",")})`,
    });
  }

  function ellipsoid(center, radii, color, rotation = 0, rings = 7, slices = 12) {
    const transform = (p) => add(center, rx(p, rotation));
    for (let j = 0; j < rings; j++) {
      const a = -Math.PI / 2 + (j * Math.PI) / rings,
        b = -Math.PI / 2 + ((j + 1) * Math.PI) / rings;
      for (let k = 0; k < slices; k++) {
        const c = (k * TAU) / slices,
          d = ((k + 1) * TAU) / slices;
        const point = (lat, lon) => [
          radii[0] * Math.sin(lat),
          radii[1] * Math.cos(lat) * Math.cos(lon),
          radii[2] * Math.cos(lat) * Math.sin(lon),
        ];
        const points = [point(a, c), point(b, c), point(b, d), point(a, d)];
        const mid = point((a + b) / 2, (c + d) / 2);
        face(
          points.map(transform),
          color,
          rx(
            mid.map((v, i) => v / (radii[i] * radii[i])),
            rotation,
          ),
        );
      }
    }
  }

  function tube(a, b, r1, r2, color, slices = 10) {
    const axis = unit(sub(b, a)),
      ref = Math.abs(axis[1]) < 0.85 ? [0, 1, 0] : [0, 0, 1];
    const u = unit(cross(axis, ref)),
      v = cross(axis, u);
    const radial = (t) => add(mul(u, Math.cos(t)), mul(v, Math.sin(t)));
    for (let k = 0; k < slices; k++) {
      const n = radial((k * TAU) / slices),
        m = radial(((k + 1) * TAU) / slices);
      face(
        [add(a, mul(n, r1)), add(b, mul(n, r2)), add(b, mul(m, r2)), add(a, mul(m, r1))],
        color,
        add(n, m),
      );
    }
  }

  function limb(a, b, c, upper = 0.046, lower = 0.034, color = palette.skin) {
    tube(a, b, upper, lower * 1.1, color);
    ellipsoid(b, [lower * 1.2, lower * 1.2, lower * 1.2], color, 0, 4, 8);
    tube(b, c, lower * 1.12, lower * 0.65, color);
  }

  function armIK(shoulder, target, side) {
    const direction = unit(sub(target, shoulder));
    const distance = clamp(Math.hypot(...sub(target, shoulder)), 0.04, 0.585);
    const hand = add(shoulder, mul(direction, distance));
    const upper = 0.29,
      lower = 0.3;
    const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
    const lift = Math.sqrt(Math.max(0, upper * upper - along * along));
    const preference = [0, 0.85, side * 0.68];
    const bend = unit(sub(preference, mul(direction, dot(preference, direction))));
    return [add(add(shoulder, mul(direction, along)), mul(bend, lift)), hand];
  }

  function pool(time, distance) {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#103957");
    bg.addColorStop(0.48, "#0b5575");
    bg.addColorStop(1, "#092d47");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    const floorY = -1.2;
    polygon(
      [
        [-8, floorY, -1.48],
        [8, floorY, -1.48],
        [8, floorY, 1.48],
        [-8, floorY, 1.48],
      ],
      "#14799c",
    );
    const shift = fract(distance);
    for (let i = -10; i <= 10; i++) {
      const x = i - shift;
      line(
        [
          [x, floorY, -1.48],
          [x, floorY, 1.48],
        ],
        "rgba(115,221,235,.17)",
        1,
      );
    }
    for (let z = -1.5; z <= 1.5; z += 0.25)
      line(
        [
          [-9, floorY, z],
          [9, floorY, z],
        ],
        "rgba(127,232,237,.11)",
        1,
      );
    polygon(
      [
        [-9, floorY + 0.003, -0.055],
        [9, floorY + 0.003, -0.055],
        [9, floorY + 0.003, 0.055],
        [-9, floorY + 0.003, 0.055],
      ],
      "rgba(3,43,67,.63)",
    );
    const base = Math.floor((distance - 9) / 5) * 5;
    for (let world = base; world < distance + 10; world += 5) {
      const x = world - distance;
      line(
        [
          [x, floorY + 0.006, -0.5],
          [x, floorY + 0.006, 0.5],
        ],
        "rgba(2,44,68,.55)",
        4,
      );
      if (x > -4.5 && x < 4.5) {
        const p = project([x, floorY + 0.01, 0.72]);
        ctx.save();
        ctx.fillStyle = "rgba(192,247,250,.65)";
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${((world % 25) + 25) % 25 || 25} m`, p[0], p[1]);
        ctx.restore();
      }
    }
    // Gentle projected light on the pool floor, independent of the swimmer.
    for (let n = 0; n < 9; n++) {
      const points = [];
      for (let i = 0; i <= 35; i++) {
        const x = -7 + i * 0.4;
        points.push([
          x,
          floorY + 0.012,
          -1.35 + n * 0.33 + 0.045 * Math.sin(x * 3 + time * 0.75 + n),
        ]);
      }
      line(points, "rgba(119,241,237,.065)", 2);
    }
    // Transparent surface guides preserve a visible water plane in every view.
    for (const z of [-1.24, 1.24])
      line(
        [
          [-8, -0.006, z],
          [8, -0.006, z],
        ],
        "rgba(181,247,253,.23)",
        1,
      );
    for (let n = 0; n < 7; n++) {
      const x = n - 3 - fract(distance * 0.3),
        points = [];
      for (let j = 0; j <= 20; j++)
        points.push([x + 0.025 * Math.sin(j * 0.7 + time), 0.004, -1.15 + j * 0.115]);
      line(points, "rgba(170,238,247,.035)", 1);
    }
    // Lane rope sections travel with distance, making forward speed observable.
    const step = 0.28,
      start = Math.floor((distance - 8) / step);
    for (const z of [-1.25, 1.25])
      for (let k = start; k < start + 60; k++) {
        const x = k * step - distance;
        const mark = ((k % 10) + 10) % 10;
        const color = mark < 2 ? [248, 176, 98] : mark % 2 ? [40, 149, 183] : [181, 226, 230];
        tube([x, 0.006, z], [x + step * 0.86, 0.006, z], 0.029, 0.029, color, 6);
      }
  }

  function swimmer(time, s) {
    const cycles = (time * s.strokeRate) / 120,
      phase = fract(cycles),
      beats = cycles * 2;
    const signals = instantSignals(time, s);
    const roll = 0.3 * Math.sin(TAU * phase);
    const envelope = signals.breath;
    const breathSign = signals.breathSide === "right" ? 1 : -1;
    // Face points down (-Y); negative rotation turns it toward +Z (right).
    const headRoll = roll - breathSign * 1.1 * envelope;
    const bodyAt = (p) => add(rx(p, roll), [0, -0.095, 0]);
    ellipsoid(bodyAt([0.03, 0, 0]), [0.4, 0.125, 0.185], palette.suit, roll, 9, 16);
    ellipsoid(bodyAt([-0.32, -0.003, 0]), [0.18, 0.115, 0.148], palette.shorts, roll, 7, 14);
    ellipsoid(bodyAt([0.39, 0.008, 0]), [0.13, 0.078, 0.09], palette.skin, roll, 6, 12);
    const head = add(bodyAt([0.58, 0.025, 0]), [0, envelope * 0.035, 0]);
    ellipsoid(head, [0.145, 0.115, 0.103], palette.skin, headRoll, 8, 14);
    ellipsoid(
      add(head, rx([-0.038, 0.025, 0], headRoll)),
      [0.126, 0.107, 0.107],
      palette.cap,
      headRoll,
      7,
      14,
    );
    // A simple cap stripe and goggles keep the mannequin readable at small sizes.
    for (const side of [-1, 1]) {
      ellipsoid(
        add(head, rx([0.067, -0.079, side * 0.054], headRoll)),
        [0.038, 0.025, 0.04],
        palette.glass,
        headRoll,
        5,
        10,
      );
      ellipsoid(
        add(head, rx([0.073, -0.099, side * 0.055], headRoll)),
        [0.023, 0.009, 0.025],
        [107, 218, 228],
        headRoll,
        4,
        8,
      );
    }
    tube(
      add(head, rx([0.07, -0.08, -0.06], headRoll)),
      add(head, rx([0.07, -0.08, 0.06], headRoll)),
      0.009,
      0.009,
      palette.glass,
      6,
    );
    const armPhases = {},
      kickPhases = {};
    for (const side of [-1, 1]) {
      const sideName = side === 1 ? "right" : "left";
      const q = side === 1 ? signals.rightArmPhase : signals.leftArmPhase;
      armPhases[sideName] = q;
      const shoulder = bodyAt([0.29, 0.006, side * 0.165]);
      const underwater = q < s.pullDuty;
      const u = underwater ? q / s.pullDuty : (q - s.pullDuty) / (1 - s.pullDuty);
      const target = add(shoulder, [
        underwater ? 0.555 - 1.11 * u : -0.555 + 1.11 * u,
        -0.055 + (underwater ? -0.34 : 0.35) * Math.sin(Math.PI * u),
        side * (0.065 + (underwater ? 0.02 : 0.13) * Math.sin(Math.PI * u)),
      ]);
      const [elbow, hand] = armIK(shoulder, target, side);
      ellipsoid(shoulder, [0.075, 0.065, 0.062], palette.skin, roll, 5, 10);
      limb(shoulder, elbow, hand, 0.052, 0.034);
      const palmDirection = unit(sub(hand, elbow));
      const palmEnd = add(hand, mul(palmDirection, 0.1));
      tube(hand, palmEnd, 0.032, 0.026, palette.skin, 8);
      ellipsoid(palmEnd, [0.032, 0.02, 0.031], palette.skin, 0, 4, 8);
      const kick = ((cycles - s.kickPhase / 360) * s.kickBeats) / 2 + (side === 1 ? 0 : 0.5);
      kickPhases[sideName] = fract(kick);
      const k = TAU * kick,
        hip = bodyAt([-0.35, -0.003, side * 0.087]);
      const thighAngle = 0.17 * Math.cos(k) - 0.015;
      const knee = add(hip, [
        -0.41 * Math.cos(thighAngle),
        0.41 * Math.sin(thighAngle),
        side * 0.008,
      ]);
      const shinAngle = thighAngle + 0.075 + 0.15 * Math.pow(0.5 + 0.5 * Math.cos(k - 0.3), 2);
      const ankle = add(knee, [
        -0.39 * Math.cos(shinAngle),
        0.39 * Math.sin(shinAngle),
        side * 0.004,
      ]);
      limb(hip, knee, ankle, 0.071, 0.045);
      // Slightly pointed feet, following the shin rather than separate tracks.
      const toe = add(ankle, [
        -0.18 * Math.cos(shinAngle - 0.13),
        0.18 * Math.sin(shinAngle - 0.13),
        side * 0.007,
      ]);
      tube(ankle, toe, 0.035, 0.022, palette.skin, 8);
      ellipsoid(toe, [0.044, 0.022, 0.036], palette.skin, 0, 4, 8);
    }
    metrics = {
      armStrokes: Math.floor(beats + 1e-8),
      kickCount: Math.floor(cycles * s.kickBeats + 1e-8),
      fullCycles: cycles,
      breathCount: Math.max(
        0,
        Math.floor((beats - (s.breathSide === "right" ? 1 : 0)) / s.breathEvery) + 1,
      ),
      breathing: envelope > 0.18,
      breathSide: breathSign === 1 ? "right" : "left",
      breathEnvelope: envelope,
      armPhase: armPhases,
      kickPhase: kickPhases,
      strokeRate: s.strokeRate,
      kickBeats: s.kickBeats,
    };
  }

  function wake(time, speed, running) {
    const strength = clamp(speed / 1.6, 0.25, 1);
    // Surface ripples originate at the head and feet; no recorded imagery.
    for (let i = 0; i < 8; i++) {
      const age = fract(time * 0.65 + i / 8),
        x = 0.63 - age * 2.3;
      const spread = 0.17 + age * 0.48;
      const points = [];
      for (let j = 0; j <= 22; j++) {
        const a = Math.PI * 0.14 + (j / 22) * Math.PI * 0.72;
        points.push([x - 0.17 * Math.sin(a), 0.015, spread * Math.cos(a)]);
      }
      line(points, `rgba(205,251,255,${(1 - age) * 0.15 * strength})`, 1);
    }
    if (running)
      for (let i = 0; i < 16; i++) {
        const age = fract(time * 0.48 + i * 0.618),
          p = project([-1.1 - age * 1.6, -0.03 - 0.12 * age, 0.14 * Math.sin(i * 4.5)]);
        ctx.beginPath();
        ctx.arc(p[0], p[1], (0.7 + age * 1.4) * (camera.scale / 160), 0, TAU);
        ctx.fillStyle = `rgba(207,252,255,${(1 - age) * 0.24})`;
        ctx.fill();
      }
  }

  function render(args = {}) {
    if (disposed) return metrics;
    lastArgs = args;
    const time = Math.max(0, Number(args.time) || 0),
      s = settingsOf(args.settings);
    const speed = Math.max(0, Number(args.speed) || 0),
      distance = Math.max(0, Number(args.distance) || 0);
    resize();
    makeCamera();
    faces = [];
    pool(time, distance);
    swimmer(time, s);
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      path(f.points);
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 0.45;
      ctx.fill();
      ctx.stroke();
    }
    wake(time, speed, args.running !== false);
    // A faint vignette gives the lane depth without obscuring controls or text.
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      height * 0.15,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.68,
    );
    vignette.addColorStop(0, "rgba(2,18,34,0)");
    vignette.addColorStop(1, "rgba(2,18,34,.29)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    return { ...metrics };
  }

  function dispose() {
    disposed = true;
    lastArgs = null;
    faces = [];
  }
  resize();
  return { render, setView, resize, dispose, getMetrics: () => ({ ...metrics }) };
}
