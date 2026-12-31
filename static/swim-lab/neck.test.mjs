import test from "node:test";
import assert from "node:assert/strict";
import { drawNeck } from "./neck.js";

const rx = (p, a) => [
  p[0],
  p[1] * Math.cos(a) - p[2] * Math.sin(a),
  p[1] * Math.sin(a) + p[2] * Math.cos(a),
];
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);

test("neck remains continuous and finite through body roll and breathing", () => {
  for (const roll of [-0.4, 0, 0.4])
    for (const breath of [-1, 0, 1]) {
      const origin = [0, -0.08, 0];
      const pose = {
        roll,
        headRoll: roll + breath,
        thorax: add(origin, rx([0.035, 0, 0], roll)),
        head: add(origin, rx([0.545, 0.018, 0], roll)),
      };
      const faces = [];
      const neck = drawNeck(
        { face: (points, color, normal) => faces.push({ points, normal }) },
        pose,
        { skin: [220, 177, 143] },
      );
      assert.equal(faces.length, 208);
      for (const face of faces) {
        assert.ok([...face.points.flat(), ...face.normal].every(Number.isFinite));
        assert.ok(Math.hypot(...face.normal) > 0.99);
      }
      // Every longitudinal quad shares the exact ring coordinates with its
      // neighbor: no floating patches, independent ellipses or open seams.
      for (let row = 0; row < neck.rings.length - 2; row++)
        for (let j = 0; j < 16; j++)
          assert.strictEqual(faces[row * 16 + j].points[1], faces[(row + 1) * 16 + j].points[0]);
      const attachLocal = rx(sub(neck.attachment, pose.head), -pose.headRoll);
      assert.deepEqual(
        attachLocal.map((v) => Math.round(v * 1000) || 0),
        [-38, 22, 0],
      );
    }
});

test("cervical proportions taper from shoulders and tuck behind the shortened jaw", () => {
  const pose = { roll: 0, headRoll: 0, thorax: [0.035, 0, 0], head: [0.545, 0.018, 0] };
  const neck = drawNeck({ face() {} }, pose, { skin: [220, 177, 143] });
  const width = (ring) => Math.max(...ring.map((p) => p[2])) - Math.min(...ring.map((p) => p[2]));
  assert.ok(width(neck.rings[6]) > width(neck.neckRings[2]) * 3.5);
  assert.ok(width(neck.rings.at(-1)) < 0.09);
  const end = neck.rings.at(-1);
  // Attachment is posterior to the mandibular front and inside the skull's
  // cross-section at x=-.038, so the throat cannot project through the face.
  assert.ok(Math.min(...end.map((p) => p[1])) > pose.head[1] - 0.03);
  assert.ok(Math.max(...end.map((p) => p[1])) < pose.head[1] + 0.075);
  const chinX = pose.head[0] - 0.108;
  assert.ok(chinX - neck.neckRings[1][0][0] < 0.04);
});
