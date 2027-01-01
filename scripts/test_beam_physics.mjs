import assert from "node:assert/strict";
import {
  DEFAULTS,
  createAperture,
  fieldAt,
  farFieldAt,
  simulate,
} from "../static/beam-lab/physics.mjs";

const close = (a, b, tolerance = 1e-10) =>
  assert.ok(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const relativeDifference = (a, b) => Math.abs(a - b) / Math.max(1, Math.abs(b));

// Coherent steering catches a sign inversion in either the mask or propagation.
for (const theta of [-30, 0, 25]) {
  const a = createAperture({ mode: "steer", theta, shape: "square", n: 16 });
  const coherent = a.elements.reduce((sum, e) => sum + e.amplitude, 0) ** 2;
  close(farFieldAt(a.elements, theta).power, coherent);
  if (theta !== 0) assert.ok(farFieldAt(a.elements, -theta).power < coherent * 0.02);
}

// General azimuth and x/y orientation must also agree, not just the default cut.
{
  const a = createAperture({ mode: "steer", theta: 25, azimuth: 60 });
  close(farFieldAt(a.elements, 25, 60).power, a.elements.length ** 2);
  assert.ok(a.elements[0].y > 0);
}

// At a near-field target every element's propagated phase is identical. The
// physical intensity maximum can shift in z because amplitudes vary with range;
// testing coherence at the specified target is the relevant exact invariant.
for (const focusX of [0, 4]) {
  const focusZ = 18;
  const a = createAperture({ mode: "focus", focusX, focusZ });
  const coherent =
    a.elements.reduce((sum, e) => sum + e.amplitude / Math.hypot(e.x - focusX, e.y, focusZ), 0) **
    2;
  close(fieldAt(a.elements, focusX, 0, focusZ).power, coherent);
}

// Symmetry gives an axial null for a charge-one vortex on an even centered grid.
{
  const focusZ = 20;
  const a = createAperture({ mode: "vortex", charge: 1, shape: "circle", focusZ });
  assert.ok(farFieldAt(a.elements, 0).power < 1e-20);
  assert.ok(fieldAt(a.elements, 0, 0, focusZ).power < 1e-20);
  const radial = Array.from(
    { length: 101 },
    (_, i) => fieldAt(a.elements, i * 0.05, 0, focusZ).power,
  );
  const peak = radial.indexOf(Math.max(...radial));
  assert.ok(peak > 10 && peak < 60, "Focused vortex must have a finite off-axis ring");
  assert.ok(radial[peak] > 100, "Focused ring should show coherent concentration");
  close(fieldAt(a.elements, 1.35, 0, focusZ).power, fieldAt(a.elements, 0, 1.35, focusZ).power);

  const zero = createAperture({ mode: "vortex", charge: 0, focusZ });
  const focus = createAperture({ mode: "focus", focusX: 0, focusZ });
  assert.deepEqual(zero, focus);
  const coherent =
    zero.elements.reduce((sum, e) => sum + e.amplitude / Math.hypot(e.x, e.y, focusZ), 0) ** 2;
  close(fieldAt(zero.elements, 0, 0, focusZ).power, coherent);
}

// An inward axicon phase builds an axial Bessel-like zone; reversing its sign
// sends the conical waves outward. Symmetric split targets have equal beams.
{
  const a = createAperture({ mode: "bessel", n: 24 });
  const outward = a.elements.map((e) => ({ ...e, phase: -e.phase }));
  assert.ok(fieldAt(a.elements, 0, 0, 15).power > 50 * fieldAt(outward, 0, 0, 15).power);
  const b = createAperture({ mode: "split", splitThetaA: 20, splitThetaB: -20 });
  close(farFieldAt(b.elements, 20).power, farFieldAt(b.elements, -20).power);
  assert.ok(farFieldAt(b.elements, 20).power > 50 * farFieldAt(b.elements, 0).power);
}

// Every checkerboard subarray is coherent at its own independently chosen
// target, even when both desired beams are on the same side of broadside.
{
  const p = { mode: "split", n: 24, shape: "square", splitThetaA: 10, splitThetaB: 35 };
  const a = createAperture(p);
  for (const [beam, theta] of [
    ["A", 10],
    ["B", 35],
  ]) {
    const subarray = a.elements.filter((e) => e.beam === beam);
    assert.equal(subarray.length, (p.n * p.n) / 2);
    const coherent = subarray.reduce((sum, e) => sum + e.amplitude, 0) ** 2;
    close(farFieldAt(subarray, theta).power, coherent);
    assert.ok(farFieldAt(subarray, -theta).power < coherent * 0.03);
  }
  a.elements.forEach((e) => {
    const row = Math.floor(e.index / p.n),
      col = e.index % p.n;
    assert.equal(e.beam, (row + col) % 2 === 0 ? "A" : "B");
    close(e.phase, e.commandPhase);
    close(e.prephase, 0);
  });
  for (const theta of [10, 35]) {
    assert.ok(farFieldAt(a.elements, theta).power > 30 * farFieldAt(a.elements, -theta).power);
  }

  // Identical targets and relative phase collapse to the complete single beam.
  const same = createAperture({ ...p, splitThetaA: 20, splitThetaB: 20 });
  const steer = createAperture({ ...p, mode: "steer", theta: 20 });
  same.elements.forEach((e, i) => close(e.phase, steer.elements[i].phase));
}

// A relative offset rotates only B; the array still adds complex fields. Equal
// directions with a 180-degree B shift cancel on axis for equal subarray sizes.
{
  const p = { mode: "split", shape: "square", splitThetaA: 15, splitThetaB: 15 };
  const a = createAperture({ ...p, splitRelativePhase: 180 });
  assert.ok(farFieldAt(a.elements, 15).power < 1e-20);
  for (const beam of ["A", "B"]) {
    const subarray = a.elements.filter((e) => e.beam === beam);
    close(farFieldAt(subarray, 15).power, subarray.length ** 2);
  }
}

// A common phase offset cannot change a continuous intensity pattern, including
// masks with manual target edits, but shifting before quantization can change
// the selected hardware states and hence the quantized pattern.
{
  const p = { mode: "split", splitThetaA: 10, splitThetaB: 35, edits: { 100: 75 } };
  const a = createAperture(p);
  const b = createAperture({ ...p, splitGlobalPhase: 47 });
  for (const theta of [-35, -10, 0, 10, 35, 60]) {
    close(farFieldAt(a.elements, theta).power, farFieldAt(b.elements, theta).power);
  }
  close(fieldAt(a.elements, 2, -1, 20).power, fieldAt(b.elements, 2, -1, 20).power);
  const aq = createAperture({ ...p, phaseLevels: 2 });
  const bq = createAperture({ ...p, phaseLevels: 2, splitGlobalPhase: 47 });
  assert.ok(aq.elements.some((e, i) => e.commandPhase !== bq.elements[i].commandPhase));
  assert.ok(
    relativeDifference(farFieldAt(aq.elements, 10).power, farFieldAt(bq.elements, 10).power) > 1e-4,
  );
}

// Prephasing is a fixed hardware/illumination assumption. Exact compensation
// makes continuous fields identical, while the quantized command remains a
// legal hardware state and the outgoing phase includes the physical prephase.
{
  const p = { mode: "split", splitThetaA: 10, splitThetaB: 35, splitSeed: 17 };
  const plain = createAperture(p);
  const prephased = createAperture({ ...p, splitPrephase: "random" });
  const shifted = createAperture({
    ...p,
    splitPrephase: "random",
    splitThetaB: -25,
    phaseLevels: 2,
  });
  const square = createAperture({ ...p, splitPrephase: "random", shape: "square" });
  prephased.elements.forEach((e, i) => {
    close(e.phase, plain.elements[i].phase);
    assert.ok(e.prephase >= 0 && e.prephase < Math.PI);
    close(e.prephase, shifted.elements[i].prephase);
    close(e.prephase, square.elements[e.index].prephase);
    close(Math.cos(e.phase), Math.cos(e.commandPhase + e.prephase));
    close(Math.sin(e.phase), Math.sin(e.commandPhase + e.prephase));
  });
  for (const theta of [-40, -10, 0, 10, 35, 60]) {
    close(farFieldAt(plain.elements, theta).power, farFieldAt(prephased.elements, theta).power);
  }
  shifted.elements.forEach((e) => {
    assert.ok(e.commandPhase === 0 || e.commandPhase === Math.PI);
    close(Math.cos(e.phase), Math.cos(e.commandPhase + e.prephase));
    close(Math.sin(e.phase), Math.sin(e.commandPhase + e.prephase));
  });
  const repeated = createAperture({ ...p, splitPrephase: "random" });
  const reseeded = createAperture({ ...p, splitPrephase: "random", splitSeed: 18 });
  assert.deepEqual(repeated, prephased);
  assert.ok(reseeded.elements.some((e, i) => e.prephase !== prephased.elements[i].prephase));
}

// A plain 0/pi aperture has a conjugate-symmetric far-field intensity for every
// mask; no global threshold or relative-target offset can remove its mirror
// lobes. Fixed nonuniform physical prephases can break that symmetry.
{
  const p = {
    mode: "split",
    splitThetaA: 10,
    splitThetaB: 35,
    phaseLevels: 2,
    splitRelativePhase: 29,
    splitGlobalPhase: 47,
  };
  const plain = createAperture(p);
  const prephased = createAperture({ ...p, splitPrephase: "random", splitSeed: 17 });
  for (let theta = 0; theta <= 80; theta += 2.5) {
    close(farFieldAt(plain.elements, theta).power, farFieldAt(plain.elements, -theta).power);
  }
  const a = farFieldAt(prephased.elements, 35).power;
  const mirror = farFieldAt(prephased.elements, -35).power;
  assert.ok(Math.abs(a - mirror) > 0.1 * Math.max(a, mirror));
}

// Split-only controls must not change any other preset's physical cell state.
for (const mode of ["steer", "focus", "bessel", "airy", "vortex", "random", "custom"]) {
  const plain = createAperture({ mode });
  const changed = createAperture({
    mode,
    splitThetaA: -60,
    splitThetaB: 45,
    splitRelativePhase: 71,
    splitGlobalPhase: 124,
    splitPrephase: "random",
    splitSeed: 999,
  });
  assert.deepEqual(plain, changed);
  plain.elements.forEach((e) => {
    assert.equal(e.beam, "");
    close(e.prephase, 0);
  });
}

// Phase edits are absolute and applied before quantization.
{
  const a = createAperture({
    mode: "focus",
    n: 8,
    shape: "square",
    phaseLevels: 4,
    edits: { 0: 80, 1: 200, 2: 359 },
  });
  close(a.elements[0].phase, Math.PI / 2);
  close(a.elements[1].phase, Math.PI);
  close(a.elements[2].phase, 0);
  a.elements.forEach((e) => close(e.phase / (Math.PI / 2), Math.round(e.phase / (Math.PI / 2))));
}

// Nearest-level quantization keeps each phase error within pi/L, giving a
// coherent-power lower bound cos²(pi/L) relative to the continuous focus.
{
  const p = { mode: "focus", focusX: 3, focusZ: 18 };
  const ideal = fieldAt(createAperture(p).elements, p.focusX, 0, p.focusZ).power;
  for (const phaseLevels of [4, 8]) {
    const quantized = fieldAt(
      createAperture({ ...p, phaseLevels }).elements,
      p.focusX,
      0,
      p.focusZ,
    ).power;
    assert.ok(quantized <= ideal * (1 + 1e-12));
    assert.ok(quantized >= ideal * Math.cos(Math.PI / phaseLevels) ** 2);
  }
}

// Flipping cubic strength mirrors the entire Airy-like field in x, including
// discretized masks. This verifies the cubic phase sign without imposing an
// ideal infinite-aperture Airy trajectory on this finite physical aperture.
for (const phaseLevels of [0, 2, 4, 8]) {
  const positive = createAperture({ mode: "airy", airyStrength: 4, phaseLevels });
  const negative = createAperture({ mode: "airy", airyStrength: -4, phaseLevels });
  for (const [x, y, z] of [
    [2.3, 0.7, 28],
    [-1.2, -0.5, 20],
    [3, 1, 35],
  ]) {
    close(
      fieldAt(positive.elements, x, y, z).power,
      fieldAt(negative.elements, -x, y, z).power,
      1e-9,
    );
  }
}

// A seeded randomized mask should reproduce exactly; a changed seed must differ.
{
  const a = createAperture({ mode: "random", seed: 42 });
  const b = createAperture({ mode: "random", seed: 42 });
  const c = createAperture({ mode: "random", seed: 43 });
  assert.deepEqual(a, b);
  assert.notEqual(a.elements[0].phase, c.elements[0].phase);
}

for (const mode of ["steer", "focus", "bessel", "airy", "vortex", "split", "random", "custom"]) {
  const a = createAperture({ ...DEFAULTS, mode });
  assert.ok(a.elements.length > 0);
  a.elements.forEach((e) => {
    assert.ok(Number.isFinite(e.phase) && e.phase >= 0 && e.phase < 2 * Math.PI);
    assert.ok(e.amplitude > 0 && e.amplitude <= 1);
  });
  assert.ok(Number.isFinite(fieldAt(a.elements, 1, 2, 3).power));
}

// Verify the optimized map evaluator against the public reference sum, including
// row orientation and a nontrivial off-center slice point.
{
  const result = simulate({
    mode: "focus",
    n: 8,
    shape: "square",
    focusX: 2,
    focusZ: 12,
    zSlice: 10,
    xSpan: 8,
  });
  assert.equal(result.xz.values.length, 121 * 101);
  assert.equal(result.xy.values.length, 101 * 101);
  assert.equal(result.far.angles.length, 321);
  for (const view of [result.xz, result.xy])
    assert.ok(view.values.every((value) => Number.isFinite(value) && value >= 0));
  const { aperture, xz, xy } = result;
  close(xz.values[0], fieldAt(aperture.elements, xz.xMin, 0, xz.zMax).power, 1e-9);
  close(xz.values.at(-1), fieldAt(aperture.elements, xz.xMax, 0, xz.zMin).power, 1e-9);
  close(xy.values[0], fieldAt(aperture.elements, xy.xMin, xy.yMax, xy.z).power, 1e-9);
  const row = 37,
    col = 68;
  const x = xy.xMin + (col / 100) * (xy.xMax - xy.xMin);
  const y = xy.yMax - (row / 100) * (xy.yMax - xy.yMin);
  assert.ok(
    relativeDifference(xy.values[row * 101 + col], fieldAt(aperture.elements, x, y, xy.z).power) <
      1e-9,
  );
}

console.log(
  "Beam physics: steering/focusing, focused vortex, Bessel, asymmetric checkerboard split, coherent interference, global-phase invariance, compensated prephase, 1-bit symmetry, Airy mirror symmetry, edits, quantization, determinism, and field maps passed.",
);
