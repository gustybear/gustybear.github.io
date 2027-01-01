import assert from "node:assert/strict";
import {
  simulate,
  radarBudget,
  fft,
  channelNoise,
  normalizeConfig,
  C,
} from "../static/monet-lab/model.mjs";
const ri = new Float64Array(16),
  rq = new Float64Array(16);
ri[0] = 1;
fft(ri, rq);
assert(ri.every((v) => Math.abs(v - 1) < 1e-12));
fft(ri, rq, true);
assert(Math.abs(ri[0] - 1) < 1e-12);
assert(ri.slice(1).every((v) => Math.abs(v) < 1e-12));
const b = radarBudget({ bandwidthMHz: 20, targetRangeM: 100 });
assert(Math.abs(b.rangeResolutionM - C / 40e6) < 1e-10);
const twiceR = radarBudget({ bandwidthMHz: 20, targetRangeM: 200 });
assert(Math.abs(b.targets[0].postSnrDb - twiceR.targets[0].postSnrDb - 40 * Math.log10(2)) < 1e-10);
const twiceB = radarBudget({ bandwidthMHz: 40, targetRangeM: 100 });
assert(
  Math.abs(b.targets[0].postSnrDb - twiceB.targets[0].postSnrDb) < 1e-10,
  "Fixed power/time must preserve energy SNR when B changes",
);
assert(Math.abs(twiceB.noisePowerDbm - b.noisePowerDbm - 10 * Math.log10(2)) < 1e-10);
const twiceT = radarBudget({ bandwidthMHz: 20, targetRangeM: 100, integrationMs: 2 });
assert(Math.abs(twiceT.targets[0].postSnrDb - b.targets[0].postSnrDb - 10 * Math.log10(2)) < 1e-10);
const more = radarBudget({ bandwidthMHz: 20, targetRangeM: 100, elements: 24 });
assert.equal(
  more.targets[0].postSnrDb,
  b.targets[0].postSnrDb,
  "Array gain already included in total gain",
);
assert(more.angularResolutionDeg < b.angularResolutionDeg);
for (const waveform of ["ofdm", "dftsofdm", "otfs", "afdm"]) {
  const x = simulate({ waveform, commSnrDb: 100, clipDb: 40 });
  assert(x.communications.evmPercent < 0.01, `${waveform} transform roundtrip`);
  assert.equal(x.communications.serPercent, 0);
}
const quiet = simulate({ commSnrDb: 100, clipDb: 40 });
const sc = simulate({ waveform: "single", commSnrDb: 100, clipDb: 40 });
assert(sc.communications.evmPercent < 1, "RRC matched filter roundtrip");
const noisy = simulate({ commSnrDb: 15, clipDb: 40 });
assert(noisy.communications.evmPercent > quiet.communications.evmPercent * 10);
assert(
  Math.abs(noisy.communications.evmPercent - 100 * Math.sqrt(0.5 * 10 ** (-15 / 10))) < 1.5,
  "Occupied OFDM carrier AWGN normalization",
);
const clipped = simulate({ commSnrDb: 100, clipDb: 0 });
assert(clipped.communications.evmPercent > 5);
assert(clipped.communications.clippedPercent > 5);
const shifted = simulate({ commSnrDb: 100, clipDb: 40, cfoPercent: 2 });
assert(shifted.communications.evmPercent > 5);
const composite = simulate({
  waveform: "composite",
  sensingFraction: 0.3,
  commSnrDb: 100,
  clipDb: 40,
});
assert(composite.communications.evmPercent > 20);
const chirp = simulate({ waveform: "chirp" });
assert.equal(chirp.communications.evmPercent, null);
assert.equal(chirp.communications.hasData, false);
assert.equal(
  simulate({ waveform: "composite", sensingFraction: 1 }).communications.evmPercent,
  null,
);
assert.deepEqual(noisy, simulate({ commSnrDb: 15, clipDb: 40 }), "Seed repeatability");
const target = simulate({
  targetRangeM: 100,
  targetAngleDeg: 20,
  targetRcsDbsm: 0,
  txPowerDbm: 20,
  bandwidthMHz: 50,
});
assert(Math.abs(target.radar.peakRangeM - 100) < 1);
assert(Math.abs(target.radar.peakAngleDeg - 20) <= 1);
assert(target.radar.detections.length > 0);
for (const waveform of ["ofdm", "single", "chirp", "composite", "otfs", "dftsofdm", "afdm"]) {
  const x = simulate({
    waveform,
    bandwidthMHz: 100,
    elements: 32,
    secondTarget: true,
    targetRangeM: 300,
    targetAngleDeg: 60,
  });
  assert(x.radar.map.powerDb.every((row) => row.every(Number.isFinite)));
  assert(x.spectrum.txDb.every(Number.isFinite));
  assert(x.spectrum.rxDb.every(Number.isFinite));
}
const stats = (noise) => {
  let energy = 0,
    fourth = 0,
    lag = 0;
  for (let n = 0; n < noise.i.length; n++) {
    const p = noise.i[n] ** 2 + noise.q[n] ** 2;
    energy += p;
    fourth += p * p;
    if (n) lag += noise.i[n] * noise.i[n - 1] + noise.q[n] * noise.q[n - 1];
  }
  const mean = energy / noise.i.length;
  return { mean, kurtosis: fourth / noise.i.length / (mean * mean), correlation: lag / energy };
};
const baseline = simulate({ commSnrDb: 20, phaseNoiseDeg: 6, cfoPercent: 3 });
const samples = {};
for (const noiseType of ["awgn", "colored", "impulsive"]) {
  const cfg = { noiseType, commSnrDb: 20, phaseNoiseDeg: 6, cfoPercent: 3 };
  const x = simulate(cfg),
    n = channelNoise(cfg, 32768);
  samples[noiseType] = stats(n);
  assert(
    Math.abs(samples[noiseType].mean - 0.01) < 1e-13,
    `${noiseType}: identical actual noise power`,
  );
  assert(Math.abs(x.noise.relativePowerDb + 20) < 1e-10);
  assert.equal(x.noise.i.length, 512);
  assert(x.noise.i.every(Number.isFinite) && x.noise.powerDb.every(Number.isFinite));
  assert.deepEqual(x.time.i, baseline.time.i, "Noise controls must not change TX samples");
  assert.deepEqual(x.radar, baseline.radar, "Noise type must not silently change sensing noise");
  for (let k = 0; k < x.time.rxI.length; k++) {
    assert(
      Math.abs(x.time.rxI[k] - x.noise.i[k] - (baseline.time.rxI[k] - baseline.noise.i[k])) < 1e-12,
    );
    assert(
      Math.abs(x.time.rxQ[k] - x.noise.q[k] - (baseline.time.rxQ[k] - baseline.noise.q[k])) < 1e-12,
    );
  }
  assert.deepEqual(
    x.noise,
    simulate(cfg).noise,
    "Noise realization repeats exactly for fixed seed",
  );
}
assert(Math.abs(samples.awgn.correlation) < 0.03, "White noise should be uncorrelated");
assert(Math.abs(samples.colored.correlation - 0.85) < 0.025, "AR1 correlation must follow rho");
assert(samples.awgn.kurtosis > 1.8 && samples.awgn.kurtosis < 2.2);
assert(samples.impulsive.kurtosis > 8, "Gaussian mixture must retain heavy tails after scaling");
const whiteColored = stats(channelNoise({ noiseType: "colored", noiseCorrelation: 0 }, 32768));
assert(Math.abs(whiteColored.correlation) < 0.03, "Zero AR coefficient yields white noise");
const low = simulate({ noiseType: "impulsive", commSnrDb: 10 }),
  high = simulate({ noiseType: "impulsive", commSnrDb: 30 });
for (let n = 0; n < low.noise.i.length; n++)
  assert(Math.abs(low.noise.i[n] - 10 * high.noise.i[n]) < 1e-12);
assert(Math.abs(high.noise.relativePowerDb - low.noise.relativePowerDb + 20) < 1e-10);
const moved = simulate({
  commSnrDb: 20,
  phaseNoiseDeg: 6,
  cfoPercent: 3,
  stationXM: 80,
  stationYM: -30,
  headingDeg: 90,
  commRangeM: 250,
});
assert.deepEqual(
  moved.radar,
  baseline.radar,
  "Scene translation/rotation leaves relative monostatic sensing invariant",
);
assert.deepEqual(
  moved.time,
  baseline.time,
  "Illustrative communication placement leaves manual-SNR link invariant",
);
assert.equal(normalizeConfig({ noiseType: "unknown" }).noiseType, "awgn");
assert.equal(normalizeConfig({ noiseCorrelation: 3 }).noiseCorrelation, 0.98);
assert.equal(normalizeConfig({ impulseProbability: -1 }).impulseProbability, 0.001);
console.log(
  "MONET model passed: transforms, EVM, all three noise models and power/statistics, independent random streams, scene invariance, radar scaling and localization.",
);
