import test from "node:test";
import assert from "node:assert/strict";
import { classifyCoordination } from "./coordination-view.js";
import { normalizeSettings, coordinationMetrics } from "./model.js";
import { swimmerPose } from "./pose.js";

// These raw timing fixtures exercise entry snapshots. They are deliberately
// independent of any named controls/presets exported by the model.
const FRONT = { pullDuty: 0.36, leftCatchDelay: 0.445, rightCatchDelay: 0.445, peakGap: 0.5 };
const MIDDLE = { pullDuty: 0.45, leftCatchDelay: 0.25, rightCatchDelay: 0.25, peakGap: 0.5 };
const REAR = { pullDuty: 0.56, leftCatchDelay: 0, rightCatchDelay: 0, peakGap: 0.5 };
const MIXED = { pullDuty: 0.38, leftCatchDelay: 0.44, rightCatchDelay: 0.16, peakGap: 0.22 };
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);

test("raw timing yields front, middle and rear references from the opposite-arm pose", () => {
  for (const [input, key, low, high] of [
    [FRONT, "front", 0, 60],
    [MIDDLE, "middle", 60, 120],
    [REAR, "rear", 120, 180],
  ]) {
    const result = classifyCoordination(input);
    assert.equal(result.key, key);
    for (const observation of [result.leftEntry, result.rightEntry]) {
      assert.equal(observation.region, key);
      assert.equal(observation.stage, "pull");
      assert.ok(observation.angle > low && observation.angle < high);
    }
    close(result.leftEntry.angle, result.rightEntry.angle);
  }
});

test("mixed timing retains both entry observations and mirrors with the arms", () => {
  const first = classifyCoordination(MIXED);
  const mirrored = classifyCoordination({
    ...MIXED,
    leftCatchDelay: MIXED.rightCatchDelay,
    rightCatchDelay: MIXED.leftCatchDelay,
    peakGap: 1 - MIXED.peakGap,
  });
  assert.equal(first.key, "mixed");
  assert.equal(first.leftEntry.region, "rear");
  assert.equal(first.rightEntry.region, "front");
  assert.equal(mirrored.key, "mixed");
  assert.equal(mirrored.leftEntry.region, first.rightEntry.region);
  assert.equal(mirrored.rightEntry.region, first.leftEntry.region);
  close(mirrored.leftEntry.angle, first.rightEntry.angle);
  close(mirrored.rightEntry.angle, first.leftEntry.angle);
  assert.equal(first.label, "混合交叉 / Mixed");
});

test("right-hand entry uses its actual offset; an aft recovery is not rear coordination", () => {
  const input = { pullDuty: 0.45, leftCatchDelay: 0.2, rightCatchDelay: 0.05, peakGap: 0.6 };
  const settings = normalizeSettings(input);
  const offset = coordinationMetrics(settings).rightEntryOffset;
  close(offset, 0.75);
  const atEntry = swimmerPose((120 / settings.strokeRate) * offset, settings);
  const atHalf = swimmerPose((120 / settings.strokeRate) * 0.5, settings);
  close(atEntry.arms.right.phase, 0);
  assert.equal(atHalf.arms.left.stage, "pull");
  assert.equal(atEntry.arms.left.stage, "recovery");
  const result = classifyCoordination(input);
  assert.equal(result.key, "other");
  assert.equal(result.leftEntry.region, "middle");
  assert.equal(result.rightEntry.region, "recovery");
  assert.equal(result.rightEntry.stage, "recovery");
  assert.ok(result.rightEntry.angle > 120, "the recovery exclusion must override an aft angle");
  assert.equal(result.label, "其他配合 / Other");
});

test("near-simultaneous entries are explicitly excluded from alternating freestyle", () => {
  for (const rightCatchDelay of [0.24, 0.25, 0.26]) {
    const result = classifyCoordination({ peakGap: 0.15, leftCatchDelay: 0.1, rightCatchDelay });
    assert.equal(result.key, "synchronized");
    assert.equal(result.label, "同步入水 / Synchronized");
  }
});

test("reference snapshots ignore cadence, breathing and kick-only changes", () => {
  const reference = classifyCoordination(MIXED);
  for (const strokeRate of [30, 60, 100]) {
    const result = classifyCoordination({
      ...MIXED,
      strokeRate,
      kickBeats: 6,
      kickPhase: 80,
      breathEvery: 4,
      breathSide: "left",
    });
    assert.equal(result.key, reference.key);
    close(result.leftEntry.angle, reference.leftEntry.angle);
    close(result.rightEntry.angle, reference.rightEntry.angle);
  }
});

test("lateral path angle does not change entry timing and is measured from the resulting pose", () => {
  for (const handPathAngle of [-15, 0, 30]) {
    const input = { ...FRONT, handPathAngle };
    const result = classifyCoordination(input);
    close(coordinationMetrics(input).rightEntryOffset, 0.5);
    assert.equal(result.key, "front");
    for (const observation of [result.leftEntry, result.rightEntry]) {
      assert.ok(Number.isFinite(observation.angle));
      assert.ok(observation.angle >= 0 && observation.angle <= 180);
    }
  }
  // Yaw can change the sagittal projection; do not falsely enforce angular
  // invariance or read the user-entered yaw as the coordination angle.
  assert.notEqual(
    classifyCoordination({ ...FRONT, handPathAngle: 30 }).leftEntry.angle,
    classifyCoordination({ ...FRONT, handPathAngle: 0 }).leftEntry.angle,
  );
});

test("invalid and string-valued settings follow model normalization", () => {
  const input = {
    pullDuty: "0.45",
    peakGap: "0.6",
    leftCatchDelay: "0.2",
    rightCatchDelay: "0.05",
  };
  assert.deepEqual(classifyCoordination(input), classifyCoordination(normalizeSettings(input)));
  assert.deepEqual(classifyCoordination(null), classifyCoordination({}));
  assert.deepEqual(classifyCoordination({ peakGap: Infinity }), classifyCoordination({}));
});
