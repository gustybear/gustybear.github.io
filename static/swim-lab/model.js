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

export const MODEL_VERSION = "1.2.0";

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
  kickPhase: 0,
  breathEvery: 3,
  breathSide: "right",
  pullDuty: 0.45,
  handPathAngle: 0,
  mass: 60,
  drag: 30,
  armImpulse: 60,
  kickImpulse: 4,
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

export function normalizeSettings(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  return {
    strokeRate: bounded(source.strokeRate, DEFAULTS.strokeRate, 30, 100),
    kickBeats: option(source.kickBeats, [2, 4, 6], DEFAULTS.kickBeats),
    kickPhase: bounded(source.kickPhase, DEFAULTS.kickPhase, 0, 360),
    breathEvery: option(source.breathEvery, [2, 3, 4], DEFAULTS.breathEvery),
    breathSide: source.breathSide === "left" ? "left" : "right",
    pullDuty: bounded(source.pullDuty, DEFAULTS.pullDuty, 0.3, 0.65),
    handPathAngle: bounded(source.handPathAngle, DEFAULTS.handPathAngle, -15, 30),
    mass: bounded(source.mass, DEFAULTS.mass, 35, 100),
    drag: bounded(source.drag, DEFAULTS.drag, 15, 70),
    armImpulse: bounded(source.armImpulse, DEFAULTS.armImpulse, 30, 100),
    kickImpulse: bounded(source.kickImpulse, DEFAULTS.kickImpulse, 0, 12),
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
  const left = pulse(cyclePhase, settings.pullDuty, period, settings.armImpulse);
  const right = pulse(mod(cyclePhase - 0.5), settings.pullDuty, period, settings.armImpulse);
  const kickPhase = mod((cyclePhase - settings.kickPhase / 360) * settings.kickBeats);
  const kick = pulse(kickPhase, KICK_DUTY, period / settings.kickBeats, settings.kickImpulse);
  return { arm: left + right, kick, total: left + right + kick };
}

function signals(time, settings, period) {
  const force = forces(time, settings, period);
  const cyclePhase = mod(time / period);
  const breathInterval = (period * settings.breathEvery) / 2;
  // Turn during the latter pull, breathe near hip finish, then return the face
  // before the recovering hand reaches the head. This is visual timing only.
  const onset = settings.pullDuty * 0.45;
  const peak = settings.pullDuty;
  const end = settings.pullDuty + (1 - settings.pullDuty) * 0.55;
  const firstBreathOffset = ((settings.breathSide === "right" ? 0.5 : 0) + onset) * period;
  const breathPosition = (time - firstBreathOffset) / breathInterval;
  const breathIndex = Math.floor(breathPosition);
  const elapsed = mod(breathPosition) * breathInterval;
  const rise = (peak - onset) * period;
  const breathDuration = (end - onset) * period;
  const breath =
    elapsed < rise
      ? (1 - Math.cos((Math.PI * elapsed) / rise)) / 2
      : elapsed < breathDuration
        ? (1 + Math.cos((Math.PI * (elapsed - rise)) / (breathDuration - rise))) / 2
        : 0;
  const alternating = settings.breathEvery % 2 === 1 && mod(breathIndex, 2) === 1;
  const breathSide = alternating
    ? settings.breathSide === "right"
      ? "left"
      : "right"
    : settings.breathSide;
  return {
    ...force,
    breath,
    breathSide,
    cyclePhase,
    leftArmPhase: cyclePhase,
    rightArmPhase: mod(cyclePhase - 0.5),
    kickPhase: mod((cyclePhase - settings.kickPhase / 360) * settings.kickBeats),
  };
}

/** Force in newtons; phases and breath amplitude in [0, 1]. */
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
