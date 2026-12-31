/**
 * Generic freestyle kinematics. These trajectories animate a plausible stroke;
 * they are not motion capture or a personalized biomechanical measurement.
 * +X is forward, +Y is up, +Z is the swimmer's right side.
 */
import { instantSignals, normalizeSettings } from "./model.js?v=1.5";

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
const ry = (p, r) => [
  p[0] * Math.cos(r) + p[2] * Math.sin(r),
  p[1],
  -p[0] * Math.sin(r) + p[2] * Math.cos(r),
];
const smoothStep = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};
const BODY_ORIGIN = [0, -0.085, 0];
// For this generic articulated leg curve, maximum downward toe velocity
// relative to the rotating hip frame is at wave phase .35670965. This lead
// puts it at leg phase .08, coinciding
// with the model's raised-cosine downbeat-force peak (.16 of one beat).
const KICK_WAVE_LEAD = 0.27670965155813393;

export const SEGMENTS = Object.freeze({
  upperArm: 0.29,
  forearm: 0.3,
  hand: 0.19,
  thigh: 0.41,
  shin: 0.39,
  foot: 0.22,
});

// One continuous cycle: extension/catch, pull, push to hip, exit, relaxed
// elbow-led recovery, forward entry. Catch delay and pullDuty independently
// retime the forward extension, propulsive pull and remaining recovery.
// Each row is [phase fraction, wrist, elbow pole, finger aim,
// finger curl in radians, palm rotation about the hand axis].
const PULL = [
  [0.0, [0.56, -0.025, 0.025], [0.0, 0.6, 0.8], [1.0, -0.16, 0], 0.05, 0.05],
  [0.19, [0.445, -0.195, 0.045], [0.12, 0.85, 0.65], [0.22, -0.98, 0], 0.08, 0.0],
  [0.46, [0.135, -0.39, 0.06], [0.22, 0.95, 0.48], [0.0, -1.0, 0], 0.1, 0.0],
  [0.75, [-0.19, -0.34, 0.07], [0.1, 0.8, 0.65], [-0.55, -0.83, 0], 0.12, 0.12],
  [1.0, [-0.495, -0.1, 0.07], [0.0, 0.85, 0.75], [-0.98, -0.15, 0], 0.14, 0.36],
];
const RECOVERY = [
  [0.13, [-0.465, 0.01, 0.13], [0.0, 1.0, 0.95], [-0.7, -0.7, 0], 0.22, 0.55],
  [0.38, [-0.17, 0.105, 0.235], [0.0, 1.0, 0.9], [-0.18, -0.98, 0], 0.34, 0.62],
  [0.68, [0.205, 0.145, 0.19], [0.02, 1.0, 0.8], [0.4, -0.92, 0], 0.28, 0.25],
  [0.88, [0.475, 0.05, 0.065], [0.0, 0.7, 0.7], [0.96, -0.28, 0], 0.1, 0.06],
];

function knots(duty, delay) {
  const first = PULL[0].slice(1).flat();
  const extension = first.slice();
  // A shallow, forward extension precedes the backward pull. The additional
  // reach vanishes smoothly for very short delays, avoiding a fast jab as
  // entry and catch approach the same instant.
  const reach = smoothStep(delay / 0.08);
  extension[0] += 0.012 * reach;
  extension[1] -= 0.005 * reach;
  return [
    ...(delay > 0
      ? [
          { t: 0, value: first },
          { t: 0.45 * delay, value: extension },
        ]
      : []),
    ...PULL.map(([p, wrist, pole, fingers, curl, twist]) => ({
      t: delay + p * duty,
      value: [...wrist, ...pole, ...fingers, curl, twist],
    })),
    ...RECOVERY.map(([p, wrist, pole, fingers, curl, twist]) => ({
      t: delay + duty + p * (1 - delay - duty),
      value: [...wrist, ...pole, ...fingers, curl, twist],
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
  // A shoulder rises through the finish and early recovery. Pelvis follows
  // with less rotation and a small lag, avoiding a rigid rotating cylinder.
  const rotation = (lag) =>
    (Math.cos(TAU * (signals.leftArmPhase - s.leftCatchDelay - s.pullDuty - lag)) -
      Math.cos(TAU * (signals.rightArmPhase - s.rightCatchDelay - s.pullDuty - lag))) /
    2;
  const breathSign = signals.breathSide === "right" ? 1 : -1;
  // A modest extra shoulder turn opens the breathing side; the hips follow
  // gently. The envelope is C1 and does not retime arm strokes or kick events.
  const roll = 0.4 * rotation(0.08) - breathSign * 0.1 * signals.breath;
  const hipRoll = 0.17 * rotation(0.125) - breathSign * 0.03 * signals.breath;
  const origin = BODY_ORIGIN;
  const bodyAt = (p) => add(rx(p, roll), origin);
  const hipAt = (p) => add(rx(p, hipRoll), origin);
  const headRoll = roll - breathSign * 1.0 * signals.breath;
  const pose = {
    roll,
    hipRoll,
    headRoll,
    thorax: bodyAt([0.035, 0, 0]),
    pelvis: hipAt([-0.32, -0.005, 0]),
    neck: bodyAt([0.4, 0.003, 0]),
    head: bodyAt([0.545, 0.018, 0]),
    arms: {},
    legs: {},
    signals,
  };
  for (const side of [-1, 1]) {
    const name = side === 1 ? "right" : "left";
    const q = side === 1 ? signals.rightArmPhase : signals.leftArmPhase;
    const delay = side === 1 ? s.rightCatchDelay : s.leftCatchDelay;
    const keys = knots(s.pullDuty, delay);
    const values = periodicCurve(keys, q);
    const localShoulder = [0.3, 0.01, side * 0.165];
    const shoulder = bodyAt(localShoulder);
    const forwardWeight = smoothStep(values[0] / 0.44);
    // At neutral entry the hand reaches straight ahead of its own shoulder.
    const localWrist = [values[0], values[1], side * (values[2] - 0.025 * forwardWeight)];
    const pole = [values[3], values[4], side * values[5]];
    const solved = solveArm([0, 0, 0], localWrist, pole);
    const forearm = unit(sub(solved.wrist, solved.elbow));
    const aim = [values[6], values[7], side * values[8]];
    // A relaxed wrist bends modestly relative to the forearm, rather than a
    // rigid stick or an independent hand rotation disconnected from the limb.
    const rawFinger = unit(add(mul(forearm, 0.55), mul(unit(aim), 0.45)));
    // Fingers align with the forward reach at entry, then follow the relaxed
    // forearm through the pull and recovery. This is body-relative rather than
    // a world-Z clamp, so torso roll does not spuriously alter the hand path.
    const fingerZ = rawFinger[2] * (1 - forwardWeight);
    const xyScale = Math.sqrt((1 - fingerZ * fingerZ) / (rawFinger[0] ** 2 + rawFinger[1] ** 2));
    const fingerDirection = [rawFinger[0] * xyScale, rawFinger[1] * xyScale, fingerZ];
    const baseNormal = unit(cross(fingerDirection, [0, 0, 1]));
    // Palm turns out of the water at release, then returns before entry. The
    // normal always denotes the palmar surface, never an unsigned plane axis.
    const twist = side * values[10];
    const localPalmNormal = unit(
      add(
        mul(baseNormal, Math.cos(twist)),
        mul(cross(fingerDirection, baseNormal), Math.sin(twist)),
      ),
    );
    // This is a horizontal heading of the forward reach/catch about the
    // shoulder, not elbow flexion. Positive angles converge toward the midline;
    // negative angles spread outward. Smoothly release the yaw at the hip
    // finish. Rotate the complete articulated arm to preserve all lengths.
    const heading = side * (((s.handPathAngle ?? 0) * Math.PI) / 180) * forwardWeight;
    const pointAt = (point) => bodyAt(add(localShoulder, ry(point, heading)));
    const elbow = pointAt(solved.elbow);
    const wrist = pointAt(solved.wrist);
    const fingertip = pointAt(add(solved.wrist, mul(fingerDirection, SEGMENTS.hand)));
    const palmNormal = rx(ry(localPalmNormal, heading), roll);
    pose.arms[name] = {
      shoulder,
      elbow,
      wrist,
      fingertip,
      palmNormal,
      fingerCurl: values[9],
      phase: q,
      stage: side === 1 ? signals.rightStage : signals.leftStage,
    };

    // The hip initiates the wave before the propulsive foot downbeat. This
    // phase lead aligns the visible toe descent with the model's assumed kick
    // pulse; it is not a force trace fitted to an athlete. Flexion then releases
    // into a straighter upbeat, without hyperextending the knee.
    const kickPhase = side === 1 ? signals.rightKickPhase : signals.leftKickPhase;
    const wavePhase = mod(kickPhase + KICK_WAVE_LEAD);
    const k = TAU * wavePhase;
    const thighAngle = 0.135 * Math.cos(k) - 0.012;
    const flexion = 0.025 + 0.25 * Math.max(0, Math.sin(k)) ** 2;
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
    const footPitch = shinAngle - 0.105 + 0.055 * Math.sin(k - 0.38);
    const footDirection = rx([-Math.cos(footPitch), Math.sin(footPitch), 0], hipRoll);
    pose.legs[name] = {
      hip,
      knee,
      ankle,
      toe: add(ankle, mul(footDirection, SEGMENTS.foot)),
      footNormal: unit(cross(footDirection, rx([0, 0, 1], hipRoll))),
      phase: kickPhase,
      wavePhase,
      kneeFlexion: flexion,
    };
  }
  return pose;
}

/**
 * Geometric feedback only; this does not modify thrust, drag or speed.
 * entrySpacing is signed metres between right and left fingertips when each
 * hand is at its own entry phase, expressed in the torso frame. Negative means
 * that those entry paths have crossed. crossesMidline also checks the forward
 * underwater path throughout the pull, not only its initial entry.
 */
export function handPathMetrics(input = {}) {
  const settings = normalizeSettings(input);
  const period = 120 / settings.strokeRate;
  const inBody = (pose, point) => rx(sub(point, BODY_ORIGIN), -pose.roll);
  const leftEntry = swimmerPose(0, settings);
  const rightEntryOffset = instantSignals(0, settings).rightEntryOffset;
  const rightEntry = swimmerPose(period * rightEntryOffset, settings);
  const leftZ = inBody(leftEntry, leftEntry.arms.left.fingertip)[2];
  const rightZ = inBody(rightEntry, rightEntry.arms.right.fingertip)[2];
  let crossesMidline = false;
  for (const name of ["left", "right"])
    for (let i = 0; i <= 120 && !crossesMidline; i++) {
      const delay = name === "left" ? settings.leftCatchDelay : settings.rightCatchDelay;
      const offset = name === "left" ? 0 : rightEntryOffset;
      const q = offset + ((delay + settings.pullDuty) * i) / 120;
      const pose = swimmerPose(period * q, settings);
      const tip = inBody(pose, pose.arms[name].fingertip);
      // Mixed coordination can retime each trajectory differently. Check both
      // complete forward underwater paths in the torso frame.
      if (tip[0] >= 0.3 && (name === "left" ? tip[2] : -tip[2]) > 1e-6) crossesMidline = true;
    }
  return {
    angle: settings.handPathAngle ?? 0,
    entrySpacing: rightZ - leftZ,
    crossesMidline,
  };
}
