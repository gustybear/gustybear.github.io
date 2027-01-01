import assert from "node:assert/strict";
import { sceneGeometry } from "../static/monet-lab/geometry.mjs";
const near = (a, b, epsilon = 1e-9) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`);
const origin = sceneGeometry({
  targetRangeM: 100,
  targetAngleDeg: 0,
  stationXM: 0,
  stationYM: 0,
  headingDeg: 0,
});
near(origin.targets[0].xM, 0);
near(origin.targets[0].yM, 100);
const rotated = sceneGeometry({
  stationXM: 50,
  stationYM: -20,
  headingDeg: 90,
  targetRangeM: 100,
  targetAngleDeg: 0,
  secondTarget: true,
  secondRangeM: 40,
  secondAngleDeg: -30,
});
near(rotated.targets[0].xM, 150);
near(rotated.targets[0].yM, -20);
near(rotated.targets[1].xM, 50 + 40 * Math.sin(Math.PI / 3));
near(rotated.targets[1].yM, 0);
for (const p of [...rotated.targets, rotated.communicationReceiver]) {
  near(Math.hypot(p.xM - rotated.station.xM, p.yM - rotated.station.yM), p.rangeM);
  assert.ok(
    p.xM > rotated.bounds.xMin &&
      p.xM < rotated.bounds.xMax &&
      p.yM > rotated.bounds.yMin &&
      p.yM < rotated.bounds.yMax,
  );
}
const a = rotated.array;
near(
  Math.hypot(
    a.elementPositions.at(-1).xM - a.elementPositions[0].xM,
    a.elementPositions.at(-1).yM - a.elementPositions[0].yM,
  ),
  a.apertureM,
);
near(a.apertureM, (a.elements - 1) * a.spacingM);
near(a.axis.x * rotated.broadside.x + a.axis.y * rotated.broadside.y, 0);
const high = sceneGeometry({ carrierGHz: 7 }),
  low = sceneGeometry({ carrierGHz: 3.5 });
near(high.array.apertureM, low.array.apertureM / 2);
assert.equal(origin.targets.length, 1);
assert.equal(rotated.targets.length, 2);
console.log(
  "MONET geometry passed: coordinates, rigid rotation/translation, target ranges, array aperture and bounds.",
);
