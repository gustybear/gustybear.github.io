import test from "node:test";
import assert from "node:assert/strict";
import { swimmerPose, handPathMetrics, SEGMENTS } from "./pose.js";
import {
  DEFAULTS,
  normalizeSettings,
  maxCatchDelay,
  coordinationMetrics,
  kickCoordinationMetrics,
  instantSignals,
  kickEvents,
  kickOffsetBounds,
} from "./model.js";

const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);
const inBody = (pose, point) => {
  const p = [point[0], point[1] + 0.085, point[2]];
  const r = -pose.roll;
  return [p[0], p[1] * Math.cos(r) - p[2] * Math.sin(r), p[1] * Math.sin(r) + p[2] * Math.cos(r)];
};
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
          for (const handPathAngle of [-15, 0, 30]) {
            const s = { strokeRate, kickBeats, pullDuty, kickPhase, handPathAngle };
            const period = 120 / strokeRate;
            for (let i = 0; i < 120; i++) {
              const p = swimmerPose((period * i) / 120, s);
              assert.ok(positions(p).flat().every(Number.isFinite));
              for (const [name, a] of Object.entries(p.arms)) {
                if (handPathAngle === 0) {
                  const tip = inBody(p, a.fingertip);
                  assert.ok((name === "right" ? 1 : -1) * tip[2] > 0.02);
                }
                close(distance(a.shoulder, a.elbow), SEGMENTS.upperArm);
                close(distance(a.elbow, a.wrist), SEGMENTS.forearm);
                close(distance(a.wrist, a.fingertip), SEGMENTS.hand);
                close(Math.hypot(...a.palmNormal), 1);
                assert.ok(a.fingerCurl >= 0.04 && a.fingerCurl <= 0.36);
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
                assert.ok(l.kneeFlexion >= 0.025 && l.kneeFlexion <= 0.27500001);
                close(Math.hypot(...l.footNormal), 1);
                const foot = l.toe.map((v, j) => v - l.ankle[j]);
                close(
                  foot.reduce((sum, v, j) => sum + v * l.footNormal[j], 0),
                  0,
                );
              }
            }
          }
        }
    }
});

test("hand paths and elbow motion are continuous in position and velocity at phase boundaries", () => {
  for (const pullDuty of [0.3, 0.45, 0.65]) {
    const maximum = maxCatchDelay({ pullDuty });
    for (const leftCatchDelay of [0, 0.0001, maximum / 2, maximum])
      for (const peakGap of [0.15, 0.5, 0.85])
        for (const handPathAngle of [-15, 0, 30]) {
          const s = normalizeSettings({
            pullDuty,
            leftCatchDelay,
            rightCatchDelay: maximum - leftCatchDelay,
            peakGap,
            handPathAngle,
          });
          const offset = coordinationMetrics(s).rightEntryOffset;
          for (const name of ["left", "right"]) {
            const delay = s[`${name}CatchDelay`];
            const epsilon = Math.min(1e-6, delay > 0 ? delay * 0.001 : 1e-6);
            const entry = name === "right" ? offset : 0;
            const finish = delay + pullDuty;
            const phases = [
              0,
              ...(delay > 0 ? [0.45 * delay] : []),
              ...[0, 0.19, 0.46, 0.75, 1].map((p) => delay + p * pullDuty),
              ...[0.13, 0.38, 0.68, 0.88].map((p) => finish + p * (1 - finish)),
              1,
            ];
            for (const phase of phases) {
              const left = swimmerPose(2 * (entry + phase - epsilon), s).arms[name];
              const mid = swimmerPose(2 * (entry + phase), s).arms[name];
              const right = swimmerPose(2 * (entry + phase + epsilon), s).arms[name];
              for (const joint of ["shoulder", "elbow", "wrist", "fingertip", "palmNormal"]) {
                assert.ok(distance(left[joint], right[joint]) < 0.001);
                const backward = mid[joint].map((v, i) => (v - left[joint][i]) / (2 * epsilon));
                const forward = right[joint].map((v, i) => (v - mid[joint][i]) / (2 * epsilon));
                assert.ok(
                  distance(backward, forward) < 0.025,
                  `${name} ${joint} velocity at ${phase}, delay ${delay}: ${distance(backward, forward)}`,
                );
              }
            }
          }
        }
  }
});

test("recovery leads with elbow, entry reaches forward and pull finishes at hip", () => {
  for (const pullDuty of [0.3, 0.45, 0.65]) {
    const s = normalizeSettings({ pullDuty });
    const finishPhase = s.leftCatchDelay + pullDuty;
    const entry = swimmerPose(0, s).arms.left;
    const finish = swimmerPose(2 * finishPhase, s).arms.left;
    const recovery = swimmerPose(2 * (finishPhase + 0.38 * (1 - finishPhase)), s).arms.left;
    assert.ok(entry.wrist[0] > entry.shoulder[0] + 0.53);
    assert.ok(finish.wrist[0] < finish.shoulder[0] - 0.47);
    assert.ok(recovery.elbow[1] > recovery.wrist[1] + 0.07);
    assert.ok(recovery.elbow[0] > recovery.wrist[0]);
  }
});

test("hand-path angle symmetrically changes entry spacing and reports crossover", () => {
  const angles = [-15, -5, 0, 5, 10, 15, 30];
  let previous = Infinity;
  for (const handPathAngle of angles) {
    const settings = { handPathAngle };
    const metrics = handPathMetrics(settings);
    assert.equal(metrics.angle, handPathAngle);
    assert.ok(metrics.entrySpacing < previous);
    previous = metrics.entrySpacing;
    for (const q of [0, 0.1, 0.3, 0.5, 0.8]) {
      const left = swimmerPose(2 * q, settings);
      const right = swimmerPose(2 * (q + 0.5), settings);
      for (const joint of ["shoulder", "elbow", "wrist", "fingertip"]) {
        const a = inBody(left, left.arms.left[joint]);
        const b = inBody(right, right.arms.right[joint]);
        close(a[0], b[0]);
        close(a[1], b[1]);
        close(a[2], -b[2]);
      }
    }
  }
  close(handPathMetrics().entrySpacing, 0.33);
  assert.equal(handPathMetrics({ handPathAngle: -15 }).crossesMidline, false);
  assert.equal(handPathMetrics({ handPathAngle: 0 }).crossesMidline, false);
  assert.equal(handPathMetrics({ handPathAngle: 30 }).crossesMidline, true);
  assert.ok(handPathMetrics({ handPathAngle: 30 }).entrySpacing < 0);
  const neutral = swimmerPose(0);
  close(inBody(neutral, neutral.arms.left.fingertip)[2], -0.165);
});

test("flutter kick stays narrow, opposes legs and releases knee flexion on return", () => {
  for (const kickBeats of [2, 4, 6])
    for (let i = 0; i < 360; i++) {
      const p = swimmerPose(i / 180, { kickBeats, fourBeatPattern: "even" });
      const { left, right } = p.legs;
      close((((left.phase - right.phase) % 1) + 1) % 1, 0.5, 1e-8);
      for (const [name, l] of Object.entries(p.legs)) {
        const side = name === "right" ? 1 : -1;
        assert.ok(
          side * l.ankle[2] > 0.045 && side * l.ankle[2] < 0.125,
          `${name} ankle ${l.ankle}`,
        );
        assert.ok(l.toe[0] < l.ankle[0] && l.ankle[0] < l.knee[0] && l.knee[0] < l.hip[0]);
        if (l.wavePhase >= 0.5) close(l.kneeFlexion, 0.025);
      }
    }
});

test("palm faces backward during the catch and pull, with a relaxed recovery hand", () => {
  for (const duty of [0.3, 0.45, 0.65]) {
    const settings = normalizeSettings({ pullDuty: duty });
    for (const side of ["left", "right"]) {
      const offset = side === "right" ? 0.5 : 0;
      const delay = settings[`${side}CatchDelay`];
      const entry = swimmerPose(2 * offset, settings).arms[side];
      assert.ok(entry.fingertip[0] > entry.wrist[0] + 0.17);
      assert.ok(entry.fingertip[1] < entry.wrist[1]);
      for (const progress of [0.19, 0.46, 0.75]) {
        const arm = swimmerPose(2 * (offset + delay + duty * progress), settings).arms[side];
        assert.ok(arm.palmNormal[0] < -0.65);
      }
      const recovering = swimmerPose(
        2 * (offset + delay + duty + 0.38 * (1 - delay - duty)),
        settings,
      ).arms[side];
      assert.ok(recovering.fingerCurl > entry.fingerCurl + 0.2);
    }
  }
});

test("maximum downward toe velocity aligns with each same-side force peak", () => {
  const epsilon = 1e-5;
  const localY = (pose, name) => {
    const leg = pose.legs[name];
    const d = leg.toe.map((v, i) => v - leg.hip[i]);
    return d[1] * Math.cos(pose.hipRoll) + d[2] * Math.sin(pose.hipRoll);
  };
  for (const kickBeats of [2, 4, 6])
    for (const armKickOffset of [-1 / kickBeats, 0, 1 / kickBeats]) {
      const settings = { kickBeats, armKickOffset, peakGap: 0.35, fourBeatPattern: "even" };
      const metrics = kickCoordinationMetrics(settings);
      const legPeriod = 4 / kickBeats;
      for (const name of ["right", "left"]) {
        const peak = metrics[`${name}FootPeak`] * 2;
        const velocity = (t) =>
          (localY(swimmerPose(t + epsilon, settings), name) -
            localY(swimmerPose(t - epsilon, settings), name)) /
          (2 * epsilon);
        const peakVelocity = velocity(peak);
        assert.ok(peakVelocity < -0.5);
        const pose = swimmerPose(peak, settings);
        close(pose.legs[name].phase, 0.08, 1e-10);
        close(
          pose.signals[`${name}KickForce`],
          (2 * DEFAULTS.kickImpulse) / ((0.32 * 2) / kickBeats),
          1e-8,
        );
        for (const shift of [-0.02, -0.01, -0.005, 0.005, 0.01, 0.02]) {
          assert.ok(
            peakVelocity < velocity(peak + shift * legPeriod),
            "foot velocity has its downward maximum at the force peak",
          );
        }
        const legOrigin = peak - 0.08 * legPeriod;
        const lead = pose.legs[name].wavePhase - pose.legs[name].phase;
        for (const phase of [0, 0.5 - lead, 1 - lead, 1]) {
          const t = legOrigin + phase * legPeriod;
          const a = swimmerPose(t - epsilon, settings).legs[name];
          const b = swimmerPose(t, settings).legs[name];
          const c = swimmerPose(t + epsilon, settings).legs[name];
          for (const joint of ["hip", "knee", "ankle", "toe"]) {
            const backward = b[joint].map((v, i) => (v - a[joint][i]) / epsilon);
            const forward = c[joint].map((v, i) => (v - b[joint][i]) / epsilon);
            assert.ok(distance(backward, forward) < 0.03, `${name} ${joint} discontinuity`);
          }
        }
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
          // Breathing adds a small body turn, without an independent head lift.
          assert.ok(Math.abs(p.head[1] + 0.085) <= 0.018001);
          assert.ok(Math.abs(p.roll) <= 0.500001 && Math.abs(p.hipRoll) <= 0.200001);
        }
        const a = swimmerPose(0.1, s),
          b = swimmerPose(0.1 + (6 * 120) / strokeRate, s);
        positions(a).forEach((point, i) => close(distance(point, positions(b)[i]), 0, 1e-8));
      }
});

test("mixed timing keeps fixed anatomy and aligns backward motion with the individual pull", () => {
  for (const pullDuty of [0.3, 0.45, 0.65])
    for (const peakGap of [0.15, 0.5, 0.85])
      for (const leftCatchDelay of [0, 0.45]) {
        const settings = normalizeSettings({
          pullDuty,
          peakGap,
          leftCatchDelay,
          rightCatchDelay: 0.45 - leftCatchDelay,
          handPathAngle: 15,
        });
        const offset = coordinationMetrics(settings).rightEntryOffset;
        for (let i = 0; i < 180; i++) {
          const pose = swimmerPose(i / 90, settings);
          assert.ok(positions(pose).flat().every(Number.isFinite));
          for (const arm of Object.values(pose.arms)) {
            close(distance(arm.shoulder, arm.elbow), SEGMENTS.upperArm);
            close(distance(arm.elbow, arm.wrist), SEGMENTS.forearm);
            close(distance(arm.wrist, arm.fingertip), SEGMENTS.hand);
            assert.ok(arm.fingerCurl >= 0.04 && arm.fingerCurl <= 0.36);
          }
        }
        for (const name of ["left", "right"]) {
          const entry = name === "right" ? offset : 0;
          const delay = settings[`${name}CatchDelay`];
          const start = swimmerPose(2 * entry, settings);
          const arm = start.arms[name];
          const localWrist = inBody(start, arm.wrist);
          assert.ok(localWrist[0] > 0.83, "entry is a forward reach");
          if (delay > 0.1) {
            const hold = swimmerPose(2 * (entry + 0.45 * delay), settings);
            assert.ok(
              inBody(hold, hold.arms[name].wrist)[0] > 0.83,
              "entry delay holds a forward extension",
            );
            assert.equal(hold.signals[`${name}Stage`], "entry");
          }
          const epsilon = 1e-5;
          for (const fraction of [0.19, 0.46, 0.75]) {
            const q = entry + delay + fraction * pullDuty;
            const before = swimmerPose(2 * (q - epsilon), settings);
            const after = swimmerPose(2 * (q + epsilon), settings);
            assert.ok(
              inBody(after, after.arms[name].wrist)[0] < inBody(before, before.arms[name].wrist)[0],
              "propulsive wrist travels backward",
            );
            assert.ok(before.signals[`${name}ArmForce`] > 0);
            assert.equal(before.arms[name].stage, "pull");
          }
          const finish = swimmerPose(2 * (entry + delay + pullDuty), settings);
          assert.ok(inBody(finish, finish.arms[name].wrist)[0] < -0.17, "pull finishes beside hip");
        }
        const left = swimmerPose(0, settings);
        const right = swimmerPose(2 * offset, settings);
        const a = inBody(left, left.arms.left.fingertip),
          b = inBody(right, right.arms.right.fingertip);
        close(a[0], b[0]);
        close(a[1], b[1]);
        close(a[2], -b[2]);
        const metrics = handPathMetrics(settings);
        close(metrics.entrySpacing, b[2] - a[2]);
        assert.equal(metrics.crossesMidline, true);
        const later = swimmerPose(12, settings);
        positions(left).forEach((point, i) => close(distance(point, positions(later)[i]), 0, 1e-8));
      }
});

test("unequal and breathing-linked kicks remain C1 through every event, hold and arm-cycle seam", () => {
  const epsilon = 1e-6;
  for (const fourBeatPattern of ["3+1", "1+3", "breathing"])
    for (const peakGap of [0.15, 0.5, 0.85]) {
      const settings = normalizeSettings({
        kickBeats: 4,
        fourBeatPattern,
        peakGap,
        breathEvery: 3,
        armKickOffset: 0.02,
      });
      const events = Array.from({ length: 8 }, (_, i) => kickEvents(settings, i - 2)).flat();
      const boundaries = new Set(events.map((e) => e.absolutePeak));
      for (const side of ["left", "right"]) {
        const same = events.filter((e) => e.side === side);
        for (let i = 1; i < same.length - 2; i++) {
          const t = same[i].absolutePeak,
            next = same[i + 1].absolutePeak,
            gap = next - t;
          boundaries.add(t + Math.min(gap, t - same[i - 1].absolutePeak) / 2);
          boundaries.add(next - Math.min(gap, same[i + 2].absolutePeak - next) / 2);
        }
      }
      for (const phase of boundaries) {
        const time = 2 * phase,
          a = swimmerPose(time - epsilon, settings),
          b = swimmerPose(time, settings),
          c = swimmerPose(time + epsilon, settings);
        for (const side of ["left", "right"])
          for (const joint of ["knee", "ankle", "toe"]) {
            const pa = a.legs[side][joint],
              pb = b.legs[side][joint],
              pc = c.legs[side][joint];
            assert.ok(distance(pa, pb) < 0.0001 && distance(pb, pc) < 0.0001);
            for (let k = 0; k < 3; k++)
              close((pb[k] - pa[k]) / epsilon, (pc[k] - pb[k]) / epsilon, 0.02);
          }
      }
    }
});

test("breathing adds a bounded smooth shoulder/hip turn without moving arm timing", () => {
  for (const breathSide of ["left", "right"]) {
    const s = normalizeSettings({ breathSide, breathEvery: 2 });
    for (let i = 0; i < 100; i++) {
      const t = i / 25,
        p = swimmerPose(t, s),
        signal = instantSignals(t, s);
      close(p.arms.left.phase, signal.leftArmPhase);
      close(p.arms.right.phase, signal.rightArmPhase);
      assert.ok(Math.abs(p.roll) <= 0.500001 && Math.abs(p.hipRoll) <= 0.200001);
      const rotation = (lag) =>
        (Math.cos(2 * Math.PI * (signal.leftArmPhase - s.leftCatchDelay - s.pullDuty - lag)) -
          Math.cos(2 * Math.PI * (signal.rightArmPhase - s.rightCatchDelay - s.pullDuty - lag))) /
        2;
      const sign = signal.breathSide === "right" ? 1 : -1;
      close(p.roll - 0.4 * rotation(0.08), -sign * 0.1 * signal.breath);
      close(p.hipRoll - 0.17 * rotation(0.125), -sign * 0.03 * signal.breath);
    }
  }
});
