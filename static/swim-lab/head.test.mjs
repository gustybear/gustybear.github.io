import test from "node:test";
import assert from "node:assert/strict";
import { drawHead, headSurfacePoint } from "./head.js";

function recorder() {
  let faces = 0;
  const finite = (a) => assert.ok(a.flat(Infinity).every(Number.isFinite));
  return {
    get faces() {
      return faces;
    },
    ellipsoid(center, radii, color, basis, rings, slices) {
      finite([center, radii, color, basis]);
      assert.ok(radii.every((x) => x > 0));
      faces += rings * slices;
    },
    tube(a, b, r1, r2, color, slices) {
      finite([a, b, r1, r2, color]);
      assert.ok(r1 > 0 && r2 > 0);
      faces += slices;
    },
    face(points, color, normal) {
      finite([points, color, normal]);
      assert.ok(Math.hypot(...normal) > 0.99);
      faces++;
    },
  };
}

test("head renders finite geometry throughout body roll and breathing rotation", () => {
  for (const headRoll of [-1.4, -0.4, 0, 0.4, 1.4]) {
    const draw = recorder();
    const pose = { head: [0.575, -0.06, 0], headRoll };
    const result = drawHead(draw, pose, { skin: [220, 177, 143] });
    assert.ok(
      Object.values(result)
        .flat(Infinity)
        .filter((x) => typeof x === "number")
        .every(Number.isFinite),
    );
    assert.ok(draw.faces < 2500, `head face count ${draw.faces}`);
    assert.ok(
      result.crown[0] > result.eyes.right[0] &&
        result.eyes.right[0] > result.mouth[0] &&
        result.mouth[0] > result.chin[0],
    );
  }
});

test("eyes are symmetric about the face midline and remain visible in front of the skull", () => {
  const draw = recorder();
  const p = drawHead(draw, { head: [0, 0, 0], headRoll: 0 }, { skin: [220, 177, 143] });
  assert.equal(p.eyes.left[0], p.eyes.right[0]);
  assert.equal(p.eyes.left[1], p.eyes.right[1]);
  assert.equal(p.eyes.left[2], -p.eyes.right[2]);
  assert.ok(p.eyes.right[1] < -0.07 && p.nose[1] < p.eyes.right[1]);
});

test("facial surface has a continuous nose and smooth jaw/forehead contours", () => {
  const nose = headSurfacePoint(-0.024, Math.PI);
  const cheek = headSurfacePoint(-0.024, Math.PI + 0.48);
  assert.ok(nose[1] < cheek[1] - 0.012, "nose protrudes from the continuous face");
  const step = 1e-6;
  for (const x of [-0.088, -0.051, -0.012, 0.027, 0.067, 0.104]) {
    const before = headSurfacePoint(x - step, Math.PI);
    const center = headSurfacePoint(x, Math.PI);
    const after = headSurfacePoint(x + step, Math.PI);
    const incoming = (center[1] - before[1]) / step;
    const outgoing = (after[1] - center[1]) / step;
    assert.ok(Math.abs(incoming - outgoing) < 0.005, `surface tangent at ${x}`);
  }
});
