import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, normalizeSettings, coordinationMetrics } from "./model.js";
import {
  PROFILES,
  TIMING_FIELDS,
  applyProfile,
  matchingProfile,
  mirrorTiming,
} from "./profiles.js";
import { classifyCoordination } from "./coordination-view.js";

test("all teaching profiles survive normalization and match both observed entries", () => {
  const expected = {
    front: ["front", "front"],
    middle: ["middle", "middle"],
    rear: ["rear", "rear"],
    mixed: ["middle", "front"],
    mixedMirror: ["front", "middle"],
    mixedRear: ["rear", "front"],
    mixedRearMirror: ["front", "rear"],
  };
  for (const [name, profile] of Object.entries(PROFILES)) {
    const s = applyProfile(DEFAULTS, name);
    for (const key of TIMING_FIELDS) assert.equal(s[key], profile[key], `${name}.${key}`);
    assert.equal(matchingProfile(s), name);
    const c = classifyCoordination(s);
    assert.deepEqual([c.leftEntry.region, c.rightEntry.region], expected[name]);
    assert.equal(c.leftEntry.stage, "pull");
    assert.equal(c.rightEntry.stage, "pull");
  }
});

test("switching profiles is atomic and preserves unrelated swimming settings", () => {
  const initial = normalizeSettings({
    strokeRate: 83,
    kickBeats: 6,
    breathEvery: 2,
    breathSide: "left",
    armKickOffset: 0.05,
    handPathAngle: 15,
    mass: 73,
    drag: 41,
  });
  let state = initial;
  for (const name of ["rear", "front", "mixed", "middle", "front", "mixedRear"]) {
    state = applyProfile(state, name);
    for (const key of Object.keys(DEFAULTS).filter((k) => !TIMING_FIELDS.includes(k)))
      assert.equal(state[key], initial[key]);
    assert.equal(matchingProfile(state), name);
  }
  assert.throws(() => applyProfile(initial, "unknown"), RangeError);
});

test("fine-tuning becomes custom and mirroring reverses directional handoffs", () => {
  for (const name of ["mixed", "mixedRear"]) {
    const s = applyProfile(DEFAULTS, name);
    assert.equal(matchingProfile({ ...s, peakGap: s.peakGap + 0.001 }), null);
    const mirror = mirrorTiming(s);
    assert.equal(matchingProfile(mirror), `${name}Mirror`);
    const a = classifyCoordination(s),
      b = classifyCoordination(mirror);
    assert.equal(a.leftEntry.region, b.rightEntry.region);
    assert.equal(a.rightEntry.region, b.leftEntry.region);
    const t = coordinationMetrics(s),
      m = coordinationMetrics(mirror);
    assert.ok(Math.abs(t.leftToRight - m.rightToLeft) < 1e-10);
    for (const key of TIMING_FIELDS)
      assert.ok(Math.abs(mirrorTiming(mirror)[key] - s[key]) < 1e-10);
  }
});
