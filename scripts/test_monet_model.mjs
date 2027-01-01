import assert from "node:assert/strict";
import { simulate, radarBudget, fft, C } from "../static/monet-lab/model.mjs";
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
console.log(
  "MONET model passed: transform/matched-filter roundtrips, EVM/noise, clipping, CFO, composite modes, determinism, radar scaling and localization.",
);
