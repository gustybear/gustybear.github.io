import test from "node:test";
import assert from "node:assert/strict";
import { swimmerPose, SEGMENTS } from "./pose.js";
import { DEFAULTS, instantSignals } from "./model.js";

const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);
const positions = (pose) => [
  pose.head,
  pose.neck,
  pose.thorax,
  pose.pelvis,
  ...Object.values(pose.arms).flatMap((a) => [a.shoulder, a.elbow, a.wrist, a.fingertip]),
  ...Object.values(pose.legs).flatMap((l) => [l.hip, l.knee, l.ankle, l.toe]),
];

test("all supported rhythms preserve segment lengths and finite joints", () => {
  for (const strokeRate of [30, 60, 100])
    for (const kickBeats of [2, 4, 6]) {
      for (const pullDuty of [0.3, 0.45, 0.65])
        for (const kickPhase of [0, 70, 360]) {
          const s = { strokeRate, kickBeats, pullDuty, kickPhase };
          const period = 120 / strokeRate;
          for (let i = 0; i < 120; i++) {
            const p = swimmerPose((period * i) / 120, s);
            assert.ok(positions(p).flat().every(Number.isFinite));
            assert.ok(p.arms.left.wrist[2] < -0.04 && p.arms.right.wrist[2] > 0.04);
            for (const a of Object.values(p.arms)) {
              close(distance(a.shoulder, a.elbow), SEGMENTS.upperArm);
              close(distance(a.elbow, a.wrist), SEGMENTS.forearm);
              close(distance(a.wrist, a.fingertip), SEGMENTS.hand);
              close(Math.hypot(...a.palmNormal), 1);
              const finger = a.fingertip.map((v, j) => v - a.wrist[j]);
              close(
                finger.reduce((sum, v, j) => sum + v * a.palmNormal[j], 0),
                0,
              );
            }
            for (const l of Object.values(p.legs)) {
              close(distance(l.hip, l.knee), SEGMENTS.thigh);
              close(distance(l.knee, l.ankle), SEGMENTS.shin);
              close(distance(l.ankle, l.toe), SEGMENTS.foot);
              assert.ok(l.kneeFlexion >= 0.025 && l.kneeFlexion <= 0.31500001);
            }
          }
        }
    }
});

test("hand paths and elbow motion are continuous in position and velocity at phase boundaries", () => {
  const epsilon = 1e-5;
  for (const pullDuty of [0.3, 0.45, 0.65]) {
    const phases = [
      0,
      0.19 * pullDuty,
      0.46 * pullDuty,
      0.75 * pullDuty,
      pullDuty,
      ...[0.13, 0.38, 0.68, 0.88].map((p) => pullDuty + p * (1 - pullDuty)),
      1,
    ];
    const period = 2;
    for (const phase of phases) {
      const left = swimmerPose((phase - epsilon) * period, { pullDuty }).arms.left;
      const mid = swimmerPose(phase * period, { pullDuty }).arms.left;
      const right = swimmerPose((phase + epsilon) * period, { pullDuty }).arms.left;
      for (const joint of ["shoulder", "elbow", "wrist", "fingertip"]) {
        assert.ok(distance(left[joint], right[joint]) < 0.001);
        const backward = mid[joint].map((v, i) => (v - left[joint][i]) / (epsilon * period));
        const forward = right[joint].map((v, i) => (v - mid[joint][i]) / (epsilon * period));
        assert.ok(
          distance(backward, forward) < 0.025,
          `${joint} velocity at ${phase}: ${distance(backward, forward)}`,
        );
      }
    }
  }
});

test("recovery leads with elbow, entry reaches forward and pull finishes at hip", () => {
  for (const pullDuty of [0.3, 0.45, 0.65]) {
    const s = { pullDuty };
    const entry = swimmerPose(0, s).arms.left;
    const finish = swimmerPose(2 * pullDuty, s).arms.left;
    const recovery = swimmerPose(2 * (pullDuty + 0.38 * (1 - pullDuty)), s).arms.left;
    assert.ok(entry.wrist[0] > entry.shoulder[0] + 0.53);
    assert.ok(finish.wrist[0] < finish.shoulder[0] - 0.47);
    assert.ok(recovery.elbow[1] > recovery.wrist[1] + 0.07);
    assert.ok(recovery.elbow[0] > recovery.wrist[0]);
  }
});

test("flutter kick stays narrow, opposes legs and flexes only on the downbeat", () => {
  for (const kickBeats of [2, 4, 6])
    for (let i = 0; i < 360; i++) {
      const p = swimmerPose(i / 180, { kickBeats });
      const { left, right } = p.legs;
      close((((left.phase - right.phase) % 1) + 1) % 1, 0.5, 1e-8);
      for (const [name, l] of Object.entries(p.legs)) {
        const side = name === "right" ? 1 : -1;
        assert.ok(
          side * l.ankle[2] > 0.045 && side * l.ankle[2] < 0.125,
          `${name} ankle ${l.ankle}`,
        );
        assert.ok(l.toe[0] < l.ankle[0] && l.ankle[0] < l.knee[0] && l.knee[0] < l.hip[0]);
        if (l.phase >= 0.5) close(l.kneeFlexion, 0.025);
      }
    }
});

test("rhythm phases and breathing use the model clock; head has no breathing lift", () => {
  for (const strokeRate of [30, 100])
    for (const kickBeats of [2, 6])
      for (const breathEvery of [2, 3, 4]) {
        const s = { strokeRate, kickBeats, breathEvery, breathSide: "left", kickPhase: 80 };
        for (let i = 0; i < 60; i++) {
          const time = i * 0.071,
            p = swimmerPose(time, s),
            signal = instantSignals(time, s);
          close(p.arms.left.phase, signal.leftArmPhase);
          close(p.arms.right.phase, signal.rightArmPhase);
          close(p.signals.breath, signal.breath);
          const alternative = swimmerPose(time, { ...s, breathEvery: 2, breathSide: "right" });
          close(distance(p.head, alternative.head), 0);
          assert.ok(Math.abs(p.roll) <= 0.400001 && Math.abs(p.hipRoll) <= 0.170001);
        }
        const a = swimmerPose(0.1, s),
          b = swimmerPose(0.1 + (6 * 120) / strokeRate, s);
        positions(a).forEach((point, i) => close(distance(point, positions(b)[i]), 0, 1e-8));
      }
});
