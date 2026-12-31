import test from "node:test";
import assert from "node:assert/strict";
import { drawAthleteBody } from "./body.js";
import { swimmerPose } from "./pose.js";
import { PROFILES } from "./profiles.js";

const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const capture = (pose) => {
  const faces = [];
  const model = drawAthleteBody(
    { face: (points, color, normal) => faces.push({ points, color, normal }) },
    pose,
  );
  return { model, faces };
};

test("athlete surface is finite, outward and compact across stroke and breathing poses", () => {
  for (const settings of [{}, ...Object.values(PROFILES).map((p) => p.settings || p)]) {
    for (const t of [0, 0.27, 0.65, 1.05, 1.55, 2.2]) {
      const pose = swimmerPose(t, settings),
        { faces } = capture(pose);
      assert.ok(faces.length > 2500 && faces.length < 3400);
      for (const { points, color, normal } of faces) {
        assert.ok([...points.flat(), ...color, ...normal].every(Number.isFinite));
        assert.ok(Math.hypot(...normal) > 0.999);
        assert.ok(Math.hypot(...normal) < 1.001);
      }
    }
  }
});

test("torso and neck use the same connected rings through roll and breathing", () => {
  for (const t of [0, 0.4, 0.9, 1.4, 2.1]) {
    const pose = swimmerPose(t, { breathEvery: 2 });
    const { model, faces } = capture(pose);
    const { rings, attachment, torsoRingCount } = model.torso;
    const slices = rings[0].length;
    for (let row = 0; row < rings.length - 2; row++)
      for (let j = 0; j < slices; j++) {
        assert.strictEqual(
          faces[row * slices + j].points[1],
          faces[(row + 1) * slices + j].points[0],
        );
      }
    const neckStart = rings[torsoRingCount - 1];
    assert.ok(Math.max(...neckStart.map((p) => dist(p, model.torso.root))) < 0.05);
    assert.ok(Math.max(...rings.at(-1).map((p) => dist(p, attachment))) < 0.043);
    assert.ok(attachment[0] < pose.head[0]);
  }
});

test("one shared joint ring joins each limb and surface preserves existing skeleton", () => {
  const pose = swimmerPose(0.61),
    original = JSON.stringify(pose);
  const { model } = capture(pose);
  assert.equal(JSON.stringify(pose), original);
  for (const side of ["left", "right"])
    for (const type of ["arms", "legs"]) {
      const { rings, station } = model[type][side];
      assert.equal(station.filter((s) => s.segment + s.t === 1).length, 1);
      const jointIndex = station.findIndex((s) => s.segment + s.t === 1);
      const center = rings[jointIndex][0].map(
        (_, i) => rings[jointIndex].reduce((v, p) => v + p[i], 0) / rings[jointIndex].length,
      );
      assert.ok(dist(center, pose[type][side][type === "arms" ? "elbow" : "knee"]) < 1e-5);
      const end = rings.at(-1);
      const endCenter = end[0].map((_, i) => end.reduce((v, p) => v + p[i], 0) / end.length);
      assert.ok(dist(endCenter, pose[type][side][type === "arms" ? "wrist" : "ankle"]) < 1e-5);
    }
});

test("athletic torso has a tapered waist, restrained muscle relief, and short cervical transition", () => {
  const pose = swimmerPose(0);
  pose.roll = pose.hipRoll = pose.headRoll = 0;
  const { model } = capture(pose),
    { rings, xs, root, attachment } = model.torso;
  const widthAt = (x) => {
    const i = xs.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? i : best), 0);
    return Math.max(...rings[i].map((p) => p[2])) - Math.min(...rings[i].map((p) => p[2]));
  };
  assert.ok(widthAt(0.2) > widthAt(-0.15) * 1.4);
  assert.ok(widthAt(0.2) < 0.39);
  assert.ok(dist(root, attachment) > 0.09 && dist(root, attachment) < 0.14);
});

test("proximal shoulder and hip openings are small and buried inside the torso", () => {
  const unroll = (p, a) => [
    p[0],
    p[1] * Math.cos(a) + p[2] * Math.sin(a),
    -p[1] * Math.sin(a) + p[2] * Math.cos(a),
  ];
  for (const settings of Object.values(PROFILES))
    for (const t of [0, 0.31, 0.65, 0.92, 1.4, 1.8]) {
      const pose = swimmerPose(t, settings),
        { model } = capture(pose);
      const origin = pose.thorax.map((v, i) => v - (i === 0 ? 0.035 : 0));
      for (const side of ["left", "right"])
        for (const type of ["arms", "legs"]) {
          const limb = model[type][side],
            roll = type === "arms" ? pose.roll : pose.hipRoll;
          const anchor = type === "arms" ? pose.arms[side].shoulder : pose.legs[side].hip;
          assert.ok(Math.max(...limb.rings[0].map((p) => dist(p, limb.rootAnchor))) < 0.011);
          for (const p of limb.rings[0]) {
            const q = unroll(
              p.map((v, i) => v - origin[i]),
              roll,
            );
            // Conservative boxes entirely inside the chest / pelvis silhouette.
            assert.ok(Math.abs(q[1]) < 0.025);
            assert.ok(Math.abs(q[2]) < (type === "arms" ? 0.13 : 0.08));
            assert.ok(Math.abs(q[0] - (type === "arms" ? 0.265 : -0.3)) < 0.012);
          }
          const shoulderRing = limb.rings[2];
          const mean = shoulderRing[0].map(
            (_, i) => shoulderRing.reduce((v, p) => v + p[i], 0) / shoulderRing.length,
          );
          assert.ok(dist(mean, anchor) < 1e-5);
          for (let row = 0; row < 2; row++)
            for (let j = 0; j < limb.rings[row].length; j++) {
              assert.ok(dist(limb.rings[row][j], limb.rings[row + 1][j]) < 0.09);
            }
        }
    }
});
