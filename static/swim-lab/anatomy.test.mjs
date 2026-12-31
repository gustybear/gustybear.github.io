import test from "node:test";
import assert from "node:assert/strict";
import { drawHand, drawFoot } from "./anatomy.js";

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const delta = (a, b) => a.map((x, i) => x - b[i]);
const length = (a) => Math.hypot(...a);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} vs ${b}`);
const palette = { skin: [218, 170, 137] };
function recorder() {
  const calls = [];
  return {
    calls,
    ellipsoid(center, radii, color, basis, rings, slices) {
      assert.ok([...center, ...radii, ...color, ...basis.flat()].every(Number.isFinite));
      assert.ok(radii.every((x) => x > 0));
      for (const axis of basis) close(length(axis), 1);
      close(dot(basis[0], basis[1]), 0);
      close(dot(basis[0], basis[2]), 0);
      calls.push({ type: "ellipsoid", center, radii, faces: rings * slices });
    },
    face(points, color, normal) {
      assert.ok([...points.flat(), ...color, ...normal].every(Number.isFinite));
      close(length(normal), 1);
      calls.push({ type: "face", points, faces: 1 });
    },
    tube(a, b, r1, r2, color, slices) {
      assert.ok([...a, ...b, r1, r2, ...color].every(Number.isFinite));
      assert.ok(length(delta(a, b)) > 0 && r1 > 0 && r2 > 0);
      calls.push({ type: "tube", faces: slices });
    },
  };
}

test("hands have five distinct digits, medial thumb and attached proportional palms", () => {
  for (const side of ["left", "right"])
    for (const curl of [0, 0.12, 0.34, 0.45]) {
      const draw = recorder();
      const hand = drawHand(
        draw,
        { wrist: [0, 0, 0], fingertip: [0.19, 0, 0], palmNormal: [0, -1, 0], fingerCurl: curl },
        side,
        palette,
      );
      assert.equal(hand.digits.length, 5);
      assert.deepEqual(
        hand.digits.map((d) => d.name),
        ["index", "middle", "ring", "little", "thumb"],
      );
      const thumb = hand.digits.find((d) => d.name === "thumb");
      assert.ok(side === "right" ? thumb.tip[2] < 0 : thumb.tip[2] > 0);
      const tipXs = hand.digits.map((d) => dot(d.tip, hand.axis));
      assert.ok(tipXs[1] > tipXs[0] && tipXs[0] > tipXs[3]);
      assert.ok(hand.digits.every((d) => d.points.every((p) => p[0] >= 0 && p[0] < 0.2)));
      assert.ok(draw.calls.some((c) => c.type === "face" && c.points.some((p) => p[0] < 0)));
      assert.ok(draw.calls.reduce((s, c) => s + c.faces, 0) < 1000);
    }
});

test("feet have five toes, medial big toe, visible heel and a narrower ankle", () => {
  for (const side of ["left", "right"]) {
    const draw = recorder();
    const foot = drawFoot(
      draw,
      { ankle: [0, 0, 0], toe: [-0.22, 0, 0], footNormal: [0, 1, 0] },
      side,
      palette,
    );
    assert.equal(foot.toes.length, 5);
    const big = foot.toes[0];
    assert.ok(side === "right" ? big.tip[2] < 0 : big.tip[2] > 0);
    assert.ok(dot(foot.heel, foot.axis) < -0.04);
    assert.ok(
      foot.toes.every((t) => dot(t.tip, foot.axis) > 0.16 && dot(t.tip, foot.axis) < 0.225),
    );
    assert.ok(draw.calls.reduce((s, c) => s + c.faces, 0) < 1000);
  }
});

test("drawing remains finite under arbitrary pose orientation and scales with extent", () => {
  const axis = [0.6, 0.8, 0],
    normal = [-0.8, 0.6, 0];
  for (const scale of [0.75, 1, 1.25]) {
    const draw = recorder();
    const hand = drawHand(
      draw,
      {
        wrist: [1, 2, 3],
        fingertip: axis.map((x, i) => [1, 2, 3][i] + x * 0.19 * scale),
        palmNormal: normal,
      },
      "right",
      palette,
    );
    const foot = drawFoot(
      draw,
      {
        ankle: [-1, -2, -3],
        toe: axis.map((x, i) => [-1, -2, -3][i] + x * 0.22 * scale),
        footNormal: normal,
      },
      "left",
      palette,
    );
    close(hand.extent, 0.19 * scale);
    close(foot.extent, 0.22 * scale);
    assert.ok(hand.digits.every((d) => length(delta(d.tip, hand.wrist)) < 0.21 * scale));
    assert.ok(foot.toes.every((d) => length(delta(d.tip, foot.ankle)) < 0.23 * scale));
  }
});
