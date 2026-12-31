import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, normalizeSettings, instantSignals, simulate } from "./model.js";

const close = (actual, expected, tolerance, message) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} vs ${expected}`);

function integrateForces(input) {
  const settings = normalizeSettings(input);
  const period = 120 / settings.strokeRate;
  const steps = 24000;
  const dt = period / steps;
  let arm = 0;
  let kick = 0;
  for (let i = 0; i < steps; i++) {
    const signal = instantSignals((i + 0.5) * dt, settings);
    assert.ok(signal.arm >= 0 && signal.kick >= 0);
    arm += signal.arm * dt;
    kick += signal.kick * dt;
  }
  return { arm, kick };
}

test("normalization is bounded, deterministic and does not mutate input", () => {
  const input = { strokeRate: 999, mass: -2, armImpulse: NaN, kickBeats: 3, pullDuty: 2 };
  const settings = normalizeSettings(input);
  assert.equal(settings.strokeRate, 100);
  assert.equal(settings.mass, 35);
  assert.equal(settings.armImpulse, DEFAULTS.armImpulse);
  assert.equal(settings.kickBeats, DEFAULTS.kickBeats);
  assert.equal(settings.pullDuty, 0.65);
  assert.equal(input.mass, -2);
  assert.deepEqual(normalizeSettings(), DEFAULTS);
  assert.deepEqual(normalizeSettings(null), DEFAULTS);
});

test("each event preserves its specified impulse across timing and cadence changes", () => {
  for (const strokeRate of [30, 63, 100]) {
    for (const kickBeats of [2, 4, 6]) {
      for (const pullDuty of [0.3, 0.47, 0.65]) {
        const settings = {
          strokeRate,
          kickBeats,
          kickPhase: 37,
          pullDuty,
          armImpulse: 67,
          kickImpulse: 7,
        };
        const integral = integrateForces(settings);
        close(integral.arm, 2 * 67, 0.0001, "two arm impulses per full cycle");
        close(integral.kick, kickBeats * 7, 0.0001, "kick impulses per full cycle");
      }
    }
  }
});

test("breathing changes the animation but leaves dynamics exactly invariant", () => {
  const baseline = simulate();
  for (const breathEvery of [2, 3, 4]) {
    for (const breathSide of ["left", "right"]) {
      const result = simulate({ breathEvery, breathSide });
      assert.deepEqual(result.metrics, baseline.metrics);
      assert.equal(result.measurementSeconds, baseline.measurementSeconds);
      assert.deepEqual(
        result.samples.map((s) => s.v),
        baseline.samples.map((s) => s.v),
      );
    }
  }
  const period = 120 / DEFAULTS.strokeRate;
  const peak = 0.5 + DEFAULTS.pullDuty;
  const first = instantSignals(period * peak, { breathEvery: 3, breathSide: "right" });
  const next = instantSignals(period * (peak + 1.5), { breathEvery: 3, breathSide: "right" });
  assert.ok(first.breath > 0.99 && next.breath > 0.99);
  assert.equal(first.breathSide, "right");
  assert.equal(next.breathSide, "left");
  const sameSide = instantSignals(period * (peak + 1), { breathEvery: 2, breathSide: "right" });
  assert.equal(sameSide.breathSide, "right");
});

test("higher drag reduces speed; greater event impulse increases speed", () => {
  const baseline = simulate().metrics;
  assert.ok(simulate({ drag: 60 }).metrics.meanSpeed < baseline.meanSpeed);
  assert.ok(simulate({ armImpulse: 80 }).metrics.meanSpeed > baseline.meanSpeed);
  assert.ok(simulate({ kickImpulse: 10 }).metrics.meanSpeed > baseline.meanSpeed);
});

test("more mass smooths velocity rather than scaling the steady mean force", () => {
  const light = simulate({ mass: 35 }).metrics;
  const heavy = simulate({ mass: 100 }).metrics;
  assert.ok(heavy.speedCV < light.speedCV);
  assert.ok(Math.abs(heavy.meanSpeed - light.meanSpeed) / light.meanSpeed < 0.08);
});

test("phase is circular; kick phase changes timing without changing kick impulse", () => {
  const a = simulate({ kickPhase: 0 });
  const b = simulate({ kickPhase: 360 });
  close(a.metrics.meanSpeed, b.metrics.meanSpeed, 1e-12, "phase wrap");
  const shifted = simulate({ kickBeats: 2, kickPhase: 90, kickImpulse: 10 });
  const aligned = simulate({ kickBeats: 2, kickPhase: 0, kickImpulse: 10 });
  assert.ok(Math.abs(shifted.metrics.speedCV - aligned.metrics.speedCV) > 0.0001);
  const zeroKick = simulate({ kickImpulse: 0, kickBeats: 2, kickPhase: 0 });
  const zeroKickChanged = simulate({ kickImpulse: 0, kickBeats: 6, kickPhase: 57 });
  assert.deepEqual(zeroKick.metrics, zeroKickChanged.metrics);
});

test("additional beats add precisely the additional assumed per-beat impulse", () => {
  const two = simulate({ kickBeats: 2, kickImpulse: 7 }).metrics;
  const six = simulate({ kickBeats: 6, kickImpulse: 7 }).metrics;
  assert.ok(six.meanSpeed > two.meanSpeed);
  // This is a consequence of holding impulse per beat fixed, not evidence
  // that a six-beat kick is physiologically superior for a real swimmer.
});

test("steady force balance and drag-power inequality hold", () => {
  const settings = normalizeSettings({ strokeRate: 61, kickPhase: 73, pullDuty: 0.3 });
  const result = simulate(settings);
  const meanThrust =
    (2 * settings.armImpulse + settings.kickBeats * settings.kickImpulse) /
    (120 / settings.strokeRate);
  const meanVelocitySquared = result.metrics.meanSpeed ** 2 * (1 + result.metrics.speedCV ** 2);
  close(
    settings.drag * meanVelocitySquared,
    meanThrust,
    0.003,
    "steady mean drag equals mean thrust",
  );
  assert.ok(result.metrics.dragPower >= settings.drag * result.metrics.meanSpeed ** 3 - 1e-8);
  close(
    result.metrics.distancePerCycle,
    (result.metrics.meanSpeed * 120) / settings.strokeRate,
    1e-12,
    "distance per cycle",
  );
});

test("range corners produce finite positive outputs and ordered nonnegative samples", () => {
  for (const strokeRate of [30, 100]) {
    for (const mass of [35, 100]) {
      for (const drag of [15, 70]) {
        for (const armImpulse of [30, 100]) {
          for (const kickImpulse of [0, 12]) {
            const result = simulate({
              strokeRate,
              mass,
              drag,
              armImpulse,
              kickImpulse,
              kickBeats: 6,
              pullDuty: 0.3,
            });
            for (const value of Object.values(result.metrics))
              assert.ok(Number.isFinite(value) && value >= 0);
            assert.ok(result.metrics.meanSpeed > 0 && result.metrics.pace25 > 0);
            assert.equal(result.samples[0].t, 0);
            close(
              result.samples.at(-1).t,
              result.measurementSeconds,
              1e-12,
              "sample window endpoint",
            );
            result.samples.forEach((sample, i) => {
              assert.ok(Number.isFinite(sample.v) && sample.v >= 0);
              assert.ok(
                sample.arm >= 0 && sample.kick >= 0 && sample.breath >= 0 && sample.breath <= 1,
              );
              if (i) assert.ok(sample.t > result.samples[i - 1].t);
            });
          }
        }
      }
    }
  }
});

test("hand-path angle is bounded geometry and does not invent a performance effect", () => {
  assert.equal(normalizeSettings({ handPathAngle: 90 }).handPathAngle, 30);
  assert.equal(normalizeSettings({ handPathAngle: -90 }).handPathAngle, -15);
  assert.equal(normalizeSettings({ handPathAngle: NaN }).handPathAngle, 0);
  const baseline = simulate();
  for (const handPathAngle of [-15, 10, 30]) {
    const result = simulate({ handPathAngle });
    assert.deepEqual(result.metrics, baseline.metrics);
    assert.deepEqual(result.samples, baseline.samples);
  }
});
