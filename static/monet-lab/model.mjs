export const C = 299792458;
const K = 1.380649e-23,
  T = 290,
  TAU = 2 * Math.PI,
  db = (x) => 10 * Math.log10(Math.max(x, 1e-30)),
  lin = (x) => 10 ** (x / 10),
  sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
export const defaultConfig = Object.freeze({
  waveform: "ofdm",
  modulation: 16,
  bandwidthMHz: 20,
  carrierGHz: 3.5,
  commSnrDb: 25,
  noiseType: "awgn",
  noiseCorrelation: 0.85,
  impulseProbability: 0.02,
  impulseBoostDb: 20,
  stationXM: 0,
  stationYM: 0,
  headingDeg: 0,
  commRangeM: 160,
  commAngleDeg: -35,
  cfoPercent: 0,
  phaseNoiseDeg: 0,
  clipDb: 12,
  sensingFraction: 0.25,
  txPowerDbm: 10,
  gainDb: 8,
  noiseFigureDb: 6,
  lossDb: 3,
  integrationMs: 1,
  elements: 12,
  targetRangeM: 120,
  targetAngleDeg: 12,
  targetRcsDbsm: -10,
  secondTarget: false,
  secondRangeM: 135,
  secondAngleDeg: -10,
  secondRcsDbsm: -12,
  seed: 361,
  pfa: 0.0001,
});
export function normalizeConfig(input = {}) {
  const c = { ...defaultConfig, ...input };
  if (!["ofdm", "single", "chirp", "composite", "otfs", "dftsofdm", "afdm"].includes(c.waveform))
    c.waveform = "ofdm";
  c.modulation = [4, 16, 64].includes(Number(c.modulation)) ? Number(c.modulation) : 16;
  if (!["awgn", "colored", "impulsive"].includes(c.noiseType)) c.noiseType = "awgn";
  const limits = {
    bandwidthMHz: [1, 100],
    carrierGHz: [1, 30],
    commSnrDb: [-10, 100],
    noiseCorrelation: [0, 0.98],
    impulseProbability: [0.001, 0.2],
    impulseBoostDb: [3, 30],
    stationXM: [-200, 200],
    stationYM: [-200, 200],
    headingDeg: [-180, 180],
    commRangeM: [10, 300],
    commAngleDeg: [-60, 60],
    cfoPercent: [-25, 25],
    phaseNoiseDeg: [0, 30],
    clipDb: [0, 40],
    sensingFraction: [0, 1],
    txPowerDbm: [-10, 30],
    gainDb: [0, 30],
    noiseFigureDb: [0, 20],
    lossDb: [0, 20],
    integrationMs: [0.01, 10],
    elements: [4, 32],
    targetRangeM: [10, 300],
    targetAngleDeg: [-60, 60],
    targetRcsDbsm: [-30, 20],
    secondRangeM: [10, 300],
    secondAngleDeg: [-60, 60],
    secondRcsDbsm: [-30, 20],
    seed: [1, 2147483647],
    pfa: [1e-7, 0.01],
  };
  for (const [key, [a, b]] of Object.entries(limits))
    c[key] = Number.isFinite(Number(c[key]))
      ? Math.max(a, Math.min(b, Number(c[key])))
      : defaultConfig[key];
  c.elements = Math.round(c.elements);
  c.seed = Math.round(c.seed);
  c.secondTarget = !!c.secondTarget;
  return c;
}
function random(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    uniform,
    normal: () => Math.sqrt(-2 * Math.log(Math.max(1e-12, uniform()))) * Math.cos(TAU * uniform()),
  };
}
export function fft(real, imag, inverse = false) {
  const n = real.length;
  if (n < 1 || n & (n - 1)) throw Error("FFT length must be a power of two");
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const phase = ((inverse ? 1 : -1) * TAU) / len,
      wr0 = Math.cos(phase),
      wi0 = Math.sin(phase);
    for (let start = 0; start < n; start += len) {
      let wr = 1,
        wi = 0;
      for (let j = 0; j < len / 2; j++) {
        const a = start + j,
          b = a + len / 2,
          tr = wr * real[b] - wi * imag[b],
          ti = wr * imag[b] + wi * real[b];
        real[b] = real[a] - tr;
        imag[b] = imag[a] - ti;
        real[a] += tr;
        imag[a] += ti;
        const next = wr * wr0 - wi * wi0;
        wi = wr * wi0 + wi * wr0;
        wr = next;
      }
    }
  }
  if (inverse)
    for (let i = 0; i < n; i++) {
      real[i] /= n;
      imag[i] /= n;
    }
}
function ufft(i, q, inverse = false) {
  fft(i, q, inverse);
  const a = inverse ? Math.sqrt(i.length) : 1 / Math.sqrt(i.length);
  for (let n = 0; n < i.length; n++) {
    i[n] *= a;
    q[n] *= a;
  }
}
function rotate(i, q, n, p) {
  const a = i[n],
    b = q[n],
    co = Math.cos(p),
    si = Math.sin(p);
  i[n] = a * co - b * si;
  q[n] = a * si + b * co;
}
function constellation(m) {
  const side = Math.sqrt(m),
    scale = Math.sqrt((2 * (m - 1)) / 3),
    points = [];
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++)
      points.push({ i: (2 * x - side + 1) / scale, q: (2 * y - side + 1) / scale });
  return points;
}
function meanPower(i, q) {
  let p = 0;
  for (let n = 0; n < i.length; n++) p += i[n] ** 2 + q[n] ** 2;
  return p / i.length;
}
function rrc() {
  const h = [],
    sps = 4,
    beta = 0.25,
    span = 32;
  for (let n = (-span * sps) / 2; n <= (span * sps) / 2; n++) {
    const t = n / sps;
    if (Math.abs(t) < 1e-10) h.push(1 + beta * (4 / Math.PI - 1));
    else if (Math.abs(Math.abs(4 * beta * t) - 1) < 1e-10)
      h.push(
        (beta / Math.sqrt(2)) *
          ((1 + 2 / Math.PI) * Math.sin(Math.PI / (4 * beta)) +
            (1 - 2 / Math.PI) * Math.cos(Math.PI / (4 * beta))),
      );
    else
      h.push(
        (Math.sin(Math.PI * t * (1 - beta)) + 4 * beta * t * Math.cos(Math.PI * t * (1 + beta))) /
          (Math.PI * t * (1 - (4 * beta * t) ** 2)),
      );
  }
  const energy = Math.sqrt(h.reduce((s, v) => s + v * v, 0));
  return h.map((v) => v / energy);
}
function makeSignal(c, rng) {
  const ideal = constellation(c.modulation),
    reference = [],
    B = c.bandwidthMHz * 1e6;
  const sym = () => {
    const s = ideal[Math.floor(rng.uniform() * ideal.length)];
    reference.push({ ...s });
    return s;
  };
  let i, q, fs, demod, description;
  if (c.waveform === "single") {
    const sps = 4,
      h = rrc(),
      ns = 512;
    i = new Float64Array(ns * sps + h.length - 1);
    q = new Float64Array(i.length);
    fs = (sps * B) / 1.25;
    for (let n = 0; n < ns; n++) {
      const s = sym();
      for (let k = 0; k < h.length; k++) {
        i[n * sps + k] += s.i * h[k];
        q[n * sps + k] += s.q * h[k];
      }
    }
    demod = (ri, rq) =>
      reference.map((_, n) => {
        let a = 0,
          b = 0;
        for (let k = 0; k < h.length; k++) {
          a += ri[n * sps + k] * h[k];
          b += rq[n * sps + k] * h[k];
        }
        return { i: a, q: b };
      });
    description =
      "Single-carrier QAM: matched root-raised-cosine filters, roll-off 0.25, 32-symbol finite filter span, 4 samples/symbol, ideal timing; truncation leaves small residual ISI.";
  } else if (c.waveform === "otfs") {
    const M = 64,
      N = 16,
      cp = 16;
    fs = B;
    i = new Float64Array(M * N + cp);
    q = new Float64Array(i.length);
    const di = Array.from({ length: M }, () => new Float64Array(N)),
      dq = Array.from({ length: M }, () => new Float64Array(N));
    for (let m = 0; m < M; m++)
      for (let n = 0; n < N; n++) {
        const s = sym();
        di[m][n] = s.i;
        dq[m][n] = s.q;
      }
    for (let m = 0; m < M; m++) {
      ufft(di[m], dq[m], true);
      for (let n = 0; n < N; n++) {
        i[cp + n * M + m] = di[m][n];
        q[cp + n * M + m] = dq[m][n];
      }
    }
    for (let n = 0; n < cp; n++) {
      i[n] = i[M * N + n];
      q[n] = q[M * N + n];
    }
    demod = (ri, rq) => {
      const points = [];
      for (let m = 0; m < M; m++) {
        const re = new Float64Array(N),
          im = new Float64Array(N);
        for (let n = 0; n < N; n++) {
          re[n] = ri[cp + n * M + m];
          im[n] = rq[cp + n * M + m];
        }
        ufft(re, im);
        for (let n = 0; n < N; n++) points.push({ i: re[n], q: im[n] });
      }
      return points;
    };
    description =
      "OTFS: 64 delay × 16 Doppler grid, rectangular pulses, inverse Zak transform (ISFFT + Heisenberg equivalent), one 16-sample reduced CP. Inverse Zak receiver; no delay–Doppler channel equalizer.";
  } else if (c.waveform === "afdm") {
    const N = 256,
      cp = 32,
      blocks = 4,
      c1 = 3 / (2 * N),
      c2 = Math.SQRT2 / (2 * N);
    fs = B;
    i = new Float64Array((N + cp) * blocks);
    q = new Float64Array(i.length);
    for (let f = 0; f < blocks; f++) {
      const re = new Float64Array(N),
        im = new Float64Array(N);
      for (let n = 0; n < N; n++) {
        const s = sym();
        re[n] = s.i;
        im[n] = s.q;
        rotate(re, im, n, TAU * c2 * n * n);
      }
      ufft(re, im, true);
      for (let n = 0; n < N; n++) rotate(re, im, n, TAU * c1 * n * n);
      for (let n = 0; n < N + cp; n++) {
        const k = (n + N - cp) % N;
        i[f * (N + cp) + n] = re[k];
        q[f * (N + cp) + n] = im[k];
      }
    }
    demod = (ri, rq) => {
      const points = [];
      for (let f = 0; f < blocks; f++) {
        const at = f * (N + cp) + cp,
          re = ri.slice(at, at + N),
          im = rq.slice(at, at + N);
        for (let n = 0; n < N; n++) rotate(re, im, n, -TAU * c1 * n * n);
        ufft(re, im);
        for (let n = 0; n < N; n++) {
          rotate(re, im, n, -TAU * c2 * n * n);
          points.push({ i: re[n], q: im[n] });
        }
      }
      return points;
    };
    description =
      "AFDM: N=256, IDAFT = chirp(c1) × unitary IFFT × chirp(c2), c1=3/(2N), c2=√2/(2N); inverse DAFT receiver. N even and 2Nc1 integer make chirp-periodic prefix equal a 32-sample CP. Illustrative coefficients, no doubly-dispersive equalizer.";
  } else {
    const nfft = 256,
      active = 128,
      cp = 32,
      frames = 8;
    fs = 2 * B;
    i = new Float64Array((nfft + cp) * frames);
    q = new Float64Array(i.length);
    const bins = Array.from({ length: active }, (_, k) => (k < 64 ? 192 + k : k - 63));
    for (let f = 0; f < frames; f++) {
      const re = new Float64Array(nfft),
        im = new Float64Array(nfft),
        di = new Float64Array(active),
        dq = new Float64Array(active);
      for (let k = 0; k < active; k++) {
        const s = sym();
        di[k] = s.i;
        dq[k] = s.q;
      }
      if (c.waveform === "dftsofdm") ufft(di, dq);
      for (let k = 0; k < active; k++) {
        re[bins[k]] = (di[k] * nfft) / Math.sqrt(active);
        im[bins[k]] = (dq[k] * nfft) / Math.sqrt(active);
      }
      fft(re, im, true);
      for (let n = 0; n < nfft + cp; n++) {
        const k = (n + nfft - cp) % nfft;
        i[f * (nfft + cp) + n] = re[k];
        q[f * (nfft + cp) + n] = im[k];
      }
    }
    demod = (ri, rq) => {
      const points = [];
      for (let f = 0; f < frames; f++) {
        const at = f * (nfft + cp) + cp,
          re = ri.slice(at, at + nfft),
          im = rq.slice(at, at + nfft);
        fft(re, im);
        const di = new Float64Array(active),
          dq = new Float64Array(active);
        for (let k = 0; k < active; k++) {
          di[k] = (re[bins[k]] * Math.sqrt(active)) / nfft;
          dq[k] = (im[bins[k]] * Math.sqrt(active)) / nfft;
        }
        if (c.waveform === "dftsofdm") ufft(di, dq, true);
        for (let k = 0; k < active; k++) points.push({ i: di[k], q: dq[k] });
      }
      return points;
    };
    description =
      (c.waveform === "dftsofdm"
        ? "DFT-s-OFDM: 128-point unitary DFT spreading/despreading; "
        : "OFDM: ") +
      "256-point FFT, 128 localized data carriers (DC omitted), 32-sample CP, 8 symbols. Ideal timing, no coding or pilots.";
    if (c.waveform === "chirp" || c.waveform === "composite") {
      const ratio = c.waveform === "chirp" ? 1 : c.sensingFraction,
        a = Math.sqrt(1 - ratio),
        b = Math.sqrt(ratio);
      for (let n = 0; n < i.length; n++) {
        const t = n / fs,
          duration = i.length / fs,
          p = TAU * ((-B * t) / 2 + (B * t * t) / (2 * duration));
        i[n] = a * i[n] + b * Math.cos(p);
        q[n] = a * q[n] + b * Math.sin(p);
      }
      if (c.waveform === "chirp") {
        reference.length = 0;
        demod = () => [];
        description =
          "Constant-envelope LFM chirp over the selected bandwidth; no communication symbols.";
      } else
        description +=
          " The overlapping LFM component is not cancelled at the communications receiver.";
    }
  }
  const scale = 1 / Math.sqrt(meanPower(i, q));
  for (let n = 0; n < i.length; n++) {
    i[n] *= scale;
    q[n] *= scale;
  }
  return { i, q, fs, reference, ideal, demod, description };
}
function welch(i, q) {
  const N = 512,
    power = new Float64Array(N),
    win = Array.from({ length: N }, (_, n) => 0.5 - 0.5 * Math.cos((TAU * n) / (N - 1))),
    energy = win.reduce((s, w) => s + w * w, 0);
  let count = 0;
  for (let start = 0; start + N <= i.length; start += 256) {
    const re = new Float64Array(N),
      im = new Float64Array(N);
    for (let k = 0; k < N; k++) {
      re[k] = i[start + k] * win[k];
      im[k] = q[start + k] * win[k];
    }
    fft(re, im);
    for (let k = 0; k < N; k++) power[k] += (re[k] ** 2 + im[k] ** 2) / (energy * N);
    count++;
  }
  return Array.from({ length: N }, (_, k) => db(power[(k + N / 2) % N] / count));
}
// Independent random streams keep transmitted data and receiver phase jitter
// unchanged when additive-noise shape or parameters change.
export function channelNoise(input = {}, count = 2304) {
  if (!Number.isInteger(count) || count < 1) throw Error("Noise sample count must be positive");
  const c = normalizeConfig(input),
    rng = random(c.seed ^ 0x4e4f4953),
    i = new Float64Array(count),
    q = new Float64Array(count),
    sigma = 1 / Math.sqrt(2),
    rho = c.noiseCorrelation,
    innovation = Math.sqrt(1 - rho * rho),
    burstAmplitude = Math.sqrt(lin(c.impulseBoostDb));
  let previousI = sigma * rng.normal(),
    previousQ = sigma * rng.normal(),
    burstCount = 0;
  if (c.noiseType === "colored") {
    for (let n = 0; n < 256; n++) {
      previousI = rho * previousI + innovation * sigma * rng.normal();
      previousQ = rho * previousQ + innovation * sigma * rng.normal();
    }
  }
  for (let n = 0; n < count; n++) {
    if (c.noiseType === "colored") {
      previousI = rho * previousI + innovation * sigma * rng.normal();
      previousQ = rho * previousQ + innovation * sigma * rng.normal();
      i[n] = previousI;
      q[n] = previousQ;
    } else {
      const burst = c.noiseType === "impulsive" && rng.uniform() < c.impulseProbability;
      const amplitude = burst ? burstAmplitude : 1;
      if (burst) burstCount++;
      i[n] = amplitude * sigma * rng.normal();
      q[n] = amplitude * sigma * rng.normal();
    }
  }
  // Equal finite-record energy permits controlled comparisons of noise shape.
  const scale = Math.sqrt(lin(-c.commSnrDb) / meanPower(i, q));
  let peak = 0;
  for (let n = 0; n < count; n++) {
    i[n] *= scale;
    q[n] *= scale;
    peak = Math.max(peak, i[n] * i[n] + q[n] * q[n]);
  }
  const power = meanPower(i, q);
  return { i, q, power, relativePowerDb: db(power), peakToRmsDb: db(peak / power), burstCount };
}

function communications(c) {
  const s = makeSignal(c, random(c.seed)),
    phaseRng = random(c.seed ^ 0x50484153),
    noise = channelNoise(c, s.i.length),
    txI = new Float64Array(s.i.length),
    txQ = new Float64Array(s.i.length),
    rxI = new Float64Array(s.i.length),
    rxQ = new Float64Array(s.i.length);
  const limit = Math.sqrt(lin(c.clipDb)),
    cfoHz = ((c.cfoPercent / 100) * c.bandwidthMHz * 1e6) / 128;
  let clipped = 0,
    peak = 0;
  for (let n = 0; n < s.i.length; n++) {
    const power = s.i[n] ** 2 + s.q[n] ** 2;
    peak = Math.max(peak, power);
    const gain = Math.min(1, limit / Math.sqrt(Math.max(power, 1e-30)));
    if (gain < 1) clipped++;
    txI[n] = s.i[n] * gain;
    txQ[n] = s.q[n] * gain;
    const phase =
        (TAU * cfoHz * n) / s.fs + ((c.phaseNoiseDeg * Math.PI) / 180) * phaseRng.normal(),
      co = Math.cos(phase),
      si = Math.sin(phase),
      ni = noise.i[n],
      nq = noise.q[n];
    rxI[n] = txI[n] * co - txQ[n] * si + ni;
    rxQ[n] = txI[n] * si + txQ[n] * co + nq;
  }
  let received = s.demod(rxI, rxQ),
    evmPercent = null,
    evmDb = null,
    serPercent = null;
  const hasData = s.reference.length > 0 && !(c.waveform === "composite" && c.sensingFraction >= 1);
  if (hasData) {
    let gr = 0,
      gi = 0,
      energy = 0;
    for (let n = 0; n < received.length; n++) {
      const x = s.reference[n],
        y = received[n];
      gr += y.i * x.i + y.q * x.q;
      gi += y.q * x.i - y.i * x.q;
      energy += x.i * x.i + x.q * x.q;
    }
    gr /= energy;
    gi /= energy;
    const gp = Math.max(1e-16, gr * gr + gi * gi);
    let error = 0,
      errors = 0;
    received = received.map((y, n) => {
      const p = { i: (y.i * gr + y.q * gi) / gp, q: (y.q * gr - y.i * gi) / gp };
      error += (p.i - s.reference[n].i) ** 2 + (p.q - s.reference[n].q) ** 2;
      let nearest = s.ideal[0],
        dist = Infinity;
      for (const point of s.ideal) {
        const d = (p.i - point.i) ** 2 + (p.q - point.q) ** 2;
        if (d < dist) {
          dist = d;
          nearest = point;
        }
      }
      if (nearest.i !== s.reference[n].i || nearest.q !== s.reference[n].q) errors++;
      return p;
    });
    evmPercent = 100 * Math.sqrt(error / energy);
    evmDb = db(error / energy);
    serPercent = (100 * errors) / received.length;
  } else received = [];
  const count = Math.min(512, s.i.length);
  return {
    communications: {
      hasData,
      evmPercent,
      evmDb,
      serPercent,
      paprDb: db(peak),
      clippedPercent: (100 * clipped) / s.i.length,
      measuredSnrDb: db(meanPower(txI, txQ) / noise.power),
      sampleRateMHz: s.fs / 1e6,
      cfoHz,
      reference: hasData ? s.reference : [],
      received,
      ideal: hasData ? s.ideal : [],
      notes: [
        s.description,
        "EVM = RMS error / RMS reference after one complex gain/phase fit over the record. Timing is ideal; CFO and sample-independent Gaussian phase jitter remain.",
        "Additive-noise SNR is per complex sample relative to unit pre-PA power. Each realized noise record is normalized to this average power. Different sample rates/filtering mean it is not equal to symbol SNR.",
        "PAPR is the peak/mean power of this finite sampled record before clipping, not a continuous-time peak estimate or a statistical CCDF.",
        "Spectrum is Hann-window Welch power per FFT bin, in dB relative to unit signal power.",
        "CFO uses a common reference spacing B/128 in all modes. Candidate waveform transforms do not establish 6G standard conformance or performance in a time-varying multipath channel.",
      ],
    },
    noise: {
      type: c.noiseType,
      label: {
        awgn: "White Gaussian",
        colored: "Colored Gaussian (AR1)",
        impulsive: "Impulsive Gaussian mixture",
      }[c.noiseType],
      sampleRateMHz: s.fs / 1e6,
      timeUs: Array.from({ length: count }, (_, n) => (n / s.fs) * 1e6),
      i: Array.from(noise.i.slice(0, count)),
      q: Array.from(noise.q.slice(0, count)),
      frequencyMHz: Array.from({ length: 512 }, (_, n) => ((n - 256) * s.fs) / 512 / 1e6),
      powerDb: welch(noise.i, noise.q),
      relativePowerDb: noise.relativePowerDb,
      measuredSnrDb: db(meanPower(txI, txQ) / noise.power),
      peakToRmsDb: noise.peakToRmsDb,
      totalSamples: s.i.length,
      burstCount: noise.burstCount,
      notes: [
        "The trace is the additive noise alone; power is relative to normalized unit pre-PA signal power, not dBm. The spectrum uses the full noise record and the trace shows its first 512 samples.",
        "White mode uses independent proper complex Gaussian samples. Colored mode uses n[k] = rho n[k-1] + sqrt(1-rho²) w[k], with a stationary Gaussian initial state and 256 warm-up samples; positive rho concentrates power near DC.",
        "Impulsive mode independently selects a high-variance Gaussian sample with the configured probability. Boost is its variance ratio in dB relative to the background before total-power normalization; this is a Gaussian-mixture teaching model.",
        "All three modes are scaled to the same exact average noise power over the finite record. This slightly conditions their sample statistics and makes comparisons reproducible. Measured SNR uses the actual post-clipping signal power, so clipping can reduce it.",
        "Noise type and parameters affect only the communication link. The separate ISAC sensing branch retains its thermal Gaussian noise model and fixed per-cell threshold assumptions.",
      ],
    },
    time: {
      timeUs: Array.from({ length: count }, (_, n) => (n / s.fs) * 1e6),
      i: Array.from(txI.slice(0, count)),
      q: Array.from(txQ.slice(0, count)),
      rxI: Array.from(rxI.slice(0, count)),
      rxQ: Array.from(rxQ.slice(0, count)),
    },
    spectrum: {
      frequencyMHz: Array.from({ length: 512 }, (_, n) => ((n - 256) * s.fs) / 512 / 1e6),
      txDb: welch(txI, txQ),
      rxDb: welch(rxI, rxQ),
    },
  };
}
function angleWidth(elements, angle) {
  return Math.min(
    180,
    (((0.886 * 2) / elements / Math.max(0.2, Math.cos((angle * Math.PI) / 180))) * 180) / Math.PI,
  );
}
export function radarBudget(input = {}) {
  const c = normalizeConfig(input),
    B = c.bandwidthMHz * 1e6,
    lambda = C / (c.carrierGHz * 1e9),
    noise = K * T * B * lin(c.noiseFigureDb),
    integration = c.integrationMs / 1000,
    thresholdDb = db(-Math.log(c.pfa)),
    processingGainDb = db(B * integration);
  const raw = [{ rangeM: c.targetRangeM, angleDeg: c.targetAngleDeg, rcsDbsm: c.targetRcsDbsm }];
  if (c.secondTarget)
    raw.push({ rangeM: c.secondRangeM, angleDeg: c.secondAngleDeg, rcsDbsm: c.secondRcsDbsm });
  const targets = raw.map((t) => {
      const p =
          (lin(c.txPowerDbm - 30) * lin(2 * c.gainDb) * lambda ** 2 * lin(t.rcsDbsm)) /
          ((4 * Math.PI) ** 3 * t.rangeM ** 4 * lin(c.lossDb)),
        rawSnrDb = db(p / noise),
        postSnrDb = rawSnrDb + processingGainDb;
      return {
        ...t,
        receivedPowerDbm: db(p) + 30,
        rawSnrDb,
        postSnrDb,
        marginDb: postSnrDb - thresholdDb,
      };
    }),
    primary = targets[0];
  return {
    rangeResolutionM: C / (2 * B),
    angularResolutionDeg: angleWidth(c.elements, c.targetAngleDeg),
    noisePowerDbm: db(noise) + 30,
    processingGainDb,
    thresholdDb,
    pfa: c.pfa,
    minimumRcsDbsm: primary.rcsDbsm - primary.marginDb,
    maxRangeM: primary.rangeM * 10 ** (primary.marginDb / 40),
    unambiguousRangeM: null,
    targets,
    apertureM: ((c.elements - 1) * lambda) / 2,
    notes: [
      "Ideal free-space monostatic point targets at 290 K; no clutter, multipath, Doppler, leakage or RCS fluctuations.",
      "Transmit power is continuous average power over coherent integration time. Post-processing SNR = raw SNR + 10 log10(BT).",
      "Gain is the TOTAL gain for each Tx/Rx antenna. Elements change angular resolution without adding gain again. Half-wavelength uniform array; gain assumed constant across scan.",
      "This separate radar model assumes a known flat-spectrum waveform of bandwidth B and perfect coherence. It does not consume communications I/Q or model CFO, clipping, waveform-specific ambiguity or chirp interference.",
      "Threshold is -ln(Pfa) for a single known-noise complex Gaussian cell. Minimum RCS / maximum range are threshold-equivalent values, not a guaranteed detection probability.",
      "No PRI is specified, so unambiguous range is not computed. Plotted range is only a display window.",
    ],
  };
}
function radar(c) {
  const result = radarBudget(c),
    rng = random(c.seed + 9237),
    N = c.elements,
    nr = 513,
    na = 121,
    rmax = 350,
    dr = rmax / (nr - 1),
    ranges = Array.from({ length: nr }, (_, n) => n * dr),
    angles = Array.from({ length: na }, (_, n) => n - 60),
    rI = [],
    rQ = [],
    nfft = 1024;
  const bins = Math.max(2, Math.min(nfft, Math.round((nfft * dr) / result.rangeResolutionM)));
  for (let e = 0; e < N; e++) {
    const re = new Float64Array(nfft),
      im = new Float64Array(nfft);
    for (let k = 0; k < bins; k++) {
      const at = (k - Math.floor(bins / 2) + nfft) % nfft;
      re[at] = rng.normal() / Math.sqrt(2);
      im[at] = rng.normal() / Math.sqrt(2);
    }
    fft(re, im, true);
    const ni = new Float64Array(nr),
      nq = new Float64Array(nr),
      scale = nfft / Math.sqrt(bins);
    for (let n = 0; n < nr; n++) {
      ni[n] = re[n] * scale;
      nq[n] = im[n] * scale;
    }
    for (let t = 0; t < result.targets.length; t++) {
      const target = result.targets[t],
        amp = Math.sqrt(lin(target.postSnrDb) / N),
        phase = Math.PI * e * Math.sin((target.angleDeg * Math.PI) / 180) + t * 0.71,
        co = Math.cos(phase),
        si = Math.sin(phase);
      for (let n = 0; n < nr; n++) {
        const a = amp * sinc((ranges[n] - target.rangeM) / result.rangeResolutionM);
        ni[n] += a * co;
        nq[n] += a * si;
      }
    }
    rI.push(ni);
    rQ.push(nq);
  }
  const weights = angles.map((a) =>
      Array.from({ length: N }, (_, e) => {
        const p = -Math.PI * e * Math.sin((a * Math.PI) / 180);
        return [Math.cos(p) / Math.sqrt(N), Math.sin(p) / Math.sqrt(N)];
      }),
    ),
    power = Array.from({ length: nr }, () => new Array(na));
  let peak = -Infinity,
    pr = 0,
    pa = 0;
  for (let r = 0; r < nr; r++)
    for (let a = 0; a < na; a++) {
      let re = 0,
        im = 0;
      for (let e = 0; e < N; e++) {
        const [co, si] = weights[a][e];
        re += rI[e][r] * co - rQ[e][r] * si;
        im += rI[e][r] * si + rQ[e][r] * co;
      }
      power[r][a] = db(re * re + im * im);
      if (power[r][a] > peak) {
        peak = power[r][a];
        pr = r;
        pa = a;
      }
    }
  const candidates = [];
  for (let r = 1; r < nr - 1; r++)
    for (let a = 0; a < na; a++) {
      const v = power[r][a];
      if (v < result.thresholdDb) continue;
      let local = true;
      for (let rr = -1; rr <= 1 && local; rr++)
        for (let aa = -1; aa <= 1; aa++)
          if (a + aa >= 0 && a + aa < na && (rr || aa) && power[r + rr][a + aa] > v) {
            local = false;
            break;
          }
      if (local) candidates.push({ rangeM: ranges[r], angleDeg: angles[a], powerDb: v });
    }
  candidates.sort((a, b) => b.powerDb - a.powerDb);
  const detections = [];
  for (const p of candidates) {
    if (
      detections.some(
        (d) =>
          Math.abs(d.rangeM - p.rangeM) < result.rangeResolutionM &&
          Math.abs(d.angleDeg - p.angleDeg) < angleWidth(N, p.angleDeg),
      )
    )
      continue;
    detections.push(p);
    if (detections.length >= 8) break;
  }
  return {
    ...result,
    detections,
    peakRangeM: peak >= result.thresholdDb ? ranges[pr] : null,
    peakAngleDeg: peak >= result.thresholdDb ? angles[pa] : null,
    rangeProfile: { rangeM: ranges, powerDb: power.map((row) => row[pa]), angleDeg: angles[pa] },
    angleProfile: { angleDeg: angles, powerDb: power[pr], rangeM: ranges[pr] },
    map: { rangeM: ranges, angleDeg: angles, powerDb: power },
    notes: [
      ...result.notes,
      "Profiles are cuts through the strongest observed cell, not target truth. Complex correlated noise plus sinc range and uniform-array responses generate the map. Local threshold peaks have main-lobe suppression; sidelobes and false alarms may be listed.",
    ],
  };
}
export function simulate(input = {}) {
  const config = normalizeConfig(input);
  return {
    config,
    ...communications(config),
    radar: radar(config),
    notes: [
      "Deterministic seeded teaching simulation, not a GNU Radio or OpenAirInterface runtime.",
      "Communications and radar are complementary models, not a full end-to-end radar waveform simulation.",
    ],
  };
}
