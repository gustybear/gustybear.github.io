/**
 * Scalar aperture model for the student Beam Lab. All lengths are in wavelengths.
 * Convention: exp(-i omega t), outgoing propagation exp(+i k R), k = 2 pi.
 * The displayed phase is the emitted aperture phase under normal plane-wave
 * illumination (or after ideal compensation of a feed's incident phase).
 * This is an array of scalar point radiators, not a full-wave unit-cell model.
 * Polarization, coupling, element patterns, losses and reactive fields are omitted.
 * Sources: Silva et al., https://doi.org/10.1038/s41598-019-55221-8 ;
 * Davis et al., https://doi.org/10.1364/AO.48.003170 ;
 * Durnin et al., https://doi.org/10.1103/PhysRevLett.58.1499 ;
 * Kashyap et al., https://doi.org/10.1109/OJAP.2020.3034049 ;
 * Yin et al., https://doi.org/10.1109/TAP.2020.2978285 .
 */

const TAU = 2 * Math.PI;
const RAD = Math.PI / 180;

export const DEFAULTS = Object.freeze({
  mode: "steer",
  n: 24,
  spacing: 0.5,
  theta: 20,
  azimuth: 0,
  focusZ: 20,
  focusX: 0,
  cone: 12,
  charge: 1,
  airyStrength: 4,
  splitThetaA: 20,
  splitThetaB: -35,
  splitRelativePhase: 0,
  splitGlobalPhase: 0,
  splitPrephase: "none",
  splitSeed: 17,
  phaseLevels: 0,
  taper: "uniform",
  shape: "circle",
  seed: 7,
  edits: {},
  zSlice: 20,
  zMax: 50,
  xSpan: 16,
  frequency: 28,
});

const finite = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const wrap = (phase) => ((phase % TAU) + TAU) % TAU;

function parameters(input = {}) {
  const p = { ...DEFAULTS, ...input };
  p.n = Math.round(clamp(finite(p.n, 24), 4, 64));
  p.spacing = clamp(finite(p.spacing, 0.5), 0.2, 1.5);
  p.theta = clamp(finite(p.theta, 20), -80, 80);
  p.azimuth = finite(p.azimuth, 0);
  p.focusZ = Math.max(2, finite(p.focusZ, 20));
  p.focusX = finite(p.focusX, 0);
  p.cone = clamp(finite(p.cone, 12), 1, 45);
  p.charge = Math.round(clamp(finite(p.charge, 1), -6, 6));
  p.airyStrength = clamp(finite(p.airyStrength, 4), -30, 30);
  p.splitThetaA = clamp(finite(p.splitThetaA, 20), -80, 80);
  p.splitThetaB = clamp(finite(p.splitThetaB, -35), -80, 80);
  p.splitRelativePhase = finite(p.splitRelativePhase, 0);
  p.splitGlobalPhase = finite(p.splitGlobalPhase, 0);
  p.splitPrephase = p.splitPrephase === "random" ? "random" : "none";
  p.splitSeed = finite(p.splitSeed, 17) >>> 0;
  p.phaseLevels = Math.round(clamp(finite(p.phaseLevels, 0), 0, 256));
  if (p.phaseLevels < 2) p.phaseLevels = 0;
  p.seed = finite(p.seed, 7) >>> 0;
  p.zSlice = Math.max(1, finite(p.zSlice, 20));
  p.zMax = Math.max(2, finite(p.zMax, 50));
  p.xSpan = Math.max(2, finite(p.xSpan, 16));
  p.frequency = Math.max(0.01, finite(p.frequency, 28));
  p.edits = p.edits && typeof p.edits === "object" ? p.edits : {};
  return p;
}

function randomGenerator(seed) {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/**
 * Build cell centers, indexed row*n+column; row 0 is the positive-y edge.
 * width is the physical n*spacing side length, including half a cell at each edge.
 * diameter is the bounding aperture diameter (circle D or square diagonal).
 * Cell phases are radians in [0,2pi). Editing sets an absolute phase in degrees;
 * quantization is applied after the edit, as it would be by a hardware controller.
 * In split mode the common offset is added to all targets, including edits.
 * commandPhase is the quantized control state, prephase is a fixed physically
 * assumed cell/illumination offset, and phase is their outgoing phase sum.
 * targetPhase records the desired outgoing phase before quantization.
 * The optional seeded prephase is uniform on [0,pi). It stays fixed as steering
 * and phase controls change. A new seed means a different prephase layout.
 */
export function createAperture(input = {}) {
  const p = parameters(input);
  const n = p.n,
    spacing = p.spacing,
    width = n * spacing,
    radius = width / 2;
  const sx = Math.sin(p.theta * RAD) * Math.cos(p.azimuth * RAD);
  const sy = Math.sin(p.theta * RAD) * Math.sin(p.azimuth * RAD);
  const random = randomGenerator(p.seed);
  const prephaseRandom = randomGenerator(p.splitSeed);
  const splitSinA = Math.sin(p.splitThetaA * RAD);
  const splitSinB = Math.sin(p.splitThetaB * RAD);
  const elements = [];
  const referenceFocus = Math.hypot(p.focusX, p.focusZ);

  for (let row = 0; row < n; row++) {
    const y = ((n - 1) / 2 - row) * spacing;
    for (let col = 0; col < n; col++) {
      const x = (col - (n - 1) / 2) * spacing;
      const index = row * n + col;
      // Advance over all nominal cells, including masked-out circular corners,
      // so a retained cell keeps its prephase when the aperture shape changes.
      const fixedPrephase = Math.PI * prephaseRandom();
      const r = Math.hypot(x, y);
      if (p.shape !== "square" && r > radius) continue;
      const amplitude = p.taper === "gaussian" ? Math.exp(-2 * (r / radius) ** 2) : 1;
      const beam = p.mode === "split" ? ((row + col) % 2 === 0 ? "A" : "B") : "";
      let phase = 0;
      switch (p.mode) {
        case "steer":
          phase = TAU * (x * sx + y * sy);
          break;
        case "focus":
          phase = -TAU * (Math.hypot(x - p.focusX, y, p.focusZ) - referenceFocus);
          break;
        case "bessel":
          phase = -TAU * r * Math.sin(p.cone * RAD);
          break;
        case "airy":
          // Finite-aperture cubic-phase hologram + a quadratic Fourier-lens phase.
          // The Airy-like caustic forms around z=focusZ. It is not an infinite,
          // ideal propagation-invariant Airy beam. Cubic phase alone is not enough.
          phase = p.airyStrength * (x / radius) ** 3 - (TAU * (x * x + y * y)) / (2 * p.focusZ);
          break;
        case "vortex":
          // A helical phase plus a spherical lens creates a focused ring around
          // an axial null. Zero charge reduces to the ordinary on-axis focus.
          phase = p.charge * Math.atan2(y, x) - TAU * (Math.hypot(x, y, p.focusZ) - p.focusZ);
          break;
        case "split": {
          // Two checkerboard-interleaved subapertures, independently steered in
          // the x-z plane. This is cell assignment, not phase superposition.
          // Their coherent fields are summed by the same propagator as all modes.
          phase =
            TAU * x * (beam === "A" ? splitSinA : splitSinB) +
            (beam === "B" ? p.splitRelativePhase * RAD : 0);
          break;
        }
        case "random":
          phase = TAU * random();
          break;
        case "custom":
        default:
          phase = 0;
      }
      if (
        Object.prototype.hasOwnProperty.call(p.edits, index) &&
        Number.isFinite(Number(p.edits[index]))
      ) {
        phase = Number(p.edits[index]) * RAD;
      }
      if (p.mode === "split") phase += p.splitGlobalPhase * RAD;
      const targetPhase = wrap(phase);
      const prephase = p.mode === "split" && p.splitPrephase === "random" ? fixedPrephase : 0;
      let commandPhase = wrap(targetPhase - prephase);
      if (p.phaseLevels)
        commandPhase = wrap(
          (Math.round((commandPhase / TAU) * p.phaseLevels) * TAU) / p.phaseLevels,
        );
      // Compensation is essential: adding arbitrary random phase noise to a
      // computed mask would distort the intended beams. With continuous phase,
      // prephase + (target - prephase) reproduces the exact target. With 1-bit
      // control it can break the real-aperture conjugate symmetry, but it does
      // not guarantee lower sidelobes or improve every finite-array realization.
      phase = p.phaseLevels ? wrap(prephase + commandPhase) : targetPhase;
      elements.push({ index, x, y, amplitude, phase, commandPhase, prephase, beam, targetPhase });
    }
  }
  return {
    elements,
    n,
    spacing,
    width,
    diameter: p.shape === "square" ? Math.SQRT2 * width : width,
  };
}

/** Coherent spherical-wave sum. z >= 1 wavelength is used in displayed maps. */
export function fieldAt(elements, x, y, z) {
  let real = 0,
    imag = 0;
  for (const element of elements) {
    const distance = Math.max(1e-9, Math.hypot(x - element.x, y - element.y, z));
    const phase = element.phase + TAU * distance;
    const amplitude = element.amplitude / distance;
    real += amplitude * Math.cos(phase);
    imag += amplitude * Math.sin(phase);
  }
  return { real, imag, power: real * real + imag * imag };
}

/** Far-field array factor. theta is signed from broadside in the chosen azimuth. */
export function farFieldAt(elements, thetaDegrees, azimuthDegrees = 0) {
  const sx = Math.sin(thetaDegrees * RAD) * Math.cos(azimuthDegrees * RAD);
  const sy = Math.sin(thetaDegrees * RAD) * Math.sin(azimuthDegrees * RAD);
  let real = 0,
    imag = 0;
  for (const element of elements) {
    const phase = element.phase - TAU * (element.x * sx + element.y * sy);
    real += element.amplitude * Math.cos(phase);
    imag += element.amplitude * Math.sin(phase);
  }
  return { real, imag, power: real * real + imag * imag };
}

// The map loop avoids object access and Math.hypot overhead per cell per pixel.
function preparedField(elements) {
  const count = elements.length;
  const xs = new Float64Array(count),
    ys = new Float64Array(count);
  const re = new Float64Array(count),
    im = new Float64Array(count);
  elements.forEach((e, i) => {
    xs[i] = e.x;
    ys[i] = e.y;
    re[i] = e.amplitude * Math.cos(e.phase);
    im[i] = e.amplitude * Math.sin(e.phase);
  });
  return (x, y, z) => {
    let real = 0,
      imag = 0;
    const zz = z * z;
    for (let i = 0; i < count; i++) {
      const dx = x - xs[i],
        dy = y - ys[i];
      const distance = Math.sqrt(dx * dx + dy * dy + zz);
      const phase = TAU * distance;
      const c = Math.cos(phase) / distance,
        s = Math.sin(phase) / distance;
      real += re[i] * c - im[i] * s;
      imag += re[i] * s + im[i] * c;
    }
    return real * real + imag * imag;
  };
}

/**
 * Maps contain raw scalar intensity, not measured gain or efficiency.
 * xSpan is the half-span: x and y range from -xSpan to +xSpan.
 * Each view must state its normalization; normalizing by its peak is appropriate
 * for shape exploration, but must never be presented as absolute power.
 */
export function simulate(input = {}) {
  const p = parameters(input);
  const aperture = createAperture(p);
  const intensity = preparedField(aperture.elements);
  const xz = {
    width: 121,
    height: 101,
    values: [],
    xMin: -p.xSpan,
    xMax: p.xSpan,
    zMin: 1,
    zMax: p.zMax,
  };
  for (let row = 0; row < xz.height; row++) {
    const z = xz.zMax - (row / (xz.height - 1)) * (xz.zMax - xz.zMin);
    for (let col = 0; col < xz.width; col++) {
      const x = xz.xMin + (col / (xz.width - 1)) * (xz.xMax - xz.xMin);
      xz.values.push(intensity(x, 0, z));
    }
  }
  const xy = {
    width: 101,
    height: 101,
    values: [],
    xMin: -p.xSpan,
    xMax: p.xSpan,
    yMin: -p.xSpan,
    yMax: p.xSpan,
    z: p.zSlice,
  };
  for (let row = 0; row < xy.height; row++) {
    const y = xy.yMax - (row / (xy.height - 1)) * (xy.yMax - xy.yMin);
    for (let col = 0; col < xy.width; col++) {
      const x = xy.xMin + (col / (xy.width - 1)) * (xy.xMax - xy.xMin);
      xy.values.push(intensity(x, y, xy.z));
    }
  }
  const far = { angles: [], power: [] };
  for (let theta = -80; theta <= 80; theta += 0.5) {
    far.angles.push(theta);
    far.power.push(farFieldAt(aperture.elements, theta, 0).power);
  }
  const maximumFar = Math.max(...far.power);
  const peakIndex = far.power.indexOf(maximumFar);
  const lambdaMm = 299.792458 / p.frequency;
  return {
    aperture,
    xz,
    xy,
    far,
    metrics: {
      elementCount: aperture.elements.length,
      widthLambda: aperture.width,
      apertureMm: aperture.width * lambdaMm,
      wavelengthMm: lambdaMm,
      farFieldBoundaryLambda: 2 * aperture.diameter ** 2,
      besselRangeLambda: aperture.width / 2 / Math.tan(p.cone * RAD),
      farPeakAngle: far.angles[peakIndex],
      farPeakPower: maximumFar,
      xzPeakPower: Math.max(...xz.values),
      xyPeakPower: Math.max(...xy.values),
      normalization: "Raw scalar intensities; display each map relative to its own peak.",
    },
  };
}
