import { defaultConfig, simulate } from "./model.mjs";
import { sceneGeometry } from "./geometry.mjs";

const $ = (id) => document.getElementById(id);
const palette = {
  green: "#96f2b8",
  blue: "#77bcd9",
  amber: "#eed293",
  grid: "#254136",
  muted: "#84a591",
  text: "#bcd8c7",
};
const names = {
  ofdm: "OFDM",
  single: "Single-carrier QAM",
  chirp: "LFM chirp",
  composite: "OFDM + chirp",
  otfs: "OTFS",
  dftsofdm: "DFT-s-OFDM",
  afdm: "AFDM",
};
const noiseNames = {
  awgn: "White Gaussian",
  colored: "Colored Gaussian",
  impulsive: "Impulsive noise",
};
const noiseHints = {
  awgn: "Independent Gaussian I/Q samples with a flat average spectrum.",
  colored: "Correlated Gaussian samples from a first-order AR process.",
  impulsive: "Occasional high-power Gaussian samples on a Gaussian background.",
};
const hints = {
  ofdm: "Independent QAM symbols on orthogonal subcarriers.",
  single: "QAM symbols on a single carrier.",
  chirp: "A linear frequency sweep for sensing; no communication symbols.",
  composite: "Superposed data and chirp signals share total transmit power.",
  otfs: "Delay–Doppler data mapped through time–frequency modulation. A 6G research comparison.",
  dftsofdm: "DFT precoding spreads data before OFDM modulation. Compare sampled PAPR.",
  afdm: "Data carried by an affine Fourier basis. An experimental 6G waveform comparison.",
};
const presets = {
  clean: {
    values: {
      waveform: "ofdm",
      modulation: 16,
      bandwidthMHz: 20,
      commSnrDb: 30,
      cfoPercent: 0,
      phaseNoiseDeg: 0,
      clipDb: 20,
    },
    note: "Start with a clean OFDM link, then lower communication SNR and watch the constellation spread.",
  },
  ranging: {
    values: {
      waveform: "chirp",
      bandwidthMHz: 20,
      secondTarget: true,
      targetRangeM: 90,
      secondRangeM: 96,
      targetAngleDeg: 0,
      secondAngleDeg: 0,
      targetRcsDbsm: 5,
      secondRcsDbsm: 5,
      elements: 12,
    },
    note: "Two targets sit 6 m apart at the same angle. Sweep bandwidth from 10 to 100 MHz to separate their ranges. Then change target B’s angle and vary array size.",
  },
  weak: {
    values: {
      waveform: "ofdm",
      targetRangeM: 180,
      targetRcsDbsm: -20,
      txPowerDbm: 0,
      gainDb: 10,
      integrationMs: 0.1,
      secondTarget: false,
    },
    note: "A small, distant target is hard to detect. Increase RCS, transmit power, gain or coherent dwell and compare the echo with the threshold.",
  },
  composite: {
    values: {
      waveform: "composite",
      sensingFraction: 0.3,
      modulation: 16,
      commSnrDb: 30,
      bandwidthMHz: 40,
      clipDb: 20,
    },
    note: "Share power between OFDM and a chirp. The communication receiver does not cancel the chirp; ideal sensing knows the complete transmitted waveform.",
  },
};
const numericKeys = Object.keys(defaultConfig).filter(
  (key) => typeof defaultConfig[key] === "number",
);
let config = { ...defaultConfig };
let result = null;
let updateTimer = null;
let resizeFrame = null;

function fixed(value, digits = 1) {
  return Number.isFinite(value) ? Number(value).toFixed(digits) : "—";
}
function text(id, value) {
  $(id).textContent = value;
}
function notes(value) {
  return Array.isArray(value) ? value.join(" ") : value || "";
}
function valueHtml(value, unit, digits = 1) {
  return Number.isFinite(value) ? `${fixed(value, digits)}<span>${unit}</span>` : "—";
}

function readUrl() {
  const params = new URLSearchParams(location.search);
  if (params.get("embed") === "1") document.body.classList.add("embed");
  const raw = params.get("config");
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    for (const key of Object.keys(defaultConfig)) {
      if (!(key in saved)) continue;
      if (key === "waveform" && names[saved[key]]) config[key] = saved[key];
      else if (key === "noiseType" && Object.hasOwn(noiseNames, saved[key]))
        config[key] = saved[key];
      else if (typeof defaultConfig[key] === "number" && Number.isFinite(saved[key])) {
        const control = $(key);
        let value = saved[key];
        if (control?.type === "range") {
          const min = Number(control.min),
            max = Number(control.max),
            step = Number(control.step) || 1;
          value = Math.max(min, Math.min(max, min + Math.round((value - min) / step) * step));
        }
        config[key] = value;
      } else if (typeof defaultConfig[key] === "boolean" && typeof saved[key] === "boolean")
        config[key] = saved[key];
    }
  } catch {
    text("app-message", "The shared settings could not be read. Loaded the default experiment.");
  }
}

function outputFor(key, value) {
  const units = {
    bandwidthMHz: `${fixed(value, 0)} MHz`,
    carrierGHz: `${fixed(value, 1)} GHz`,
    commSnrDb: `${fixed(value, 0)} dB`,
    noiseCorrelation: fixed(value, 2),
    impulseProbability: `${fixed(value * 100, 1)}%`,
    impulseBoostDb: `${fixed(value, 0)} dB`,
    stationXM: `${fixed(value, 0)} m`,
    stationYM: `${fixed(value, 0)} m`,
    headingDeg: `${fixed(value, 0)}°`,
    commRangeM: `${fixed(value, 0)} m`,
    commAngleDeg: `${fixed(value, 0)}°`,
    sensingFraction: `${fixed(value * 100, 0)}%`,
    cfoPercent: `${fixed(value, 1)}%`,
    phaseNoiseDeg: `${fixed(value, 1)}°`,
    clipDb: `${fixed(value, 0)} dB`,
    txPowerDbm: `${fixed(value, 0)} dBm`,
    gainDb: `${fixed(value, 0)} dBi`,
    noiseFigureDb: `${fixed(value, 1)} dB`,
    lossDb: `${fixed(value, 1)} dB`,
    integrationMs: `${fixed(value, 2)} ms`,
    elements: `${fixed(value, 0)}`,
    targetRangeM: `${fixed(value, 0)} m`,
    secondRangeM: `${fixed(value, 0)} m`,
    targetAngleDeg: `${fixed(value, 0)}°`,
    secondAngleDeg: `${fixed(value, 0)}°`,
    targetRcsDbsm: `${fixed(value, 0)} dBsm`,
    secondRcsDbsm: `${fixed(value, 0)} dBsm`,
  };
  return units[key] ?? String(value);
}

function syncControls() {
  for (const [key, value] of Object.entries(config)) {
    const control = $(key);
    if (!control) continue;
    if (control.type === "checkbox") control.checked = !!value;
    else control.value = value;
    const output = document.querySelector(`output[for="${key}"]`);
    if (output) output.textContent = outputFor(key, value);
    if (control.type === "range")
      control.style.setProperty(
        "--fill",
        `${Math.max(0, Math.min(100, (100 * (value - Number(control.min))) / (Number(control.max) - Number(control.min))))}%`,
      );
  }
  $("modulation").disabled = config.waveform === "chirp";
  $("sensing-control").hidden = config.waveform !== "composite";
  $("second-target-controls").hidden = !config.secondTarget;
  $("colored-noise-control").hidden = config.noiseType !== "colored";
  $("impulsive-noise-controls").hidden = config.noiseType !== "impulsive";
  text("noise-type-hint", noiseHints[config.noiseType] || "");
  text("flow-noise", noiseNames[config.noiseType] || "Channel noise");
  text("flow-noise-level", `${fixed(config.commSnrDb, 0)} dB input sample SNR`);
  text("seed-label", config.seed);
  text("waveform-hint", hints[config.waveform] || "");
  text(
    "flow-waveform",
    `${names[config.waveform]}${config.waveform !== "chirp" ? ` · ${config.modulation === 4 ? "QPSK" : config.modulation + "-QAM"}` : ""}`,
  );
  text("flow-bandwidth", `${fixed(config.bandwidthMHz, 0)} MHz nominal bandwidth`);
}

function activePreset(name) {
  for (const button of document.querySelectorAll("[data-preset]")) {
    const active = button.dataset.preset === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
}

function nearbyDetections(radar) {
  const used = new Set();
  return radar.targets.map((target) => {
    const matches = radar.detections
      .map((d, index) => ({
        d,
        index,
        distance: Math.hypot(
          (d.rangeM - target.rangeM) / radar.rangeResolutionM,
          (d.angleDeg - target.angleDeg) / radar.angularResolutionDeg,
        ),
      }))
      .filter(
        ({ d, index }) =>
          !used.has(index) &&
          Math.abs(d.rangeM - target.rangeM) <= radar.rangeResolutionM &&
          Math.abs(d.angleDeg - target.angleDeg) <= radar.angularResolutionDeg,
      )
      .sort((a, b) => a.distance - b.distance);
    if (!matches.length) return null;
    used.add(matches[0].index);
    return matches[0].d;
  });
}

function updateMeasurements() {
  const comm = result.communications;
  const radar = result.radar;
  const associated = nearbyDetections(radar);
  $("metric-evm").innerHTML = comm.hasData ? valueHtml(comm.evmPercent, "%") : "N/A";
  text(
    "metric-evm-note",
    comm.hasData ? "Received vs. transmitted symbols" : "Chirp carries no data symbols",
  );
  text("metric-papr", `${fixed(comm.paprDb, 1)} dB`);
  $("metric-resolution").innerHTML = valueHtml(
    radar.rangeResolutionM,
    "m",
    radar.rangeResolutionM < 10 ? 2 : 1,
  );
  $("metric-snr").innerHTML = valueHtml(radar.targets[0]?.postSnrDb, "dB");
  text("metric-detection", associated[0] ? "Detected" : "No peak");
  $("metric-detection").classList.toggle("undetected", !associated[0]);
  text(
    "metric-detection-note",
    associated[0]
      ? `Nearby peak above ${fixed(radar.thresholdDb, 1)} dB threshold`
      : "No distinct nearby peak above threshold",
  );
  text("symbol-count", comm.hasData ? `${comm.received.length} symbols` : "No data symbols");
  text(
    "constellation-subtitle",
    comm.hasData
      ? `${names[config.waveform]} · ${config.modulation === 4 ? "QPSK" : config.modulation + "-QAM"} · symbol domain`
      : "LFM chirp has no communication constellation",
  );
  text("sample-rate", `Fs ${fixed(comm.sampleRateMHz, 1)} MS/s`);
  text("papr", `SAMPLED PAPR ${fixed(comm.paprDb, 1)} dB`);
  text("beamwidth", `Nominal width ${fixed(radar.angularResolutionDeg, 1)}°`);
  text(
    "range-subtitle",
    `Cut at ${fixed(radar.rangeProfile.angleDeg, 0)}° · strongest observed cell`,
  );
  text(
    "angle-subtitle",
    `Cut at ${fixed(radar.angleProfile.rangeM, 1)} m · ${config.elements}-element ULA`,
  );
  text("min-rcs", `${fixed(radar.minimumRcsDbsm, 1)} dBsm`);
  text("noise-power", `${fixed(radar.noisePowerDbm, 1)} dBm`);
  $("target-results").innerHTML = radar.targets
    .map((target, index) => {
      const estimate = associated[index];
      return `<tr><td><span class="table-target"><i class="target-dot ${index ? "second" : ""}"></i>${index ? "B" : "A"}</span></td><td>${fixed(target.rangeM, 0)} m / ${fixed(target.angleDeg, 0)}°</td><td>${fixed(target.rcsDbsm, 0)} dBsm</td><td>${estimate ? `${fixed(estimate.rangeM, 1)} m / ${fixed(estimate.angleDeg, 1)}°` : "—"}</td><td><span class="status-pill ${estimate ? "" : "warn"}">${estimate ? "Peak found" : "No distinct peak"}</span></td></tr>`;
    })
    .join("");
  text(
    "radar-note",
    `Separate ideal radar model: known flat-spectrum waveform, independent of waveform choice and communication impairments. Peaks are associated within one nominal range and angle resolution cell. ${fixed(radar.processingGainDb, 1)} dB ideal integration gain; per-cell false-alarm setting ${radar.pfa}. False alarms and sidelobe peaks can occur.`,
  );
  text("noise-type-tag", config.noiseType === "awgn" ? "AWGN" : config.noiseType.toUpperCase());
  text(
    "noise-subtitle",
    `${noiseNames[config.noiseType]} · noise added at the communication receiver · ${fixed(result.noise.sampleRateMHz, 1)} MS/s`,
  );
  text("noise-relative-power", `${fixed(result.noise.relativePowerDb, 1)} dB`);
  text("noise-measured-snr", `${fixed(result.noise.measuredSnrDb, 1)} dB`);
  text("noise-peak-rms", `${fixed(result.noise.peakToRmsDb, 1)} dB`);
  text(
    "noise-note",
    `Noise power is relative to the normalized pre-amplifier signal; measured SNR uses the clipped signal. Average noise power stays fixed across types. Plots show noise alone and rescale. ${config.noiseType === "impulsive" ? `${result.noise.burstCount} boosted samples in this ${result.noise.totalSamples}-sample record. ` : ""}Sensing retains independent Gaussian thermal noise.`,
  );
  text(
    "model-detail",
    [notes(result.notes), notes(comm.notes), notes(result.noise.notes), notes(radar.notes)].join(
      " ",
    ),
  );
}

function canvasFrame(
  id,
  {
    xMin = 0,
    xMax = 1,
    yMin = 0,
    yMax = 1,
    xLabel = "",
    yLabel = "",
    xTicks = 5,
    yTicks = 4,
    formatX,
    formatY,
  } = {},
) {
  const canvas = $(id);
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(180, bounds.width || canvas.clientWidth || 400);
  const height = Math.max(120, bounds.height || canvas.clientHeight || 240);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const area = { x: 43, y: 23, w: width - 60, h: height - 61 };
  const x = (v) => area.x + ((v - xMin) / (xMax - xMin || 1)) * area.w;
  const y = (v) => area.y + area.h - ((v - yMin) / (yMax - yMin || 1)) * area.h;
  ctx.font = "9px system-ui, sans-serif";
  ctx.lineWidth = 0.65;
  ctx.strokeStyle = palette.grid;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = "right";
  for (let i = 0; i <= yTicks; i++) {
    const v = yMin + (i * (yMax - yMin)) / yTicks;
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(area.x, yy);
    ctx.lineTo(area.x + area.w, yy);
    ctx.stroke();
    ctx.fillText(formatY ? formatY(v) : fixed(v, 0), area.x - 7, yy + 3);
  }
  ctx.textAlign = "center";
  for (let i = 0; i <= xTicks; i++) {
    const v = xMin + (i * (xMax - xMin)) / xTicks;
    const xx = x(v);
    ctx.beginPath();
    ctx.moveTo(xx, area.y);
    ctx.lineTo(xx, area.y + area.h);
    ctx.stroke();
    ctx.fillText(formatX ? formatX(v) : fixed(v, 0), xx, area.y + area.h + 15);
  }
  ctx.fillStyle = palette.text;
  ctx.fillText(xLabel, area.x + area.w / 2, height - 6);
  ctx.textAlign = "left";
  ctx.fillText(yLabel, area.x, 11);
  return { ctx, area, x, y, width, height };
}

function clipPlot(frame, draw) {
  if (!frame) return;
  const { ctx, area } = frame;
  ctx.save();
  ctx.beginPath();
  ctx.rect(area.x, area.y, area.w, area.h);
  ctx.clip();
  draw();
  ctx.restore();
}

function plotLine(frame, xs, ys, color, { dashed = false, width = 1.2, alpha = 1 } = {}) {
  if (!frame || !xs?.length || !ys?.length) return;
  clipPlot(frame, () => {
    const { ctx, x, y } = frame;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.setLineDash(dashed ? [4, 4] : []);
    ctx.beginPath();
    let open = false;
    for (let i = 0; i < Math.min(xs.length, ys.length); i++) {
      if (!Number.isFinite(xs[i]) || !Number.isFinite(ys[i])) {
        open = false;
        continue;
      }
      if (!open) {
        ctx.moveTo(x(xs[i]), y(ys[i]));
        open = true;
      } else ctx.lineTo(x(xs[i]), y(ys[i]));
    }
    ctx.stroke();
  });
}

function marker(frame, value, label, color = palette.muted) {
  if (!frame || !Number.isFinite(value)) return;
  clipPlot(frame, () => {
    const { ctx, x, area } = frame;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(x(value), area.y);
    ctx.lineTo(x(value), area.y + area.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "9px system-ui, sans-serif";
    ctx.fillText(label, x(value), area.y + 11);
  });
}

function systemScene() {
  const scene = sceneGeometry(config),
    b = scene.bounds;
  const canvas = $("system-scene"),
    size = canvas.getBoundingClientRect();
  const width = Math.max(180, size.width || 600),
    height = Math.max(120, size.height || 320);
  const aspect = (width - 60) / (height - 61);
  const cx = (b.xMin + b.xMax) / 2,
    cy = (b.yMin + b.yMax) / 2;
  let dx = b.xMax - b.xMin,
    dy = b.yMax - b.yMin;
  if (dx / dy < aspect) dx = dy * aspect;
  else dy = dx / aspect;
  const f = canvasFrame("system-scene", {
    xMin: cx - dx / 2,
    xMax: cx + dx / 2,
    yMin: cy - dy / 2,
    yMax: cy + dy / 2,
    xLabel: "x (m)",
    yLabel: "y (m)",
    xTicks: 5,
    yTicks: 4,
  });
  if (!f) return;
  const { ctx, x, y, area } = f,
    station = scene.station,
    receiver = scene.communicationReceiver;
  const sx = x(station.xM),
    sy = y(station.yM);
  function arrow(x1, y1, x2, y2, color, dash = false, offset = 0) {
    const angle = Math.atan2(y2 - y1, x2 - x1),
      ox = -Math.sin(angle) * offset,
      oy = Math.cos(angle) * offset;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.2;
    ctx.setLineDash(dash ? [5, 5] : []);
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1 + oy);
    ctx.lineTo(x2 + ox, y2 + oy);
    ctx.stroke();
    ctx.setLineDash([]);
    const ax = x1 + (x2 - x1) * 0.72 + ox,
      ay = y1 + (y2 - y1) * 0.72 + oy;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 7 * Math.cos(angle - 0.42), ay - 7 * Math.sin(angle - 0.42));
    ctx.lineTo(ax - 7 * Math.cos(angle + 0.42), ay - 7 * Math.sin(angle + 0.42));
    ctx.closePath();
    ctx.fill();
  }
  clipPlot(f, () => {
    const reach = Math.min(dx, dy) * 0.27;
    arrow(
      sx,
      sy,
      x(station.xM + scene.broadside.x * reach),
      y(station.yM + scene.broadside.y * reach),
      palette.muted,
      true,
    );
    arrow(sx, sy, x(receiver.xM), y(receiver.yM), palette.blue);
    scene.targets.forEach((t, i) => {
      const color = i ? palette.green : palette.amber;
      arrow(sx, sy, x(t.xM), y(t.yM), color, true, 2);
      arrow(x(t.xM), y(t.yM), sx, sy, color, true, 2);
    });
    ctx.fillStyle = "#102b23";
    ctx.strokeStyle = palette.green;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, sy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const theta = (config.headingDeg * Math.PI) / 180,
      ex = Math.cos(theta) * 8,
      ey = Math.sin(theta) * 8;
    ctx.beginPath();
    ctx.moveTo(sx - ex, sy - ey);
    ctx.lineTo(sx + ex, sy + ey);
    ctx.stroke();
    ctx.font = "10px system-ui,sans-serif";
    ctx.fillStyle = palette.green;
    ctx.textAlign = "center";
    ctx.fillText("Tx / ISAC Rx", sx, Math.min(area.y + area.h - 4, sy + 26));
    const rx = x(receiver.xM),
      ry = y(receiver.yM);
    ctx.fillStyle = "#122d33";
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 1.5;
    ctx.fillRect(rx - 7, ry - 9, 14, 18);
    ctx.strokeRect(rx - 7, ry - 9, 14, 18);
    ctx.fillStyle = palette.blue;
    ctx.fillText(
      "Communication Rx",
      Math.max(area.x + 50, Math.min(area.x + area.w - 50, rx)),
      Math.min(area.y + area.h - 5, ry + 24),
    );
    scene.targets.forEach((t, i) => {
      const tx = x(t.xM),
        ty = y(t.yM);
      ctx.fillStyle = i ? palette.green : palette.amber;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 7);
      ctx.lineTo(tx + 7, ty);
      ctx.lineTo(tx, ty + 7);
      ctx.lineTo(tx - 7, ty);
      ctx.closePath();
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillText(
        `Target ${t.id}`,
        Math.min(area.x + area.w - 45, tx + 11),
        Math.max(area.y + 12, ty + (i ? 21 : -10)),
      );
    });
  });
  const loc = (title, point, color, detail) =>
    `<div class="scene-location"><i style="background:${color}"></i><div><strong>${title}</strong><span>(${fixed(point.xM, 1)}, ${fixed(point.yM, 1)}) m</span><small>${detail}</small></div></div>`;
  $("scene-locations").innerHTML =
    loc(
      "Tx + ISAC sensing Rx",
      station,
      palette.green,
      `Shared site · heading ${fixed(config.headingDeg, 0)}°`,
    ) +
    loc(
      "Communication Rx",
      receiver,
      palette.blue,
      `${fixed(receiver.rangeM, 0)} m · ${fixed(receiver.angleDeg, 0)}° from broadside`,
    ) +
    scene.targets
      .map((t, i) =>
        loc(
          `Target ${t.id}`,
          t,
          i ? palette.green : palette.amber,
          `${fixed(t.rangeM, 0)} m · ${fixed(t.angleDeg, 0)}° · ${fixed(t.rcsDbsm, 0)} dBsm`,
        ),
      )
      .join("");
  text(
    "scene-summary",
    "Positions use an equal meter scale. Station and target icons are enlarged; target size does not represent RCS. Sensing is monostatic: outgoing and reflected paths meet at the same Tx/ISAC site. Communication distance is visual; input SNR is set separately.",
  );
  $("system-scene").setAttribute(
    "aria-label",
    `System setup in meters. Tx and ISAC Rx at ${fixed(station.xM, 0)}, ${fixed(station.yM, 0)}. Communication Rx at ${fixed(receiver.xM, 1)}, ${fixed(receiver.yM, 1)}. ${scene.targets.map((t) => `Target ${t.id} at ${fixed(t.xM, 1)}, ${fixed(t.yM, 1)}`).join(". ")}`,
  );
  arrayInset(scene.array);
}

function arrayInset(array) {
  const canvas = $("array-geometry"),
    rect = canvas.getBoundingClientRect(),
    w = Math.max(180, rect.width || 260),
    h = Math.max(90, rect.height || 110),
    dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const left = 18,
    right = w - 18,
    cy = 47;
  ctx.strokeStyle = palette.muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, cy);
  ctx.lineTo(right, cy);
  ctx.stroke();
  for (let e = 0; e < array.elements; e++) {
    const xx = left + (e * (right - left)) / (array.elements - 1);
    ctx.fillStyle = palette.green;
    ctx.fillRect(xx - 2, cy - 8, 4, 16);
  }
  ctx.strokeStyle = palette.green;
  ctx.beginPath();
  ctx.moveTo(w / 2, cy - 14);
  ctx.lineTo(w / 2, cy - 34);
  ctx.moveTo(w / 2 - 3, cy - 29);
  ctx.lineTo(w / 2, cy - 34);
  ctx.lineTo(w / 2 + 3, cy - 29);
  ctx.stroke();
  ctx.font = "9px system-ui,sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = palette.muted;
  ctx.fillText("Broadside", w / 2 + 8, cy - 25);
  ctx.beginPath();
  ctx.moveTo(left, cy + 26);
  ctx.lineTo(right, cy + 26);
  ctx.moveTo(left, cy + 22);
  ctx.lineTo(left, cy + 30);
  ctx.moveTo(right, cy + 22);
  ctx.lineTo(right, cy + 30);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = palette.text;
  ctx.fillText(`${fixed(array.apertureM * 100, 1)} cm aperture`, w / 2, cy + 43);
  text(
    "array-dimensions",
    `${array.elements} elements · λ/2 = ${fixed(array.spacingM * 1000, 1)} mm spacing. Array-local view; orientation follows the station heading.`,
  );
}

function noiseCharts() {
  const n = result.noise,
    extent = Math.max(1e-7, ...n.i.map(Math.abs), ...n.q.map(Math.abs)) * 1.12;
  let f = canvasFrame("noise-time-chart", {
    xMin: n.timeUs[0],
    xMax: n.timeUs.at(-1),
    yMin: -extent,
    yMax: extent,
    xLabel: "Time (µs)",
    yLabel: "Noise amplitude",
    xTicks: 4,
    yTicks: 2,
    formatX: (v) => fixed(v, 1),
    formatY: (v) => (extent < 0.01 ? v.toExponential(1) : fixed(v, 2)),
  });
  plotLine(f, n.timeUs, n.q, palette.blue, { alpha: 0.65, width: 1 });
  plotLine(f, n.timeUs, n.i, palette.amber, { width: 1 });
  const lo = Math.floor(Math.min(...n.powerDb) / 10) * 10,
    hi = Math.ceil(Math.max(...n.powerDb) / 10) * 10;
  f = canvasFrame("noise-spectrum-chart", {
    xMin: n.frequencyMHz[0],
    xMax: n.frequencyMHz.at(-1),
    yMin: lo,
    yMax: Math.max(lo + 10, hi),
    xLabel: "Baseband frequency (MHz)",
    yLabel: "Noise spectrum (dB/bin)",
    xTicks: 4,
    yTicks: 3,
    formatX: (v) => fixed(v, config.bandwidthMHz < 10 ? 1 : 0),
  });
  plotLine(f, n.frequencyMHz, n.powerDb, palette.amber, { width: 1.2 });
}

function constellation() {
  const comm = result.communications;
  const extent = comm.hasData
    ? Math.max(1.6, ...comm.received.flatMap((p) => [Math.abs(p.i), Math.abs(p.q)])) * 1.08
    : 1.6;
  const f = canvasFrame("constellation-chart", {
    xMin: -extent,
    xMax: extent,
    yMin: -extent,
    yMax: extent,
    xLabel: "In-phase (I)",
    yLabel: "Quadrature (Q)",
    xTicks: 4,
    yTicks: 4,
    formatX: (v) => fixed(v, 1),
    formatY: (v) => fixed(v, 1),
  });
  if (!f) return;
  if (!comm.hasData) {
    f.ctx.fillStyle = palette.muted;
    f.ctx.textAlign = "center";
    f.ctx.font = "12px system-ui, sans-serif";
    f.ctx.fillText(
      "No data symbols in chirp mode",
      f.area.x + f.area.w / 2,
      f.area.y + f.area.h / 2,
    );
    return;
  }
  clipPlot(f, () => {
    const { ctx, x, y } = f;
    ctx.fillStyle = palette.green;
    ctx.globalAlpha = 0.5;
    for (const p of comm.received) {
      ctx.beginPath();
      ctx.arc(x(p.i), y(p.q), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = palette.amber;
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.2;
    for (const p of comm.ideal) {
      ctx.beginPath();
      ctx.moveTo(x(p.i) - 4, y(p.q));
      ctx.lineTo(x(p.i) + 4, y(p.q));
      ctx.moveTo(x(p.i), y(p.q) - 4);
      ctx.lineTo(x(p.i), y(p.q) + 4);
      ctx.stroke();
    }
  });
}

function radarMap() {
  const radar = result.radar,
    map = radar.map;
  const lo = -15,
    hi = Math.max(20, ...map.powerDb.flat());
  const f = canvasFrame("radar-map", {
    xMin: map.angleDeg[0],
    xMax: map.angleDeg.at(-1),
    yMin: map.rangeM[0],
    yMax: map.rangeM.at(-1),
    xLabel: "Angle from broadside (°)",
    yLabel: "Range (m)",
    xTicks: 6,
    yTicks: 5,
  });
  if (!f) return;
  const buffer = document.createElement("canvas");
  buffer.width = map.angleDeg.length;
  buffer.height = map.rangeM.length;
  const bufferCtx = buffer.getContext("2d");
  if (!bufferCtx) return;
  const pixels = bufferCtx.createImageData(buffer.width, buffer.height);
  const stops = [
    [12, 29, 35],
    [30, 65, 65],
    [49, 125, 112],
    [147, 207, 155],
    [244, 215, 142],
  ];
  for (let r = 0; r < buffer.height; r++)
    for (let a = 0; a < buffer.width; a++) {
      const scaled =
          Math.max(0, Math.min(1, (map.powerDb[r][a] - lo) / (hi - lo))) * (stops.length - 1),
        segment = Math.min(stops.length - 2, Math.floor(scaled)),
        weight = scaled - segment;
      const at = ((buffer.height - 1 - r) * buffer.width + a) * 4;
      for (let channel = 0; channel < 3; channel++)
        pixels.data[at + channel] = Math.round(
          stops[segment][channel] * (1 - weight) + stops[segment + 1][channel] * weight,
        );
      pixels.data[at + 3] = 255;
    }
  bufferCtx.putImageData(pixels, 0, 0);
  clipPlot(f, () => {
    const { ctx, area, x, y } = f;
    ctx.drawImage(buffer, area.x, area.y, area.w, area.h);
    ctx.strokeStyle = "#a3d6bc16";
    ctx.lineWidth = 0.6;
    ctx.setLineDash([]);
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(area.x + (i * area.w) / 6, area.y);
      ctx.lineTo(area.x + (i * area.w) / 6, area.y + area.h);
      ctx.stroke();
    }
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(area.x, area.y + (i * area.h) / 5);
      ctx.lineTo(area.x + area.w, area.y + (i * area.h) / 5);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.amber;
    ctx.lineWidth = 1;
    for (const peak of radar.detections) {
      ctx.beginPath();
      ctx.arc(x(peak.angleDeg), y(peak.rangeM), 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    radar.targets.forEach((target, index) => {
      const xx = x(target.angleDeg),
        yy = y(target.rangeM);
      ctx.strokeStyle = "#e6f7e9";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(xx - 4, yy);
      ctx.lineTo(xx + 4, yy);
      ctx.moveTo(xx, yy - 4);
      ctx.lineTo(xx, yy + 4);
      ctx.stroke();
      ctx.font = "10px system-ui, sans-serif";
      ctx.fillStyle = "#e6f7e9";
      ctx.textAlign = xx > area.x + area.w - 25 ? "right" : "left";
      ctx.fillText(index ? "B" : "A", xx + (xx > area.x + area.w - 25 ? -8 : 8), yy - 5);
    });
  });
  text("map-scale", `${fixed(lo, 0)} to ${fixed(hi, 0)} dB`);
}

function renderCharts() {
  if (!result) return;
  constellation();
  radarMap();
  systemScene();
  noiseCharts();
  const { spectrum, time, radar } = result;
  const spectrumMax = Math.max(5, ...spectrum.txDb, ...spectrum.rxDb);
  let f = canvasFrame("spectrum-chart", {
    xMin: spectrum.frequencyMHz[0],
    xMax: spectrum.frequencyMHz.at(-1),
    yMin: -65,
    yMax: Math.ceil(spectrumMax / 10) * 10,
    xLabel: "Baseband frequency (MHz)",
    yLabel: "Relative power (dB)",
    xTicks: 4,
    formatX: (v) => fixed(v, config.bandwidthMHz < 10 ? 1 : 0),
  });
  plotLine(f, spectrum.frequencyMHz, spectrum.rxDb, palette.blue, { alpha: 0.6, width: 1 });
  plotLine(f, spectrum.frequencyMHz, spectrum.txDb, palette.green, { width: 1.3 });
  const range = radar.rangeProfile;
  const rangeMax = Math.max(
    20,
    Math.ceil(Math.max(...range.powerDb, radar.thresholdDb) / 10) * 10 + 5,
  );
  f = canvasFrame("range-chart", {
    xMin: range.rangeM[0],
    xMax: range.rangeM.at(-1),
    yMin: -20,
    yMax: rangeMax,
    xLabel: "Range (m)",
    yLabel: "Power / mean noise (dB)",
    xTicks: 4,
  });
  plotLine(f, range.rangeM, range.powerDb, palette.green);
  plotLine(
    f,
    [range.rangeM[0], range.rangeM.at(-1)],
    [radar.thresholdDb, radar.thresholdDb],
    palette.amber,
    { dashed: true },
  );
  radar.targets.forEach((t, i) =>
    marker(f, t.rangeM, i ? "B" : "A", i ? palette.blue : palette.muted),
  );
  const angle = radar.angleProfile;
  const angleMax = Math.max(
    20,
    Math.ceil(Math.max(...angle.powerDb, radar.thresholdDb) / 10) * 10 + 5,
  );
  f = canvasFrame("angle-chart", {
    xMin: angle.angleDeg[0],
    xMax: angle.angleDeg.at(-1),
    yMin: -20,
    yMax: angleMax,
    xLabel: "Angle from broadside (°)",
    yLabel: "Power / mean noise (dB)",
    xTicks: 4,
  });
  plotLine(f, angle.angleDeg, angle.powerDb, palette.green);
  radar.targets.forEach((t, i) =>
    marker(f, t.angleDeg, i ? "B" : "A", i ? palette.blue : palette.muted),
  );
  const count = Math.min(time.timeUs.length, 320);
  const txI = time.i.slice(0, count),
    txQ = time.q.slice(0, count),
    timeUs = time.timeUs.slice(0, count);
  const amplitude = Math.max(1, ...txI.map(Math.abs), ...txQ.map(Math.abs)) * 1.12;
  f = canvasFrame("time-chart", {
    xMin: timeUs[0],
    xMax: timeUs.at(-1),
    yMin: -amplitude,
    yMax: amplitude,
    xLabel: "Time (µs)",
    yLabel: "Amplitude",
    yTicks: 2,
    xTicks: 5,
    formatX: (v) => fixed(v, 1),
    formatY: (v) => fixed(v, 1),
  });
  plotLine(f, timeUs, txQ, palette.blue, { alpha: 0.65, width: 1 });
  plotLine(f, timeUs, txI, palette.green, { width: 1.2 });
}

function notifyHeight() {
  if (window.parent !== window)
    window.parent.postMessage(
      { type: "monet-sdr-lab-height", height: Math.ceil(document.documentElement.scrollHeight) },
      location.origin,
    );
}

function run() {
  try {
    result = simulate(config);
    config = { ...config, ...result.config };
    syncControls();
    updateMeasurements();
    renderCharts();
    $("run-status").innerHTML = '<span class="status-dot"></span> Updated';
  } catch (error) {
    text("run-status", "Simulation error");
    text(
      "app-message",
      `The experiment could not run: ${error.message}. Try resetting the controls.`,
    );
  }
  requestAnimationFrame(notifyHeight);
}

function download(filename, contents, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCsv() {
  if (!result) return;
  const rows = [["section", "quantity", "index", "x", "y", "unit_x", "unit_y"]];
  const add = (...row) => rows.push(row);
  for (const [key, value] of Object.entries(config)) add("settings", key, "", value, "", "", "");
  const c = result.communications,
    r = result.radar;
  add("measurement", "evm_percent", "", c.evmPercent ?? "", "", "%", "");
  add("measurement", "papr_db", "", c.paprDb, "", "dB", "");
  for (const key of [
    "rangeResolutionM",
    "angularResolutionDeg",
    "noisePowerDbm",
    "processingGainDb",
    "thresholdDb",
    "pfa",
    "minimumRcsDbsm",
  ])
    add("radar", key, "", r[key], "", "", "");
  c.received.forEach((p, i) => add("constellation", "received", i, p.i, p.q, "I", "Q"));
  c.reference.forEach((p, i) => add("constellation", "reference", i, p.i, p.q, "I", "Q"));
  result.time.timeUs.forEach((t, i) => {
    add("time", "tx_i", i, t, result.time.i[i], "us", "normalized");
    add("time", "tx_q", i, t, result.time.q[i], "us", "normalized");
  });
  result.spectrum.frequencyMHz.forEach((freq, i) => {
    add("spectrum", "tx", i, freq, result.spectrum.txDb[i], "MHz", "dB");
    add("spectrum", "rx", i, freq, result.spectrum.rxDb[i], "MHz", "dB");
  });
  r.rangeProfile.rangeM.forEach((range, i) =>
    add(
      "radar_range",
      "matched_response",
      i,
      range,
      r.rangeProfile.powerDb[i],
      "m",
      "dB_over_mean_noise",
    ),
  );
  r.angleProfile.angleDeg.forEach((angle, i) =>
    add(
      "radar_angle",
      "matched_response",
      i,
      angle,
      r.angleProfile.powerDb[i],
      "deg",
      "dB_over_mean_noise",
    ),
  );
  r.targets.forEach((target, i) => {
    add("scene_truth", "range_angle", i, target.rangeM, target.angleDeg, "m", "deg");
    add("scene_truth", "rcs_snr", i, target.rcsDbsm, target.postSnrDb, "dBsm", "dB");
  });
  r.detections.forEach((d, i) =>
    add("detected_peak", "range_angle", i, d.rangeM, d.angleDeg, "m", "deg"),
  );
  const n = result.noise,
    scene = sceneGeometry(config);
  add("noise", "relative_power", "", n.relativePowerDb, "", "dB", "");
  add("noise", "measured_snr", "", n.measuredSnrDb, "", "dB", "");
  add("noise", "peak_to_rms", "", n.peakToRmsDb, "", "dB", "");
  n.timeUs.forEach((t, i) => {
    add("noise_time", "i", i, t, n.i[i], "us", "normalized");
    add("noise_time", "q", i, t, n.q[i], "us", "normalized");
  });
  n.frequencyMHz.forEach((f, i) =>
    add("noise_spectrum", "power_per_bin", i, f, n.powerDb[i], "MHz", "dB_ref"),
  );
  add("system_geometry", "tx_isac_station", "", scene.station.xM, scene.station.yM, "m", "m");
  add(
    "system_geometry",
    "communication_receiver",
    "",
    scene.communicationReceiver.xM,
    scene.communicationReceiver.yM,
    "m",
    "m",
  );
  scene.targets.forEach((t) => add("system_geometry", `target_${t.id}`, "", t.xM, t.yM, "m", "m"));
  add("system_geometry", "receive_array_aperture", "", scene.array.apertureM, "", "m", "");
  const csv = rows
    .map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  download("MONET_SDR_measurements.csv", csv, "text/csv;charset=utf-8");
  text("app-message", "Measurements exported, including scene inputs and detected peaks.");
}

$("controls-form").addEventListener("submit", (event) => event.preventDefault());
function onControlInput(event) {
  const control = event.target;
  if (!(control.name in config)) return;
  config[control.name] =
    control.type === "checkbox"
      ? control.checked
      : numericKeys.includes(control.name)
        ? Number(control.value)
        : control.value;
  activePreset(null);
  syncControls();
  text(
    "experiment-note",
    ["otfs", "afdm", "dftsofdm"].includes(config.waveform)
      ? "Research waveform comparison: explore EVM and sampled PAPR. This flat-channel model does not demonstrate multipath or high-Doppler advantages."
      : "Custom experiment. Change one parameter at a time to see its effect.",
  );
  text("run-status", "Updating…");
  clearTimeout(updateTimer);
  updateTimer = setTimeout(run, 70);
}
$("controls-form").addEventListener("input", onControlInput);
$("geometry-form").addEventListener("input", onControlInput);
$("geometry-form").addEventListener("submit", (event) => event.preventDefault());
for (const button of document.querySelectorAll("[data-preset]"))
  button.addEventListener("click", () => {
    clearTimeout(updateTimer);
    const preset = presets[button.dataset.preset];
    config = { ...defaultConfig, ...preset.values };
    activePreset(button.dataset.preset);
    text("experiment-note", preset.note);
    run();
  });
$("reset").addEventListener("click", () => {
  clearTimeout(updateTimer);
  config = { ...defaultConfig };
  activePreset("clean");
  text("experiment-note", presets.clean.note);
  text("app-message", "");
  run();
});
$("reroll").addEventListener("click", () => {
  clearTimeout(updateTimer);
  config.seed = (config.seed % 2147483647) + 1;
  run();
});
$("export-csv").addEventListener("click", exportCsv);
$("export-config").addEventListener("click", () => {
  download(
    "MONET_SDR_settings.json",
    JSON.stringify({ app: "MONET Virtual SDR Lab", version: 2, config }, null, 2),
    "application/json",
  );
  text(
    "app-message",
    "Experiment settings exported. Use Copy link to reopen this exact configuration.",
  );
});
$("share").addEventListener("click", async () => {
  const url = new URL(location.href);
  url.search = "";
  url.searchParams.set("config", JSON.stringify(config));
  url.hash = "";
  try {
    await navigator.clipboard.writeText(url.href);
    text("app-message", "Experiment link copied. It includes all settings and the noise seed.");
  } catch {
    text("app-message", "Copy the experiment link from the address bar.");
    history.replaceState(null, "", url.href);
  }
});
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    renderCharts();
    notifyHeight();
  });
});
for (const details of document.querySelectorAll("details"))
  details.addEventListener("toggle", () => requestAnimationFrame(notifyHeight));
if (typeof ResizeObserver !== "undefined") new ResizeObserver(notifyHeight).observe(document.body);
readUrl();
syncControls();
run();
