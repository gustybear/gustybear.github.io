/**
 * SwimCoach AI: an illustrative one-dimensional rhythm model, not CFD.
 *
 * m_eff dv/dt = F_arm(t) + F_kick(t) - drag * v^2; dx/dt = v.
 * Coefficients and pulse shapes below are assumptions, not fitted measurements.
 * Breath timing is an animation signal only. There is no oxygen, fatigue,
 * internal limb-work, physiology, body-roll, or turn/push-off model.
 *
 * Individual arm strokes/minute is deliberately different from full cycles/min.
 * A kick beat is one downbeat; 2/4/6 beats occur in one left-right arm cycle.
 */

export const MODEL_VERSION = "1.4.0";

export const SOURCES = Object.freeze([
  Object.freeze({
    title: "Gatta et al. (2015): frontal area, drag, energetics and speed",
    url: "https://doi.org/10.1016/j.humov.2014.06.010",
    relevance: "Quadratic drag approximation; no participant-specific coefficients are imported.",
  }),
  Object.freeze({
    title: "Morris et al. (2017): pull, kick and whole-body metabolic cost",
    url: "https://doi.org/10.1123/ijspp.2016-0322",
    relevance: "Mechanical propulsion and metabolic cost are different quantities.",
  }),
  Object.freeze({
    title: "Seifert et al. (2005): breathing and arm coordination",
    url: "https://doi.org/10.1016/j.humov.2005.05.003",
    relevance: "Breathing effects depend on the swimmer; no universal penalty is assumed.",
  }),
]);

export const DEFAULTS = Object.freeze({
  strokeRate: 60,
  kickBeats: 4,
  armKickOffset: 0,
  breathEvery: 3,
  breathSide: "right",
  pullDuty: 0.45,
  leftCatchDelay: 0.25,
  rightCatchDelay: 0.25,
  peakGap: 0.5,
  handPathAngle: 0,
  mass: 60,
  drag: 30,
  armImpulse: 60,
  kickImpulse: 4,
});

// Illustrative hand-position coordination examples, not athlete presets.
// Front/middle/rear describe the other hand at entry, whereas IdC below
// measures the timing gap/overlap between the propulsive intervals.
export const COORDINATION_PRESETS = Object.freeze({
  front: Object.freeze({
    pullDuty: 0.38,
    leftCatchDelay: 0.44,
    rightCatchDelay: 0.44,
    peakGap: 0.5,
  }),
  middle: Object.freeze({
    pullDuty: 0.45,
    leftCatchDelay: 0.25,
    rightCatchDelay: 0.25,
    peakGap: 0.5,
  }),
  rear: Object.freeze({ pullDuty: 0.56, leftCatchDelay: 0, rightCatchDelay: 0, peakGap: 0.5 }),
  mixedLeft: Object.freeze({
    pullDuty: 0.38,
    leftCatchDelay: 0.44,
    rightCatchDelay: 0.29,
    peakGap: 0.35,
  }),
  mixedRight: Object.freeze({
    pullDuty: 0.38,
    leftCatchDelay: 0.29,
    rightCatchDelay: 0.44,
    peakGap: 0.65,
  }),
});

const TAU = 2 * Math.PI;
const KICK_DUTY = 0.32;
const MEASUREMENT_CYCLES = 12;
const INTEGRATION_HZ = 240;
const DISPLAY_HZ = 30;

const mod = (value, divisor = 1) => ((value % divisor) + divisor) % divisor;
const bounded = (value, fallback, min, max) => {
  // Empty fields, nulls and non-finite input should not silently become zero.
  if (value === "" || value === null || typeof value === "boolean") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};
const option = (value, allowed, fallback) =>
  allowed.includes(Number(value)) ? Number(value) : fallback;

/** One signed nearest same-side kick offset, in fractions of a full cycle. */
export function kickOffsetBounds(input = {}) {
  const beats = option(input?.kickBeats, [2, 4, 6], DEFAULTS.kickBeats);
  return { min: -1 / beats, max: 1 / beats };
}

function nearestKickOffset(value, sameSidePeriod) {
  const half = sameSidePeriod / 2;
  const wrapped = mod(value + half, sameSidePeriod) - half;
  // At an exact half-period there are two equally near kicks. Keep a positive
  // input positive, so a slider's +limit does not read back as its -limit.
  return Math.abs(wrapped + half) < 1e-12 && value > 0 ? half : wrapped;
}

/** Maximum entry-to-pull delay, leaving at least 15% of a cycle for recovery. */
export function maxCatchDelay(input = {}) {
  const duty = bounded(input?.pullDuty, DEFAULTS.pullDuty, 0.3, 0.65);
  return Math.min(0.45, 0.85 - duty);
}

export function normalizeSettings(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const delayMax = maxCatchDelay(source);
  const settings = {
    strokeRate: bounded(source.strokeRate, DEFAULTS.strokeRate, 30, 100),
    kickBeats: option(source.kickBeats, [2, 4, 6], DEFAULTS.kickBeats),
    breathEvery: option(source.breathEvery, [2, 3, 4], DEFAULTS.breathEvery),
    breathSide: source.breathSide === "left" ? "left" : "right",
    pullDuty: bounded(source.pullDuty, DEFAULTS.pullDuty, 0.3, 0.65),
    leftCatchDelay: bounded(
      source.leftCatchDelay,
      Math.min(DEFAULTS.leftCatchDelay, delayMax),
      0,
      delayMax,
    ),
    rightCatchDelay: bounded(
      source.rightCatchDelay,
      Math.min(DEFAULTS.rightCatchDelay, delayMax),
      0,
      delayMax,
    ),
    peakGap: bounded(source.peakGap, DEFAULTS.peakGap, 0.15, 0.85),
    handPathAngle: bounded(source.handPathAngle, DEFAULTS.handPathAngle, -15, 30),
    mass: bounded(source.mass, DEFAULTS.mass, 35, 100),
    drag: bounded(source.drag, DEFAULTS.drag, 15, 70),
    armImpulse: bounded(source.armImpulse, DEFAULTS.armImpulse, 30, 100),
    kickImpulse: bounded(source.kickImpulse, DEFAULTS.kickImpulse, 0, 12),
  };
  const bounds = kickOffsetBounds(settings);
  settings.armKickOffset = bounded(
    source.armKickOffset,
    DEFAULTS.armKickOffset,
    bounds.min,
    bounds.max,
  );
  // Old shared links used absolute kick phase in degrees. Convert only when
  // the new explicit offset is absent, preserving the old alternating force
  // schedule. New links serialize the arm-relative offset alone.
  if (
    source.armKickOffset === undefined &&
    source.kickPhase !== undefined &&
    source.kickPhase !== "" &&
    source.kickPhase !== null &&
    typeof source.kickPhase !== "boolean" &&
    Number.isFinite(Number(source.kickPhase))
  ) {
    const legacyStart = bounded(source.kickPhase, 0, 0, 360) / 360;
    const leftArmPeak = settings.leftCatchDelay + settings.pullDuty / 2;
    settings.armKickOffset = nearestKickOffset(
      legacyStart + (1 + KICK_DUTY / 2) / settings.kickBeats - leftArmPeak,
      2 / settings.kickBeats,
    );
  }
  return settings;
}

function kickStartPhase(settings) {
  // A right downbeat is followed by a left downbeat. Its raised-cosine pulse
  // peaks KICK_DUTY/2 of one beat after onset. Anchor that left peak to the
  // left arm peak plus the signed requested offset.
  return mod(
    settings.leftCatchDelay +
      settings.pullDuty / 2 +
      settings.armKickOffset -
      (1 + KICK_DUTY / 2) / settings.kickBeats,
  );
}

/**
 * Positive offsets mean the foot peak follows the same-side arm force peak;
 * negative offsets mean it leads. Peaks are normalized cycle phases, offsets
 * and sameSidePeriod are full-cycle fractions, and leftMs/rightMs are ms.
 * Only the left pair is directly controlled: a single alternating kick clock
 * cannot in general align both pairs, particularly for four-beat/mixed timing.
 */
export function kickCoordinationMetrics(input = {}) {
  const s = normalizeSettings(input);
  const sameSidePeriod = 2 / s.kickBeats;
  const leftArmPeak = mod(s.leftCatchDelay + s.pullDuty / 2);
  const rightArmPeak = mod(leftArmPeak + s.peakGap);
  const leftOffset = s.armKickOffset;
  const leftFootPeak = mod(leftArmPeak + leftOffset);
  const rightOffset = nearestKickOffset(
    leftFootPeak + 1 / s.kickBeats - rightArmPeak,
    sameSidePeriod,
  );
  const rightFootPeak = mod(rightArmPeak + rightOffset);
  const cycleMs = 120000 / s.strokeRate;
  return {
    leftOffset,
    rightOffset,
    leftMs: leftOffset * cycleMs,
    rightMs: rightOffset * cycleMs,
    leftArmPeak,
    rightArmPeak,
    leftFootPeak,
    rightFootPeak,
    sameSidePeriod,
  };
}

/**
 * All values are fractions of a full left-right cycle. A signed handoff is
 * positive when the outgoing arm still propels as the incoming arm starts;
 * negative when a gap separates them. peakGap is the right force peak's
 * forward circular separation from the left peak. Equal pulse widths make
 * this also the separation of propulsive onsets.
 * gapFraction and overlapFraction measure the union of zero-arm and two-arm
 * propulsion intervals respectively, including intervals crossing the seam.
 */
export function coordinationMetrics(input = {}) {
  const s = normalizeSettings(input);
  const leftToRight = s.pullDuty - s.peakGap;
  const rightToLeft = s.pullDuty - (1 - s.peakGap);
  return {
    leftToRight,
    rightToLeft,
    idc: (leftToRight + rightToLeft) / 2,
    gapFraction: Math.max(0, -leftToRight) + Math.max(0, -rightToLeft),
    overlapFraction: Math.max(0, leftToRight) + Math.max(0, rightToLeft),
    rightEntryOffset: mod(s.peakGap + s.leftCatchDelay - s.rightCatchDelay),
  };
}

// Smooth raised-cosine pulse. Its time integral is exactly impulse, independent
// of pulse duration. Shorter pulls increase peak force, not impulse per stroke.
function pulse(phase, duty, period, impulse) {
  if (phase >= duty || impulse === 0) return 0;
  return (impulse * (1 - Math.cos((TAU * phase) / duty))) / (duty * period);
}

function forces(time, settings, period) {
  const cyclePhase = mod(time / period);
  const left = pulse(
    mod(cyclePhase - settings.leftCatchDelay),
    settings.pullDuty,
    period,
    settings.armImpulse,
  );
  const right = pulse(
    mod(cyclePhase - settings.leftCatchDelay - settings.peakGap),
    settings.pullDuty,
    period,
    settings.armImpulse,
  );
  const rightKickPhase = mod(((cyclePhase - kickStartPhase(settings)) * settings.kickBeats) / 2);
  const leftKickPhase = mod(rightKickPhase + 0.5);
  const legPeriod = (period * 2) / settings.kickBeats;
  const leftKickForce = pulse(leftKickPhase, KICK_DUTY / 2, legPeriod, settings.kickImpulse);
  const rightKickForce = pulse(rightKickPhase, KICK_DUTY / 2, legPeriod, settings.kickImpulse);
  const kick = leftKickForce + rightKickForce;
  return {
    leftArmForce: left,
    rightArmForce: right,
    leftKickForce,
    rightKickForce,
    arm: left + right,
    kick,
    total: left + right + kick,
  };
}

function armStage(phase, delay, duty) {
  return phase < delay ? "entry" : phase < delay + duty ? "pull" : "recovery";
}

function breathing(cycles, settings, rightEntryOffset) {
  const firstStroke = settings.breathSide === "right" ? 1 : 0;
  const entryIndex = Math.floor((2 * cycles - firstStroke) / settings.breathEvery);
  let breath = 0;
  let breathSide = settings.breathSide;
  // Schedule by the breathing arm's entry index, then use that arm's actual
  // pull finish. With mixed timing, alternating breaths are not equally spaced
  // in time. Each envelope is C1 and closes before the next breath can open.
  for (let index = entryIndex - 2; index <= entryIndex + 1; index++) {
    const stroke = firstStroke + index * settings.breathEvery;
    const side = mod(stroke, 2) === 1 ? "right" : "left";
    const delay = side === "left" ? settings.leftCatchDelay : settings.rightCatchDelay;
    const entry = Math.floor(stroke / 2) + (side === "right" ? rightEntryOffset : 0);
    const onset = entry + delay + 0.45 * settings.pullDuty;
    const peak = entry + delay + settings.pullDuty;
    const end = peak + 0.55 * (1 - delay - settings.pullDuty);
    if (cycles < onset || cycles >= end) continue;
    const amplitude =
      cycles <= peak
        ? (1 - Math.cos((Math.PI * (cycles - onset)) / (peak - onset))) / 2
        : (1 + Math.cos((Math.PI * (cycles - peak)) / (end - peak))) / 2;
    if (amplitude >= breath) {
      breath = amplitude;
      breathSide = side;
    }
  }
  return { breath, breathSide };
}

function signals(time, settings, period) {
  const force = forces(time, settings, period);
  const cyclePhase = mod(time / period);
  const rightEntryOffset = mod(
    settings.peakGap + settings.leftCatchDelay - settings.rightCatchDelay,
  );
  const leftArmPhase = cyclePhase;
  const rightArmPhase = mod(cyclePhase - rightEntryOffset);
  const kickStart = kickStartPhase(settings);
  const rightKickPhase = mod(((cyclePhase - kickStart) * settings.kickBeats) / 2);
  return {
    ...force,
    ...breathing(time / period, settings, rightEntryOffset),
    cyclePhase,
    rightEntryOffset,
    leftArmPhase,
    rightArmPhase,
    leftPropulsionPhase: mod(leftArmPhase - settings.leftCatchDelay),
    rightPropulsionPhase: mod(rightArmPhase - settings.rightCatchDelay),
    leftStage: armStage(leftArmPhase, settings.leftCatchDelay, settings.pullDuty),
    rightStage: armStage(rightArmPhase, settings.rightCatchDelay, settings.pullDuty),
    kickStartPhase: kickStart,
    leftKickPhase: mod(rightKickPhase + 0.5),
    rightKickPhase,
    kickPhase: mod((cyclePhase - kickStart) * settings.kickBeats),
  };
}

/**
 * Forces in newtons; phases and breath amplitude in [0, 1]. Each left/right
 * kick phase is a complete same-leg cycle; its force pulse occupies [0,.16)
 * and peaks at .08. Aggregate kickPhase instead tracks successive downbeats.
 */
export function instantSignals(time, input = DEFAULTS) {
  const settings = normalizeSettings(input);
  const safeTime = Number.isFinite(Number(time)) ? Number(time) : 0;
  return signals(safeTime, settings, 120 / settings.strokeRate);
}

/**
 * Deterministic steady-rhythm integration. Measurements span 12 full cycles:
 * an integer number of breathing periods (including alternating sides) for
 * every supported setting. Fixed windowing also keeps breathing-only edits
 * exactly invariant in the numerical dynamics and reported metrics.
 *
 * Returns speedCV as a fraction, pace25 in seconds, distancePerCycle in metres,
 * dragPower in mechanical watts. Drag power is not metabolic effort or calories.
 */
export function simulate(input = DEFAULTS) {
  const settings = normalizeSettings(input);
  const period = 120 / settings.strokeRate;
  const stepsPerCycle = Math.ceil(period * INTEGRATION_HZ);
  const dt = period / stepsPerCycle;
  const warmupCycles = Math.max(12, Math.ceil(40 / period));
  const warmupSteps = warmupCycles * stepsPerCycle;
  const measurementSteps = MEASUREMENT_CYCLES * stepsPerCycle;
  const measurementSeconds = MEASUREMENT_CYCLES * period;
  const warmupSeconds = warmupCycles * period;
  const sampleStride = Math.max(1, Math.round(1 / (DISPLAY_HZ * dt)));
  const sampleInterval = dt * sampleStride;

  let v = 0;
  let distance = 0;
  let speedSquaredIntegral = 0;
  let dragEnergy = 0;
  const samples = [];
  const acceleration = (velocity, force) =>
    (force - settings.drag * velocity * velocity) / settings.mass;

  for (let step = 0; step <= warmupSteps + measurementSteps; step++) {
    // The force pattern repeats each full cycle. Evaluating a bounded phase
    // avoids accumulating floating-point phase drift over long warmups.
    const phaseTime = (step % stepsPerCycle) * dt;
    const measuring = step >= warmupSteps;
    const measurementStep = step - warmupSteps;
    if (
      measuring &&
      (measurementStep % sampleStride === 0 || measurementStep === measurementSteps)
    ) {
      const t = measurementStep * dt;
      const value = signals(t, settings, period);
      samples.push({ t, v, arm: value.arm, kick: value.kick, breath: value.breath });
    }
    if (step === warmupSteps + measurementSteps) break;

    // Classical RK4, integrating distance, v^2 and drag work with the same
    // stage velocities. dt <= 1/240 s throughout the supported range.
    const f1 = forces(phaseTime, settings, period).total;
    const f2 = forces(phaseTime + dt / 2, settings, period).total;
    const f4 = forces(phaseTime + dt, settings, period).total;
    const v1 = v;
    const a1 = acceleration(v1, f1);
    const v2 = v + (a1 * dt) / 2;
    const a2 = acceleration(v2, f2);
    const v3 = v + (a2 * dt) / 2;
    const a3 = acceleration(v3, f2);
    const v4 = v + a3 * dt;
    const a4 = acceleration(v4, f4);

    if (measuring) {
      distance += (dt * (v1 + 2 * v2 + 2 * v3 + v4)) / 6;
      speedSquaredIntegral += (dt * (v1 ** 2 + 2 * v2 ** 2 + 2 * v3 ** 2 + v4 ** 2)) / 6;
      dragEnergy += (settings.drag * dt * (v1 ** 3 + 2 * v2 ** 3 + 2 * v3 ** 3 + v4 ** 3)) / 6;
    }
    v = Math.max(0, v + (dt * (a1 + 2 * a2 + 2 * a3 + a4)) / 6);
  }

  const meanSpeed = distance / measurementSeconds;
  const variance = Math.max(0, speedSquaredIntegral / measurementSeconds - meanSpeed ** 2);
  const metrics = {
    meanSpeed,
    pace25: 25 / meanSpeed,
    distancePerCycle: meanSpeed * period,
    speedCV: Math.sqrt(variance) / meanSpeed,
    dragPower: dragEnergy / measurementSeconds,
  };

  return { settings, metrics, samples, measurementSeconds, warmupSeconds, sampleInterval };
}
