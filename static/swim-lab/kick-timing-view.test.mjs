import test from "node:test";
import assert from "node:assert/strict";
import { kickIntervalSummary, renderKickSummary } from "./kick-timing-view.js";
import { instantSignals, normalizeSettings, kickCoordinationMetrics } from "./model.js";
test("uniform timing interior counts exclude boundaries and show four-beat side mismatch", () => {
  for (const kickBeats of [2, 4, 6]) {
    const r = kickIntervalSummary({
      kickBeats,
      peakGap: 0.5,
      armKickOffset: 0,
      fourBeatPattern: "even",
    });
    assert.equal(r.totalInCycle, kickBeats);
    assert.deepEqual(
      r.intervals.map((x) => x.length),
      [kickBeats / 2 - 1, kickBeats / 2 - 1],
    );
    assert.equal(r.boundaries.left.side, "left");
    assert.equal(r.boundaries.right.side, kickBeats === 4 ? "left" : "right");
  }
});
test("mixed arm spacing derives unequal interior counts", () => {
  const r = kickIntervalSummary({ kickBeats: 6, peakGap: 0.35, armKickOffset: 0 });
  assert.deepEqual(
    r.intervals.map((x) => x.length),
    [2, 3],
  );
  assert.equal(r.boundaries.right, null);
});
test("readout follows actual neighboring-cycle events and real force maxima", () => {
  for (const kickBeats of [2, 4, 6])
    for (const fourBeatPattern of ["breathing", "3+1", "1+3", "even"])
      for (const peakGap of [0.15, 0.35, 0.5, 0.65, 0.85])
        for (const armKickOffset of [-1 / kickBeats, -0.071, 0, 0.063, 1 / kickBeats])
          for (const now of [0, 5.4, 9.7]) {
            const s = normalizeSettings({ kickBeats, peakGap, armKickOffset, fourBeatPattern });
            const r = kickIntervalSummary(s, now);
            const counted =
              r.intervals.flat().length +
              Number(Boolean(r.boundaries.left)) +
              Number(Boolean(r.boundaries.right));
            assert.equal(counted, r.totalInCycle);
            if (kickBeats !== 4 || fourBeatPattern !== "breathing" || armKickOffset === 0)
              assert.equal(counted, kickBeats);
            r.events.forEach((e, i) => {
              if (i < r.events.length - 1) assert.notEqual(e.side, r.events[i + 1].side);
              assert.ok(e.phase >= 0 && e.phase < 1);
              if (kickBeats !== 4 || fourBeatPattern === "even") {
                const next = r.events[(i + 1) % r.events.length];
                assert.ok(Math.abs(((next.phase - e.phase + 1) % 1) - 1 / kickBeats) < 1e-8);
              }
              const time = (e.absolutePeak * r.cycleMs) / 1000,
                key = `${e.side}KickForce`;
              const peak = instantSignals(time, s)[key];
              assert.ok(
                peak > instantSignals(time - 0.0001, s)[key],
                `rising ${fourBeatPattern} ${e.side} at ${time}`,
              );
              assert.ok(
                peak > instantSignals(time + 0.0001, s)[key],
                `falling ${fourBeatPattern} ${e.side} at ${time}`,
              );
            });
          }
});
test("zero assumed kick impulse does not remove motion events", () => {
  assert.deepEqual(
    kickIntervalSummary({ kickImpulse: 0 }),
    kickIntervalSummary({ kickImpulse: 4 }),
  );
});

test("four-beat 3+1 and mirrored 1+3 expose two interior peaks on only one handoff", () => {
  for (const fourBeatPattern of ["3+1", "1+3"])
    for (const peakGap of [0.15, 0.35, 0.5, 0.65, 0.85]) {
      const r = kickIntervalSummary({ kickBeats: 4, fourBeatPattern, peakGap, armKickOffset: 0 });
      assert.equal(r.totalInCycle, 4);
      assert.deepEqual(
        r.intervals.map((events) => events.length),
        fourBeatPattern === "3+1" ? [2, 0] : [0, 2],
      );
      assert.equal(r.boundaries.left.side, "left");
      assert.equal(r.boundaries.right.side, "right");
      const sides = r.events.map((e) => e.side);
      assert.deepEqual(sides, ["left", "right", "left", "right"]);
    }
});

test("visible half-open interval totals include actual start peaks only", () => {
  for (const armKickOffset of [0, 0.037]) {
    const nodes = new Map();
    const root = {
      querySelector(id) {
        if (!nodes.has(id)) nodes.set(id, {});
        return nodes.get(id);
      },
    };
    const result = renderKickSummary(root, { kickBeats: 4, fourBeatPattern: "3+1", armKickOffset });
    const left = nodes.get("#kick-between-left-right").textContent;
    const right = nodes.get("#kick-between-right-left").textContent;
    assert.equal(
      Number(left.match(/: (\d+) kicks?/)[1]) + Number(right.match(/: (\d+) kicks?/)[1]),
      4,
    );
    if (armKickOffset === 0) {
      assert.match(left, /3 kicks \(2 between \+ 1 at L arm peak\)/);
      assert.match(right, /1 kick \(0 between \+ 1 at R arm peak\)/);
    } else {
      assert.equal(result.boundaries.left, null);
      assert.equal(result.boundaries.right, null);
      assert.doesNotMatch(left + right, /at [LR] arm peak/);
    }
  }
});

test("bilateral breathing changes the displayed side and anchored cycle without losing events", () => {
  const s = normalizeSettings({
    kickBeats: 4,
    fourBeatPattern: "breathing",
    breathEvery: 3,
    armKickOffset: 0,
  });
  const m = kickCoordinationMetrics(s),
    period = 120 / s.strokeRate;
  const sides = new Set();
  for (let cycleIndex = -1; cycleIndex <= 8; cycleIndex++) {
    const r = kickIntervalSummary(s, (cycleIndex + m.leftArmPeak + 0.01) * period);
    assert.equal(r.cycleIndex, cycleIndex);
    assert.equal(r.totalInCycle, 4);
    assert.equal(r.followsBreathing, true);
    assert.deepEqual(r.intervals.map((events) => events.length).sort(), [0, 2]);
    sides.add(r.breathingSide);
  }
  assert.deepEqual([...sides].sort(), ["left", "right"]);
});
