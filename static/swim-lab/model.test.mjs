import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULTS,
  COORDINATION_PRESETS,
  normalizeSettings,
  maxCatchDelay,
  coordinationMetrics,
  kickOffsetBounds,
  kickCoordinationMetrics,
  instantSignals,
  kickEvents,
  kickPatternForCycle,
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
  let leftKick = 0;
  let rightKick = 0;
  for (let i = 0; i < steps; i++) {
    const signal = instantSignals((i + 0.5) * dt, settings);
    assert.ok(signal.arm >= 0 && signal.kick >= 0);
    arm += signal.arm * dt;
    left += signal.leftArmForce * dt;
    right += signal.rightArmForce * dt;
    kick += signal.kick * dt;
    leftKick += signal.leftKickForce * dt;
    rightKick += signal.rightKickForce * dt;
  }
  return { arm, left, right, kick, leftKick, rightKick };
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

test("teaching presets retain their complete timing values without normalization clamps", () => {
  const expected = {
    front: { pullDuty: 0.38, leftCatchDelay: 0.44, rightCatchDelay: 0.44, peakGap: 0.5 },
    middle: { pullDuty: 0.45, leftCatchDelay: 0.25, rightCatchDelay: 0.25, peakGap: 0.5 },
    mixedLeft: { pullDuty: 0.38, leftCatchDelay: 0.44, rightCatchDelay: 0.29, peakGap: 0.35 },
    mixedRight: { pullDuty: 0.38, leftCatchDelay: 0.29, rightCatchDelay: 0.44, peakGap: 0.65 },
  };
  for (const [key, timing] of Object.entries(expected)) {
    assert.deepEqual(COORDINATION_PRESETS[key], timing);
    const normalized = normalizeSettings({ ...DEFAULTS, ...timing });
    for (const [field, value] of Object.entries(timing)) assert.equal(normalized[field], value);
    close(
      coordinationMetrics(normalized).rightEntryOffset,
      0.5,
      1e-12,
      "alternating entry spacing",
    );
    for (const side of ["left", "right"]) {
      assert.ok(1 - normalized[`${side}CatchDelay`] - normalized.pullDuty >= 0.15);
      // Each entry sees the opposite arm underwater, rather than already in
      // recovery. Pose-derived front/middle angles are tested by the view.
      const time = side === "left" ? 0 : 1;
      const opposite = side === "left" ? "right" : "left";
      assert.equal(instantSignals(time, normalized)[`${opposite}Stage`], "pull");
    }
  }
  const left = coordinationMetrics(COORDINATION_PRESETS.mixedLeft);
  const right = coordinationMetrics(COORDINATION_PRESETS.mixedRight);
  close(left.leftToRight, right.rightToLeft, 1e-12, "mirrored forward handoff");
  close(left.rightToLeft, right.leftToRight, 1e-12, "mirrored return handoff");
  close(left.gapFraction, right.gapFraction, 1e-12, "mirrored total gap");
  close(left.overlapFraction, right.overlapFraction, 1e-12, "mirrored total overlap");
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

test("breathing leaves independent even-kick dynamics exactly invariant", () => {
  const baseline = simulate({ fourBeatPattern: "even" });
  for (const breathEvery of [2, 3, 4]) {
    for (const breathSide of ["left", "right"]) {
      const result = simulate({ breathEvery, breathSide, fourBeatPattern: "even" });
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
      const s = normalizeSettings({
        pullDuty,
        peakGap,
        leftCatchDelay: 0.45,
        rightCatchDelay: 0,
        fourBeatPattern: "even",
      });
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
  const rhythm = {
    fourBeatPattern: "even",
    peakGap: 0.22,
    leftCatchDelay: 0.44,
    rightCatchDelay: 0.16,
    pullDuty: 0.38,
  };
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

test("signed arm-kick offsets track actual nearest same-side downbeats", () => {
  for (const kickBeats of [2, 4, 6]) {
    const bounds = kickOffsetBounds({ kickBeats, fourBeatPattern: "even" });
    close(bounds.min, -1 / kickBeats, 1e-12, "lead bound");
    close(bounds.max, 1 / kickBeats, 1e-12, "lag bound");
    assert.equal(
      normalizeSettings({ fourBeatPattern: "even", kickBeats, armKickOffset: -2 }).armKickOffset,
      bounds.min,
    );
    assert.equal(
      normalizeSettings({ fourBeatPattern: "even", kickBeats, armKickOffset: 2 }).armKickOffset,
      bounds.max,
    );
    for (const strokeRate of [30, 60, 100])
      for (const peakGap of [0.15, 0.35, 0.5, 0.65, 0.85])
        for (const armKickOffset of [bounds.min, -0.05, 0, 0.05, bounds.max]) {
          const s = normalizeSettings({
            fourBeatPattern: "even",
            kickBeats,
            strokeRate,
            peakGap,
            armKickOffset,
          });
          const m = kickCoordinationMetrics(s);
          const period = 120 / strokeRate;
          close(m.leftOffset, armKickOffset, 1e-12, "left requested offset");
          close(m.sameSidePeriod, 2 / kickBeats, 1e-12, "same-side kick spacing");
          for (const side of ["left", "right"]) {
            const offset = m[`${side}Offset`];
            assert.ok(Math.abs(offset) <= 1 / kickBeats + 1e-12);
            close(m[`${side}Ms`], offset * period * 1000, 1e-9, "offset in milliseconds");
            const peak = instantSignals(m[`${side}FootPeak`] * period, s);
            close(peak[`${side}KickPhase`], 0.08, 1e-11, "same-side downbeat phase");
            close(
              peak[`${side}KickForce`],
              (2 * s.kickImpulse) / ((0.32 * period) / kickBeats),
              1e-8,
              "same-side kick force peak",
            );
            close(peak.kick, peak.leftKickForce + peak.rightKickForce, 1e-12, "summed kick force");
            const arm = instantSignals(m[`${side}ArmPeak`] * period, s);
            close(
              arm[`${side}ArmForce`],
              (2 * s.armImpulse) / (s.pullDuty * period),
              1e-8,
              "same-side arm force peak",
            );
            for (const shift of [-1, 1])
              assert.ok(Math.abs(offset) <= Math.abs(offset + shift * m.sameSidePeriod) + 1e-12);
          }
        }
  }
  for (const kickBeats of [2, 6]) {
    const symmetric = kickCoordinationMetrics({
      fourBeatPattern: "even",
      kickBeats,
      armKickOffset: 0,
    });
    close(symmetric.leftOffset, 0, 1e-12, "left symmetric alignment");
    close(symmetric.rightOffset, 0, 1e-12, "right symmetric alignment");
  }
  const four = kickCoordinationMetrics({ fourBeatPattern: "even", kickBeats: 4, armKickOffset: 0 });
  close(
    Math.abs(four.rightOffset),
    0.25,
    1e-12,
    "even four-beat timing cannot align both same-side pairs",
  );
  const mixed = kickCoordinationMetrics({ ...COORDINATION_PRESETS.mixedLeft, kickBeats: 2 });
  close(mixed.leftOffset, 0, 1e-12, "mixed left reference");
  close(mixed.rightOffset, 0.15, 1e-12, "mixed right retains actual lag");
});

test("arm-kick offsets preserve impulses and leave arm-force timing unchanged", () => {
  for (const kickBeats of [2, 4, 6])
    for (const armKickOffset of [-1 / kickBeats, 0, 1 / kickBeats]) {
      const s = normalizeSettings({ fourBeatPattern: "even", kickBeats, armKickOffset });
      const integral = integrateForces(s);
      close(integral.kick, kickBeats * s.kickImpulse, 0.0001, "fixed per-kick impulse");
      close(
        integral.leftKick,
        (kickBeats * s.kickImpulse) / 2,
        0.0001,
        "left kicks retain their impulse",
      );
      close(
        integral.rightKick,
        (kickBeats * s.kickImpulse) / 2,
        0.0001,
        "right kicks retain their impulse",
      );
      close(integral.arm, 2 * s.armImpulse, 0.0001, "fixed arm impulse");
      for (let i = 0; i < 100; i++) {
        const a = instantSignals(i / 50, s);
        const b = instantSignals(i / 50, { ...s, armKickOffset: 0.07 });
        assert.equal(a.leftArmForce, b.leftArmForce);
        assert.equal(a.rightArmForce, b.rightArmForce);
      }
    }
});

test("legacy degree phase links retain their alternating kick schedule", () => {
  const mod = (x) => ((x % 1) + 1) % 1;
  const phaseDistance = (a, b) => Math.min(mod(a - b), mod(b - a));
  for (const kickBeats of [2, 4, 6])
    for (const kickPhase of [0, 70, 180, 360]) {
      const s = normalizeSettings({ kickBeats, kickPhase });
      assert.equal("kickPhase" in s, false, "new links use the explicit arm-relative offset");
      assert.deepEqual(normalizeSettings(s), s, "normalization is idempotent");
      for (let i = 0; i < 300; i++) {
        const cycle = (i + 0.37) / 150;
        const signal = instantSignals(2 * cycle, s);
        const oldBeat = mod((cycle - kickPhase / 360) * kickBeats);
        const oldRight = mod(((cycle - kickPhase / 360) * kickBeats) / 2);
        close(phaseDistance(signal.kickPhase, oldBeat), 0, 1e-11, "legacy force phase");
        close(phaseDistance(signal.rightKickPhase, oldRight), 0, 1e-11, "legacy right foot phase");
        close(
          phaseDistance(signal.leftKickPhase, mod(oldRight + 0.5)),
          0,
          1e-11,
          "legacy left foot phase",
        );
      }
    }
  assert.equal(normalizeSettings({ kickPhase: 90, armKickOffset: 0.07 }).armKickOffset, 0.07);
  assert.equal(normalizeSettings({ kickPhase: NaN }).armKickOffset, 0);
});

test("kick peaks remain evenly spaced and alternate through the cycle boundary", () => {
  const mod = (x) => ((x % 1) + 1) % 1;
  for (const kickBeats of [2, 4, 6])
    for (const armKickOffset of [-1 / kickBeats, -0.05, 0, 0.05, 1 / kickBeats]) {
      const s = normalizeSettings({
        fourBeatPattern: "even",
        kickBeats,
        armKickOffset,
        ...COORDINATION_PRESETS.mixedLeft,
      });
      const start = instantSignals(0, s).kickStartPhase;
      const peaks = Array.from({ length: kickBeats }, (_, i) => ({
        phase: mod(start + (0.16 + i) / kickBeats),
        side: i % 2 ? "left" : "right",
      })).sort((a, b) => a.phase - b.phase);
      for (let i = 0; i < peaks.length; i++) {
        const current = peaks[i],
          next = peaks[(i + 1) % peaks.length];
        close(
          mod(next.phase - current.phase),
          1 / kickBeats,
          1e-12,
          "uniform interval including seam",
        );
        assert.notEqual(current.side, next.side);
        const signal = instantSignals(2 * current.phase, s);
        assert.ok(signal[`${current.side}KickForce`] > 0);
        close(
          signal[current.side === "left" ? "rightKickForce" : "leftKickForce"],
          0,
          1e-12,
          "alternate foot is inactive at this peak",
        );
      }
      for (const t of [-0.00001, 0, 0.00001]) {
        const a = instantSignals(t, s),
          b = instantSignals(t + 2, s);
        close(a.leftKickForce, b.leftKickForce, 1e-8, "left force periodicity");
        close(a.rightKickForce, b.rightKickForce, 1e-8, "right force periodicity");
      }
    }
});

test("four-beat schedules keep alternating primary anchors and place two extras on the selected side", () => {
  for (const fourBeatPattern of ["3+1", "1+3", "breathing"])
    for (const peakGap of [0.15, 0.35, 0.5, 0.65, 0.85])
      for (const breathEvery of [2, 3, 4]) {
        const s = normalizeSettings({ kickBeats: 4, fourBeatPattern, peakGap, breathEvery });
        const bound = kickOffsetBounds(s);
        close(bound.max, Math.min(peakGap, 1 - peakGap) / 6, 1e-12, "bounded global shift");
        for (let index = -2; index < 7; index++) {
          const events = kickEvents(s, index),
            pattern = kickPatternForCycle(s, index);
          assert.deepEqual(
            events.map((e) => e.side),
            ["left", "right", "left", "right"],
          );
          close(
            events[0].absolutePeak,
            index + s.leftCatchDelay + s.pullDuty / 2,
            1e-12,
            "left anchor",
          );
          const right = events.find((e) => e.anchor && e.side === "right");
          close(right.absolutePeak - events[0].absolutePeak, peakGap, 1e-12, "right anchor");
          const extraBefore = events.filter(
            (e) => !e.anchor && e.absolutePeak < right.absolutePeak,
          ).length;
          assert.equal(extraBefore, pattern.pattern === "3+1" ? 2 : 0);
          for (const event of events) {
            const signal = instantSignals(2 * event.absolutePeak, s);
            close(signal[`${event.side}KickEnvelope`], 1, 1e-10, "normalized peak");
            close(
              signal[`${event.side}KickForce`],
              s.kickImpulse / event.width,
              1e-7,
              "fixed impulse pulse height",
            );
            close(signal[`${event.side}KickPhase`], 0.08, 1e-10, "motion phase at downbeat");
          }
          const next = kickEvents(s, index + 1)[0];
          assert.notEqual(events.at(-1).side, next.side);
          assert.ok(next.absolutePeak > events.at(-1).absolutePeak);
          const metrics = kickCoordinationMetrics(
            s,
            2 * (index + s.leftCatchDelay + s.pullDuty / 2 + 0.1),
          );
          close(metrics.leftOffset, 0, 1e-10, "left same-side anchor sync");
          close(metrics.rightOffset, 0, 1e-10, "right same-side anchor sync");
        }
      }
});

test("breathing-linked four-beat changes with real breath sides and preserves complete supercycle impulse", () => {
  for (const breathSide of ["left", "right"])
    for (const breathEvery of [2, 3, 4]) {
      const s = normalizeSettings({
        kickBeats: 4,
        fourBeatPattern: "breathing",
        breathSide,
        breathEvery,
        peakGap: 0.35,
        armKickOffset: 0.02,
      });
      const sides = new Set(Array.from({ length: 6 }, (_, i) => kickPatternForCycle(s, i).side));
      assert.equal(sides.size, breathEvery === 3 ? 2 : 1);
      if (breathEvery !== 3) assert.equal([...sides][0], breathSide);
      let left = 0,
        right = 0;
      const steps = 36000,
        dt = 12 / steps;
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) * dt,
          v = instantSignals(t, s);
        left += v.leftKickForce * dt;
        right += v.rightKickForce * dt;
        if (i % 211 === 0) {
          const next = instantSignals(t + 12, s);
          close(v.leftKickForce, next.leftKickForce, 1e-8, "left supercycle seam");
          close(v.rightKickForce, next.rightKickForce, 1e-8, "right supercycle seam");
          const zero = instantSignals(t, { ...s, kickImpulse: 0 });
          close(
            zero.leftKickEnvelope,
            v.leftKickEnvelope,
            1e-12,
            "zero impulse preserves display timing",
          );
        }
      }
      close(left, 12 * s.kickImpulse, 0.0002, "12 left impulses in six cycles");
      close(right, 12 * s.kickImpulse, 0.0002, "12 right impulses in six cycles");
      for (let index = -1; index < 5; index++) {
        const metrics = kickCoordinationMetrics(
          s,
          2 * (index + s.leftCatchDelay + s.pullDuty / 2 + 0.1),
        );
        close(metrics.leftOffset, s.armKickOffset, 1e-10, "left shifted anchor");
        close(metrics.rightOffset, s.armKickOffset, 1e-10, "right shifted anchor");
      }
    }
});

test("narrow four-beat offset range keeps four real downbeats in each arm cycle even at side changes", () => {
  for (const peakGap of [0.15, 0.5, 0.85])
    for (const sign of [-1, 1]) {
      const s = normalizeSettings({
        kickBeats: 4,
        fourBeatPattern: "breathing",
        peakGap,
        armKickOffset: sign,
        breathEvery: 3,
      });
      const left = s.leftCatchDelay + s.pullDuty / 2;
      for (let index = -2; index < 6; index++) {
        const events = [index - 1, index, index + 1]
          .flatMap((i) => kickEvents(s, i))
          .filter((e) => e.absolutePeak >= index + left && e.absolutePeak < index + left + 1);
        assert.equal(events.length, 4);
        assert.equal(events.filter((e) => e.side === "left").length, 2);
        assert.equal(events.filter((e) => e.side === "right").length, 2);
      }
      const roundtrip = normalizeSettings(JSON.parse(JSON.stringify(s)));
      assert.deepEqual(roundtrip, s);
    }
});

test("mixed-era phase links remain bounded and normalize idempotently", () => {
  for (const fourBeatPattern of ["breathing", "3+1", "1+3", "even"]) {
    const s = normalizeSettings({ kickBeats: 4, fourBeatPattern, kickPhase: 0 });
    const bounds = kickOffsetBounds(s);
    assert.ok(s.armKickOffset >= bounds.min && s.armKickOffset <= bounds.max);
    assert.deepEqual(normalizeSettings(s), s);
  }
});
