import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULTS,
  COORDINATION_PRESETS,
  normalizeSettings,
  maxCatchDelay,
  coordinationMetrics,
  instantSignals,
  simulate,
} from "./model.js";

const close = (actual, expected, tolerance, message) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} vs ${expected}`);

function integrateForces(input) {
  const settings = normalizeSettings(input);
  const period = 120 / settings.strokeRate;
  const steps = 24000;
  const dt = period / steps;
  let arm = 0;
  let left = 0;
  let right = 0;
  let kick = 0;
  for (let i = 0; i < steps; i++) {
    const signal = instantSignals((i + 0.5) * dt, settings);
    assert.ok(signal.arm >= 0 && signal.kick >= 0);
    arm += signal.arm * dt;
    left += signal.leftArmForce * dt;
    right += signal.rightArmForce * dt;
    kick += signal.kick * dt;
  }
  return { arm, left, right, kick };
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
  const extreme = normalizeSettings({
    pullDuty: 0.65,
    leftCatchDelay: 1,
    rightCatchDelay: -1,
    peakGap: 0,
  });
  close(extreme.leftCatchDelay, 0.2, 1e-12, "minimum recovery retained");
  assert.equal(extreme.rightCatchDelay, 0);
  assert.equal(extreme.peakGap, 0.15);
  assert.equal(normalizeSettings({ peakGap: 1 }).peakGap, 0.85);
  close(maxCatchDelay({ pullDuty: 0.65 }), 0.2, 1e-12, "dynamic maximum");
  close(maxCatchDelay({ pullDuty: 0.3 }), 0.45, 1e-12, "absolute maximum");
  assert.ok(normalizeSettings({ pullDuty: 0.65, leftCatchDelay: NaN }).leftCatchDelay <= 0.2);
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
        close(integral.left, 67, 0.0001, "left arm impulse");
        close(integral.right, 67, 0.0001, "right arm impulse");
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
  const peak = 0.5 + DEFAULTS.rightCatchDelay + DEFAULTS.pullDuty;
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

test("independent peak timing preserves impulse and matches each arm's animated phase", () => {
  for (const pullDuty of [0.3, 0.45, 0.65])
    for (const peakGap of [0.15, 0.22, 0.5, 0.78, 0.85]) {
      const s = normalizeSettings({ pullDuty, peakGap, leftCatchDelay: 0.45, rightCatchDelay: 0 });
      const period = 120 / s.strokeRate;
      const timing = coordinationMetrics(s);
      for (const name of ["left", "right"]) {
        const delay = s[`${name}CatchDelay`];
        const entry = name === "left" ? 0 : timing.rightEntryOffset;
        const peak = instantSignals(period * (entry + delay + s.pullDuty / 2), s);
        close(
          peak[`${name}ArmForce`],
          (2 * s.armImpulse) / (period * s.pullDuty),
          1e-9,
          `${name} peak`,
        );
        close(peak[`${name}PropulsionPhase`], s.pullDuty / 2, 1e-12, `${name} propulsive phase`);
        assert.equal(peak[`${name}Stage`], "pull");
        const recovery = instantSignals(period * (entry + (delay + s.pullDuty + 1) / 2), s);
        assert.equal(recovery[`${name}Stage`], "recovery");
        close(recovery[`${name}ArmForce`], 0, 1e-12, "recovery is nonpropulsive");
        if (delay > 0) {
          const extension = instantSignals(period * (entry + delay / 2), s);
          assert.equal(extension[`${name}Stage`], "entry");
          close(extension[`${name}ArmForce`], 0, 1e-12, "extension is nonpropulsive");
        }
      }
      const integral = integrateForces(s);
      close(integral.left, s.armImpulse, 0.0001, "left impulse is invariant");
      close(integral.right, s.armImpulse, 0.0001, "right impulse is invariant");
      close(integral.kick, s.kickBeats * s.kickImpulse, 0.0001, "kick impulse is invariant");
      const leftPeak = s.leftCatchDelay + s.pullDuty / 2;
      const atRightPeak = instantSignals(period * (leftPeak + peakGap), s);
      close(
        atRightPeak.rightArmForce,
        (2 * s.armImpulse) / (period * s.pullDuty),
        1e-9,
        "requested peak separation",
      );
    }
});

test("handoff and union gap/overlap metrics agree with actual propulsion windows", () => {
  for (const pullDuty of [0.3, 0.5, 0.65])
    for (const peakGap of [0.15, 0.22, 0.5, 0.78, 0.85]) {
      const s = normalizeSettings({ pullDuty, peakGap, leftCatchDelay: 0, rightCatchDelay: 0.45 });
      const m = coordinationMetrics(s);
      close(m.leftToRight, pullDuty - peakGap, 1e-12, "left to right handoff");
      close(m.rightToLeft, pullDuty - (1 - peakGap), 1e-12, "right to left handoff");
      close(m.idc, pullDuty - 0.5, 1e-12, "mean signed handoff");
      close(m.gapFraction - m.overlapFraction, 1 - 2 * pullDuty, 1e-12, "union accounting");
      let gap = 0,
        overlap = 0;
      const count = 12000;
      for (let i = 0; i < count; i++) {
        const signal = instantSignals((2 * (i + 0.5)) / count, s);
        const active = Number(signal.leftArmForce > 1e-8) + Number(signal.rightArmForce > 1e-8);
        gap += active === 0;
        overlap += active === 2;
      }
      close(gap / count, m.gapFraction, 2 / count, "zero-arm union");
      close(overlap / count, m.overlapFraction, 2 / count, "two-arm union");
    }
  const mixed = coordinationMetrics(COORDINATION_PRESETS.mixedLeft);
  assert.ok(
    mixed.gapFraction > 0 && mixed.overlapFraction > 0,
    "one rhythm can contain both gap and overlap",
  );
});

test("asymmetric breathing peaks at each selected arm's finish and stays smooth and periodic", () => {
  const mod = (x, n = 1) => ((x % n) + n) % n;
  const signedBreath = (signal) => signal.breath * (signal.breathSide === "right" ? 1 : -1);
  const epsilon = 1e-6;
  for (const peakGap of [0.15, 0.5, 0.85])
    for (const breathEvery of [2, 3, 4])
      for (const breathSide of ["left", "right"]) {
        const s = normalizeSettings({
          peakGap,
          breathEvery,
          breathSide,
          leftCatchDelay: 0.44,
          rightCatchDelay: 0.08,
          pullDuty: 0.38,
        });
        const offset = coordinationMetrics(s).rightEntryOffset;
        for (let index = -2; index <= 3; index++) {
          const stroke = (breathSide === "right" ? 1 : 0) + index * breathEvery;
          const side = mod(stroke, 2) === 1 ? "right" : "left";
          const entry = Math.floor(stroke / 2) + (side === "right" ? offset : 0);
          const delay = s[`${side}CatchDelay`];
          const peak = entry + delay + s.pullDuty;
          const signal = instantSignals(2 * peak, s);
          close(signal.breath, 1, 1e-12, "breath peak at hip finish");
          assert.equal(signal.breathSide, side);
          for (const q of [
            entry + delay + 0.45 * s.pullDuty,
            peak,
            peak + 0.55 * (1 - delay - s.pullDuty),
          ]) {
            const a = signedBreath(instantSignals(2 * (q - epsilon), s));
            const b = signedBreath(instantSignals(2 * q, s));
            const c = signedBreath(instantSignals(2 * (q + epsilon), s));
            close((b - a) / epsilon, (c - b) / epsilon, 0.005, "continuous breathing velocity");
          }
        }
        for (let i = -60; i <= 120; i++) {
          const signal = instantSignals(i * 0.071, s);
          assert.ok(signal.breath >= 0 && signal.breath <= 1);
          close(
            signedBreath(signal),
            signedBreath(instantSignals(i * 0.071 + 12, s)),
            1e-11,
            "six-cycle periodicity",
          );
        }
      }
  const rhythm = { peakGap: 0.22, leftCatchDelay: 0.44, rightCatchDelay: 0.16, pullDuty: 0.38 };
  const baseline = simulate(rhythm);
  for (const breathEvery of [2, 3, 4]) {
    const result = simulate({ ...rhythm, breathEvery, breathSide: "left" });
    assert.deepEqual(result.metrics, baseline.metrics);
    assert.deepEqual(
      result.samples.map((s) => s.v),
      baseline.samples.map((s) => s.v),
    );
  }
});
