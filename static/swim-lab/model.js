/**
 * SwimCoach AI: an illustrative one-dimensional rhythm model, not CFD.
 *
 * m_eff dv/dt = F_arm(t) + F_kick(t) - drag * v^2; dx/dt = v.
 * Coefficients and pulse shapes below are assumptions, not fitted measurements.
 * Breathing can select the asymmetric four-beat schedule, but carries no
 * physiological penalty. There is no oxygen, fatigue, internal limb-work,
 * physiology, body-roll dynamics, or turn/push-off model.
 *
 * Individual arm strokes/minute is deliberately different from full cycles/min.
 * A kick beat is one downbeat; 2/4/6 beats occur in one left-right arm cycle.
 */

export const MODEL_VERSION = "1.5.0";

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
  fourBeatPattern: "breathing",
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

/** Global kick shift bounds, in full cycles; unequal four-beat keeps extras inside their arm interval. */
export function kickOffsetBounds(input = {}) {
  const beats = option(input?.kickBeats, [2, 4, 6], DEFAULTS.kickBeats);
  const pattern = ["breathing", "3+1", "1+3", "even"].includes(input?.fourBeatPattern)
    ? input.fourBeatPattern
    : DEFAULTS.fourBeatPattern;
  const gap = bounded(input?.peakGap, DEFAULTS.peakGap, 0.15, 0.85);
  const limit = beats === 4 && pattern !== "even" ? Math.min(gap, 1 - gap) / 6 : 1 / beats;
  return { min: -limit, max: limit };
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
    fourBeatPattern: ["breathing", "3+1", "1+3", "even"].includes(source.fourBeatPattern)
      ? source.fourBeatPattern
      : DEFAULTS.fourBeatPattern,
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
  if (source.fourBeatPattern === undefined && source.kickPhase !== undefined)
    settings.fourBeatPattern = "even";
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
    if (source.fourBeatPattern === undefined) settings.fourBeatPattern = "even";
    const legacyStart = bounded(source.kickPhase, 0, 0, 360) / 360;
    const leftArmPeak = settings.leftCatchDelay + settings.pullDuty / 2;
    settings.armKickOffset = nearestKickOffset(
      legacyStart + (1 + KICK_DUTY / 2) / settings.kickBeats - leftArmPeak,
      2 / settings.kickBeats,
    );
  }
  const finalBounds = kickOffsetBounds(settings);
  settings.armKickOffset = Math.min(
    finalBounds.max,
    Math.max(finalBounds.min, settings.armKickOffset),
  );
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

const unevenFour = (s) => s.kickBeats === 4 && s.fourBeatPattern !== "even";
const scheduleCache = new WeakMap();
// Latch the most recent scheduled breathing finish before the cycle window
// ends: use a breath within this window, otherwise retain the prior side.
function patternFor(s, cycleIndex) {
  if (s.fourBeatPattern !== "breathing")
    return {
      side: s.fourBeatPattern === "1+3" ? "right" : "left",
      pattern: s.fourBeatPattern,
      cycleIndex,
    };
  const end = cycleIndex + s.leftCatchDelay + s.pullDuty / 2 + 1;
  const first = s.breathSide === "right" ? 1 : 0;
  const entryOffset = mod(s.peakGap + s.leftCatchDelay - s.rightCatchDelay);
  const estimate = Math.floor((2 * end - first) / s.breathEvery);
  let last = -Infinity,
    side = s.breathSide;
  for (let index = estimate - 3; index <= estimate + 1; index++) {
    const stroke = first + index * s.breathEvery;
    const candidate = mod(stroke, 2) === 1 ? "right" : "left";
    const entry = Math.floor(stroke / 2) + (candidate === "right" ? entryOffset : 0);
    const finish = entry + s[`${candidate}CatchDelay`] + s.pullDuty;
    if (finish < end - 1e-10 && finish > last) {
      last = finish;
      side = candidate;
    }
  }
  return { side, pattern: side === "left" ? "3+1" : "1+3", cycleIndex, breathFinish: last };
}
/** cycleIndex identifies [left arm peak + index, next left arm peak). */
export function kickPatternForCycle(input = {}, cycleIndex = 0) {
  const s = normalizeSettings(input);
  return patternFor(s, Number.isFinite(Number(cycleIndex)) ? Math.floor(Number(cycleIndex)) : 0);
}
function scheduleFor(s, cycleIndex = 0) {
  let cache = scheduleCache.get(s);
  if (!cache) {
    cache = new Map();
    scheduleCache.set(s, cache);
  }
  if (cache.has(cycleIndex)) return cache.get(cycleIndex);
  const left = cycleIndex + s.leftCatchDelay + s.pullDuty / 2 + s.armKickOffset;
  const q = s.peakGap,
    pattern = patternFor(s, cycleIndex).pattern;
  let events;
  if (unevenFour(s)) {
    const relative =
      pattern === "3+1"
        ? [0, q / 3, (2 * q) / 3, q]
        : [0, q, q + (1 - q) / 3, q + (2 * (1 - q)) / 3];
    events = relative.map((r, i) => ({
      side: i % 2 ? "right" : "left",
      peak: mod(left + r),
      absolutePeak: left + r,
      anchor: i === 0 || (pattern === "3+1" ? i === 3 : i === 1),
      sourceCycle: cycleIndex,
    }));
    for (let i = 0; i < events.length; i++) {
      const prior = mod(relative[i] - relative[mod(i - 1, 4)]),
        next = mod(relative[(i + 1) % 4] - relative[i]);
      events[i].width = KICK_DUTY * Math.min(prior, next);
    }
  } else
    events = Array.from({ length: s.kickBeats }, (_, i) => ({
      side: i % 2 ? "right" : "left",
      peak: mod(left + i / s.kickBeats),
      absolutePeak: left + i / s.kickBeats,
      width: KICK_DUTY / s.kickBeats,
      anchor: i === 0 || Math.abs(i / s.kickBeats - q) < 1e-10,
      sourceCycle: cycleIndex,
    }));
  cache.set(cycleIndex, events);
  return events;
}
/** Ordered source-cycle downbeats; absolutePeak/width use full-cycle units. */
export function kickEvents(input = {}, cycleIndex = 0) {
  const s = normalizeSettings(input),
    index = Number.isFinite(Number(cycleIndex)) ? Math.floor(Number(cycleIndex)) : 0;
  return scheduleFor(s, index).map((e) => ({ ...e }));
}
/** Actual nearest same-side peak offsets. time is elapsed simulation seconds. */
export function kickCoordinationMetrics(input = {}, time = 0) {
  const s = normalizeSettings(input),
    period = 120 / s.strokeRate;
  const leftArmPeak = mod(s.leftCatchDelay + s.pullDuty / 2),
    rightArmPeak = mod(leftArmPeak + s.peakGap);
  const cycleIndex = Math.floor((Number(time) || 0) / period - leftArmPeak + 1e-10);
  const sameSidePeriod = unevenFour(s) ? null : 2 / s.kickBeats;
  let leftOffset = s.armKickOffset,
    rightOffset = nearestKickOffset(
      mod(leftArmPeak + leftOffset) + 1 / s.kickBeats - rightArmPeak,
      2 / s.kickBeats,
    );
  let leftFootPeak = mod(leftArmPeak + leftOffset),
    rightFootPeak = mod(rightArmPeak + rightOffset);
  if (unevenFour(s)) {
    const events = [cycleIndex - 1, cycleIndex, cycleIndex + 1].flatMap((index) =>
      scheduleFor(s, index),
    );
    const nearest = (side, arm) =>
      events
        .filter((e) => e.side === side)
        .map((e) => ({ ...e, offset: e.absolutePeak - arm }))
        .sort(
          (a, b) => Math.abs(a.offset) - Math.abs(b.offset) || Number(b.anchor) - Number(a.anchor),
        )[0];
    const l = nearest("left", cycleIndex + leftArmPeak),
      r = nearest("right", cycleIndex + leftArmPeak + s.peakGap);
    leftOffset = l.offset;
    rightOffset = r.offset;
    leftFootPeak = l.peak;
    rightFootPeak = r.peak;
  }
  return {
    leftOffset,
    rightOffset,
    leftMs: leftOffset * period * 1000,
    rightMs: rightOffset * period * 1000,
    leftArmPeak,
    rightArmPeak,
    leftFootPeak,
    rightFootPeak,
    sameSidePeriod,
    anchorOffset: s.armKickOffset,
    leftAnchorPeak: mod(leftArmPeak + s.armKickOffset),
    rightAnchorPeak: unevenFour(s) ? mod(rightArmPeak + s.armKickOffset) : null,
    cycleIndex,
    ...patternFor(s, cycleIndex),
  };
}
// C2 phase progression between actual same-leg downbeat events. Long gaps
// have a recovery hold. Uniform 2/6/even retains its original linear clock.
function unequalLegPhase(cycles, events) {
  let index = 0;
  while (index < events.length - 2 && events[index + 1].absolutePeak <= cycles) index++;
  const current = events[index],
    next = events[index + 1];
  const prior = events[Math.max(0, index - 1)],
    after = events[Math.min(events.length - 1, index + 2)];
  const gap = next.absolutePeak - current.absolutePeak;
  const before = index > 0 ? current.absolutePeak - prior.absolutePeak : gap;
  const following = index + 2 < events.length ? after.absolutePeak - next.absolutePeak : gap;
  const out = Math.min(before, gap) / 2,
    into = Math.min(gap, following) / 2,
    elapsed = cycles - current.absolutePeak;
  const ease = (u) => 2 * u - 2 * u ** 3 + u ** 4;
  if (elapsed < out) return mod(0.08 + 0.5 * ease(elapsed / out));
  if (elapsed > gap - into) return mod(0.58 + 0.5 * (1 - ease((gap - elapsed) / into)));
  return 0.58;
}
function kickState(cycles, s, period) {
  const cyclePhase = mod(cycles),
    envelope = (phase, duty) =>
      phase >= 0 && phase < duty ? (1 - Math.cos((TAU * phase) / duty)) / 2 : 0;
  if (!unevenFour(s)) {
    const start = kickStartPhase(s),
      rightKickPhase = mod(((cyclePhase - start) * s.kickBeats) / 2),
      leftKickPhase = mod(rightKickPhase + 0.5),
      legPeriod = (period * 2) / s.kickBeats;
    return {
      leftKickPhase,
      rightKickPhase,
      leftKickForce: pulse(leftKickPhase, KICK_DUTY / 2, legPeriod, s.kickImpulse),
      rightKickForce: pulse(rightKickPhase, KICK_DUTY / 2, legPeriod, s.kickImpulse),
      leftKickEnvelope: envelope(leftKickPhase, KICK_DUTY / 2),
      rightKickEnvelope: envelope(rightKickPhase, KICK_DUTY / 2),
      kickStartPhase: start,
      kickPhase: mod((cyclePhase - start) * s.kickBeats),
    };
  }
  const index = Math.floor(cycles - s.leftCatchDelay - s.pullDuty / 2 - s.armKickOffset);
  const events = [index - 2, index - 1, index, index + 1, index + 2].flatMap((i) =>
    scheduleFor(s, i),
  );
  const result = {
    leftKickPhase: unequalLegPhase(
      cycles,
      events.filter((e) => e.side === "left"),
    ),
    rightKickPhase: unequalLegPhase(
      cycles,
      events.filter((e) => e.side === "right"),
    ),
    leftKickForce: 0,
    rightKickForce: 0,
    leftKickEnvelope: 0,
    rightKickEnvelope: 0,
    kickStartPhase: mod(events[0].absolutePeak - events[0].width / 2),
    kickPhase: 0,
  };
  for (let i = 0; i < events.length; i++) {
    const event = events[i],
      phase = cycles - event.absolutePeak + event.width / 2;
    if (phase >= 0 && phase < event.width) {
      result[`${event.side}KickForce`] += pulse(phase, event.width, period, s.kickImpulse);
      result[`${event.side}KickEnvelope`] = Math.max(
        result[`${event.side}KickEnvelope`],
        envelope(phase, event.width),
      );
    }
    if (event.absolutePeak <= cycles && events[i + 1]?.absolutePeak > cycles)
      result.kickPhase =
        (cycles - event.absolutePeak) / (events[i + 1].absolutePeak - event.absolutePeak);
  }
  return result;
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
  const kicks = kickState(time / period, settings, period);
  const kick = kicks.leftKickForce + kicks.rightKickForce;
  return {
    leftArmForce: left,
    rightArmForce: right,
    ...kicks,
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
  };
}

/**
 * Forces in newtons; phases and breath amplitude in [0, 1]. Each left/right
 * kick phase is a complete same-leg motion cycle, at .08 for each downbeat.
 * Force envelopes use actual event widths independently of motion-phase warping.
 */
export function instantSignals(time, input = DEFAULTS) {
  const settings = normalizeSettings(input);
  const safeTime = Number.isFinite(Number(time)) ? Number(time) : 0;
  return signals(safeTime, settings, 120 / settings.strokeRate);
}

/**
 * Deterministic steady-rhythm integration. Measurements span 12 full cycles:
 * an integer number of breathing periods (including alternating sides) for
 * every supported setting. Breathing-side four-beat timing can change the modeled dynamics;
 * other rhythms retain their independent breathing animation.
 *
 * Returns speedCV as a fraction, pace25 in seconds, distancePerCycle in metres,
 * dragPower in mechanical watts. Drag power is not metabolic effort or calories.
 */
export function simulate(input = DEFAULTS) {
  const settings = normalizeSettings(input);
  const period = 120 / settings.strokeRate;
  const stepsPerCycle = Math.ceil(period * INTEGRATION_HZ);
  const dt = period / stepsPerCycle;
  const warmupCycles = Math.ceil(Math.max(12, Math.ceil(40 / period)) / 6) * 6;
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
    // Six full cycles cover the complete breathing-linked kick schedule.
    // Keep this supercycle intact rather than restarting the kicks each cycle.
    const phaseTime = (step % (6 * stepsPerCycle)) * dt;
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
