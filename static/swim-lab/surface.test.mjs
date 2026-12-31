import test from "node:test";
import assert from "node:assert/strict";
import { packSurface, createSurfaceRenderer } from "./surface.js";
const quad = (normal = [0, 0, 1], baseColor = [222, 177, 141]) => ({
  points: [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
  ],
  normal,
  baseColor,
});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
function normalsAtOrigin(data) {
  const result = [];
  for (let i = 0; i < data.floatCount; i += 9)
    if (data.buffer.slice(i, i + 3).every((v) => v === 0))
      result.push(Array.from(data.buffer.slice(i + 3, i + 6)));
  return result;
}
test("surface packing triangulates polygons with finite unit normals and normalized colors", () => {
  const triangle = {
    ...quad(),
    points: [
      [0, 0, 2],
      [1, 0, 2],
      [0, 1, 2],
    ],
  };
  const data = packSurface([quad([0, 0, 4]), triangle]);
  assert.equal(data.vertexCount, 9);
  assert.equal(data.floatCount, 81);
  assert.ok(data.buffer.subarray(0, data.floatCount).every(Number.isFinite));
  for (let i = 0; i < data.floatCount; i += 9) {
    near(Math.hypot(...data.buffer.slice(i + 3, i + 6)), 1);
    near(data.buffer[i + 6], 222 / 255);
  }
  assert.deepEqual(Array.from(data.buffer.slice(27, 30)), [0, 0, 0]);
});
test("shared skin vertices average normals across neighboring shades but material edges stay distinct", () => {
  const a = quad();
  const b = {
    points: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    normal: [0, 1, 0],
    baseColor: [218, 170, 137],
  };
  const smooth = normalsAtOrigin(packSurface([a, b]));
  for (const n of smooth) {
    near(n[0], 0);
    near(n[1], Math.SQRT1_2);
    near(n[2], Math.SQRT1_2);
  }
  const separate = normalsAtOrigin(packSurface([a, { ...b, baseColor: [19, 45, 68] }]));
  assert.deepEqual(separate, [
    [0, 0, 1],
    [0, 0, 1],
    [0, 1, 0],
    [0, 1, 0],
  ]);
});
test("surface buffer capacity is reused and malformed geometry is skipped", () => {
  const first = packSurface(Array.from({ length: 80 }, () => quad()));
  const second = packSurface(
    [
      quad(),
      {
        ...quad(),
        points: [
          [NaN, 0, 0],
          [1, 0, 0],
          [0, 1, 0],
        ],
      },
    ],
    first.buffer,
  );
  assert.strictEqual(second.buffer, first.buffer);
  assert.equal(second.vertexCount, 6);
  const empty = packSurface([], second);
  assert.strictEqual(empty.buffer, first.buffer);
  assert.equal(empty.floatCount, 0);
  const degenerate = packSurface([
    {
      ...quad([0, 0, 0]),
      points: [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
    },
  ]);
  assert.ok(degenerate.buffer.subarray(0, degenerate.floatCount).every(Number.isFinite));
});
test("unsupported WebGL returns a usable fallback signal", () => {
  assert.equal(createSurfaceRenderer({ createElement: () => ({ getContext: () => null }) }), null);
  assert.equal(
    createSurfaceRenderer({
      createElement: () => {
        throw new Error("disabled");
      },
    }),
    null,
  );
});

test("cached topology deforms with the current frame and rebuilds for material changes", () => {
  const first = packSurface([quad()]);
  const moved = {
    ...quad([1, 0, 1]),
    points: quad().points.map((p) => p.map((v) => v + 2)),
    baseColor: [218, 170, 137],
  };
  const second = packSurface([moved], first);
  assert.strictEqual(second.topology, first.topology);
  near(second.buffer[0], 2);
  near(second.buffer[3], Math.SQRT1_2);
  near(second.buffer[5], Math.SQRT1_2);
  const fresh = packSurface([moved]);
  assert.deepEqual(
    Array.from(second.buffer.slice(0, second.floatCount)),
    Array.from(fresh.buffer.slice(0, fresh.floatCount)),
  );
  const changed = packSurface([{ ...moved, baseColor: [20, 40, 60] }], second);
  assert.notStrictEqual(changed.topology, second.topology);
});
