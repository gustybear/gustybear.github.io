/**
 * Generic freestyle kinematics. These trajectories animate a plausible stroke;
 * they are not motion capture or a personalized biomechanical measurement.
 * +X is forward, +Y is up, +Z is the swimmer's right side.
 */
import { instantSignals, normalizeSettings } from "./model.js?v=1.1";

const TAU = 2 * Math.PI;
const mod = (x) => ((x % 1) + 1) % 1;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, s) => a.map((x) => x * s);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const length = (a) => Math.hypot(...a);
const unit = (a) => mul(a, 1 / Math.max(1e-10, length(a)));
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const rx = (p, r) => [
  p[0],
  p[1] * Math.cos(r) - p[2] * Math.sin(r),
  p[1] * Math.sin(r) + p[2] * Math.cos(r),
];

export const SEGMENTS = Object.freeze({
  upperArm: 0.29,
  forearm: 0.3,
  hand: 0.155,
  thigh: 0.41,
  shin: 0.39,
  foot: 0.18,
});

// One continuous cycle: extension/catch, pull, push to hip, exit, relaxed
// elbow-led recovery, forward entry. The knots are retimed around pullDuty.
// Each row is [phase fraction in its section, wrist, elbow pole, finger aim].
const PULL = [
  [0.0, [0.56, -0.025, 0.025], [0.0, 0.6, 0.8], [1.0, -0.1, 0]],
  [0.19, [0.445, -0.195, 0.045], [0.12, 0.85, 0.65], [0.35, -0.94, 0]],
  [0.46, [0.135, -0.39, 0.06], [0.22, 0.95, 0.48], [0.0, -1.0, 0]],
  [0.75, [-0.19, -0.34, 0.07], [0.1, 0.8, 0.65], [-0.55, -0.83, 0]],
  [1.0, [-0.495, -0.1, 0.07], [0.0, 0.85, 0.75], [-0.98, -0.15, 0]],
];
const RECOVERY = [
  [0.13, [-0.465, 0.01, 0.13], [0.0, 1.0, 0.95], [-0.7, -0.7, 0]],
  [0.38, [-0.17, 0.105, 0.235], [0.0, 1.0, 0.9], [-0.18, -0.98, 0]],
  [0.68, [0.205, 0.145, 0.19], [0.02, 1.0, 0.8], [0.4, -0.92, 0]],
  [0.88, [0.475, 0.05, 0.065], [0.0, 0.7, 0.7], [0.96, -0.28, 0]],
];

function knots(duty) {
  return [
    ...PULL.map(([p, wrist, pole, fingers]) => ({
      t: p * duty,
      value: [...wrist, ...pole, ...fingers],
    })),
    ...RECOVERY.map(([p, wrist, pole, fingers]) => ({
      t: duty + p * (1 - duty),
      value: [...wrist, ...pole, ...fingers],
    })),
  ];
}

// Periodic cubic Hermite interpolation, with one shared derivative at every
// knot (including the cycle seam). Neither hand speed nor elbow pole jumps.
function periodicCurve(keys, phase) {
  const q = mod(phase),
    n = keys.length;
  let i = n - 1;
  for (let k = 0; k < n - 1; k++)
    if (q < keys[k + 1].t) {
      i = k;
      break;
    }
  const j = (i + 1) % n;
  const t0 = keys[i].t,
    t1 = j === 0 ? 1 : keys[j].t;
  const span = t1 - t0,
    u = (q - t0) / span;
  const tangent = (k) => {
    const prev = (k + n - 1) % n,
      next = (k + 1) % n;
    const before = keys[prev].t - (prev > k ? 1 : 0);
    const after = keys[next].t + (next < k ? 1 : 0);
    return mul(sub(keys[next].value, keys[prev].value), 0.8 / (after - before));
  };
  const m0 = tangent(i),
    m1 = tangent(j);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1,
    h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2,
    h11 = u ** 3 - u ** 2;
  return keys[i].value.map(
    (v, k) => h00 * v + h10 * span * m0[k] + h01 * keys[j].value[k] + h11 * span * m1[k],
  );
}

function solveArm(shoulder, requestedWrist, pole) {
  const delta = sub(requestedWrist, shoulder);
  const axis = unit(delta);
  const reach = Math.min(0.582, Math.max(0.08, length(delta)));
  const wrist = add(shoulder, mul(axis, reach));
  const { upperArm: a, forearm: b } = SEGMENTS;
  const along = (a * a - b * b + reach * reach) / (2 * reach);
  const height = Math.sqrt(Math.max(0, a * a - along * along));
  const bend = unit(sub(pole, mul(axis, dot(pole, axis))));
  return { wrist, elbow: add(add(shoulder, mul(axis, along)), mul(bend, height)) };
}

export function swimmerPose(time, input = {}) {
  const s = normalizeSettings(input);
  const t = Number.isFinite(Number(time)) ? Number(time) : 0;
  const signals = instantSignals(t, s);
  const cycles = (t * s.strokeRate) / 120;
  const phase = mod(cycles);
  // A shoulder rises through the finish and early recovery. Pelvis follows
  // with less rotation and a small lag, avoiding a rigid rotating cylinder.
  const roll = 0.4 * Math.cos(TAU * (phase - s.pullDuty - 0.08));
  const hipRoll = 0.17 * Math.cos(TAU * (phase - s.pullDuty - 0.125));
  const origin = [0, -0.085, 0];
  const bodyAt = (p) => add(rx(p, roll), origin);
  const hipAt = (p) => add(rx(p, hipRoll), origin);
  const breathSign = signals.breathSide === "right" ? 1 : -1;
  const headRoll = roll - breathSign * 1.0 * signals.breath;
  const pose = {
    roll,
    hipRoll,
    headRoll,
    thorax: bodyAt([0.035, 0, 0]),
    pelvis: hipAt([-0.32, -0.005, 0]),
    neck: bodyAt([0.4, 0.003, 0]),
    head: bodyAt([0.575, 0.025, 0]),
    arms: {},
    legs: {},
    signals,
  };
  const keys = knots(s.pullDuty);
  for (const side of [-1, 1]) {
    const name = side === 1 ? "right" : "left";
    const q = side === 1 ? signals.rightArmPhase : signals.leftArmPhase;
    const values = periodicCurve(keys, q);
    const shoulder = bodyAt([0.3, 0.01, side * 0.165]);
    const localWrist = [values[0], values[1], side * values[2]];
    const pole = rx([values[3], values[4], side * values[5]], roll);
    const { elbow, wrist } = solveArm(shoulder, add(shoulder, rx(localWrist, roll)), pole);
    const forearm = unit(sub(wrist, elbow));
    const aim = rx([values[6], values[7], side * values[8]], roll);
    // A relaxed wrist bends modestly relative to the forearm, rather than a
    // rigid stick or an independent hand rotation disconnected from the limb.
    const fingerDirection = unit(add(mul(forearm, 0.68), mul(unit(aim), 0.32)));
    const palmNormal = unit(cross(fingerDirection, rx([0, 0, 1], roll)));
    pose.arms[name] = {
      shoulder,
      elbow,
      wrist,
      fingertip: add(wrist, mul(fingerDirection, SEGMENTS.hand)),
      palmNormal,
      phase: q,
    };

    // A downbeat starts with the hip moving down while the lower leg lags.
    // Flexion rises then releases through that downbeat. The return is much
    // straighter; the knee never bends through its anatomical extension limit.
    const kickPhase = mod(
      ((cycles - s.kickPhase / 360) * s.kickBeats) / 2 + (side === 1 ? 0 : 0.5),
    );
    const k = TAU * kickPhase;
    const thighAngle = 0.125 * Math.cos(k) - 0.012;
    const flexion = 0.025 + 0.29 * Math.max(0, Math.sin(k)) ** 2;
    const shinAngle = thighAngle + flexion;
    const hip = hipAt([-0.35, -0.005, side * 0.082]);
    const knee = add(
      hip,
      rx(
        [-SEGMENTS.thigh * Math.cos(thighAngle), SEGMENTS.thigh * Math.sin(thighAngle), 0],
        hipRoll,
      ),
    );
    const ankle = add(
      knee,
      rx([-SEGMENTS.shin * Math.cos(shinAngle), SEGMENTS.shin * Math.sin(shinAngle), 0], hipRoll),
    );
    const footPitch = shinAngle - 0.08 + 0.045 * Math.sin(k - 0.35);
    const footDirection = rx([-Math.cos(footPitch), Math.sin(footPitch), 0], hipRoll);
    pose.legs[name] = {
      hip,
      knee,
      ankle,
      toe: add(ankle, mul(footDirection, SEGMENTS.foot)),
      footNormal: unit(cross(footDirection, rx([0, 0, 1], hipRoll))),
      phase: kickPhase,
      kneeFlexion: flexion,
    };
  }
  return pose;
}
