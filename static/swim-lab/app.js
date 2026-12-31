import {
  DEFAULTS,
  MODEL_VERSION,
  normalizeSettings,
  simulate,
  instantSignals,
  coordinationMetrics,
  kickOffsetBounds,
  kickCoordinationMetrics,
} from "./model.js?v=1.5";
import { createPoolRenderer } from "./renderer.js?v=1.5";
import { handPathMetrics } from "./pose.js?v=1.5";
import { classifyCoordination } from "./coordination-view.js?v=1.5";
import { renderKickSummary } from "./kick-timing-view.js?v=1.5";
import { PROFILES, applyProfile, matchingProfile, mirrorTiming } from "./profiles.js?v=1.5";

const $ = (id) => document.getElementById(id);
const fields = Object.keys(DEFAULTS);
const format = (n, digits = 2) => Number(n).toFixed(digits);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sharedSettings = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
// Old shared links explicitly described the v1.4 even four-beat rhythm.
if (sharedSettings.kickBeats === "4" && !sharedSettings.fourBeatPattern) {
  sharedSettings.fourBeatPattern = "even";
} else if (
  sharedSettings.fourBeatPattern &&
  !["breathing", "even"].includes(sharedSettings.fourBeatPattern)
) {
  sharedSettings.fourBeatPattern = "breathing";
}
let settings = normalizeSettings(sharedSettings);
let result;
let reference;
let renderer;
let saved = [];
let serial = 0;
let time = 0;
let distance = 0;
let running = !reduceMotion;
let playbackRate = 1;
let needsRender = true;
let visible = true;
let previousFrame = 0;
let chartWindow = -1;
let kickSummaryCycle = NaN;
let recomputeTimer;
let toastTimer;
let lastProfile = null;

const profileNames = {
  front: "前交叉 / Front",
  middle: "中交叉 / Middle",
  rear: "后交叉 / Rear",
  mixed: "混合交叉（前—中） / Front–middle",
  mixedMirror: "混合交叉（前—中） / Front–middle · mirrored",
  mixedRear: "混合交叉（前—后） / Front–rear",
  mixedRearMirror: "混合交叉（前—后） / Front–rear · mirrored",
};
const profileDescriptions = {
  front:
    "Both entry snapshots show the other hand forward in early pull. Longer forward extension creates the waiting rhythm.",
  middle:
    "Both entry snapshots show the other hand beneath the shoulder, midway through the underwater pull.",
  rear: "Both entry snapshots show the other hand farther aft, still pushing underwater before recovery.",
  mixed:
    "Alternates a forward hand at one entry and a hand under the shoulder at the other. Swap sides to reverse the pattern.",
  mixedRear:
    "Alternates a forward hand at one entry and an aft hand at the other. This differs from front–middle.",
};

function updateProfileState() {
  const matched = matchingProfile(settings);
  const selected = matched || lastProfile;
  const base = selected?.replace("Mirror", "");
  const mixed = base?.startsWith("mixed");
  document.querySelectorAll("[data-coordination-profile]").forEach((button) => {
    const active = matched && button.dataset.coordinationProfile === (mixed ? "mixed" : base);
    button.setAttribute("aria-pressed", String(Boolean(active)));
  });
  $("profile-status").textContent = matched
    ? `${profileNames[matched]} · editable preset`
    : "Custom timing · 自定义精调";
  $("profile-description").textContent =
    (profileDescriptions[base] || "Choose a teaching example, then adjust the raw timings.") +
    (matched ? "" : " The reference below follows the actual motion.");
  $("mixed-options").hidden = !mixed;
  $("profile-mirror").hidden = !mixed;
  if (mixed) $("mixed-variant").value = base === "mixedRear" ? "front-rear" : "front-middle";
  const front = PROFILES.front;
  $("front-timing-hint").textContent =
    `Try front: peak gap ${front.peakGap * 100}%, pull ${front.pullDuty * 100}%, left/right entry → pull ${front.leftCatchDelay * 100}% each. Peak spacing alone cannot produce both forward snapshots.`;
}

function loadProfile(name) {
  lastProfile = name;
  applySettings(applyProfile(settings, name));
  $("timing-adjustments").open = true;
  inspectPhase(0, true);
  notify(`${profileNames[name]} loaded. Paused at left entry; inspect right entry or press Play.`);
}

function notify(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
  }, 3500);
  $("status").textContent = message;
}

function signedMs(ms) {
  const rounded = Math.round(ms);
  return rounded === 0
    ? "0 ms · aligned"
    : `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)} ms · ${rounded > 0 ? "later" : "earlier"}`;
}

function updateLabels() {
  $("strokeRate-value").textContent = `${settings.strokeRate} strokes/min`;
  const kickBounds = kickOffsetBounds(settings);
  const periodMs = 120000 / settings.strokeRate;
  $("armKickOffset").min = kickBounds.min;
  $("armKickOffset").max = kickBounds.max;
  $("armKickOffset").value = settings.armKickOffset;
  $("armKickOffset-value").textContent = signedMs(settings.armKickOffset * periodMs);
  $("armKickOffset-min").textContent = `${Math.round(-kickBounds.min * periodMs)} ms earlier`;
  $("armKickOffset-max").textContent = `${Math.round(kickBounds.max * periodMs)} ms later`;
  const kickSync = kickCoordinationMetrics(settings);
  $("kick-sync-left").textContent = signedMs(kickSync.leftMs);
  $("kick-sync-right").textContent = signedMs(kickSync.rightMs);
  $("four-beat-options").hidden = settings.kickBeats !== 4;
  $("kick-pattern-note").textContent =
    settings.kickBeats === 4
      ? settings.fourBeatPattern === "even"
        ? "Four evenly spaced downbeats per full cycle · comparison pattern."
        : "Four downbeats per full cycle · two extra kicks follow the breathing side."
      : "Downbeats remain evenly spaced through the full cycle.";
  $("kick-sync-note").textContent =
    settings.kickBeats === 4
      ? settings.fourBeatPattern === "even"
        ? "Even 2 + 2: with symmetric arm peaks, aligning one same-side pair does not align the other."
        : "Breathing-side 3 + 1: two extra kicks during the breathing-side arm interval; one kick on the other interval. Zero offset aligns both same-side peaks. The side follows your breathing pattern."
      : `${settings.kickBeats === 2 ? "2-beat (1 + 1)" : "6-beat (3 + 3)"}: evenly alternating kicks continue across cycles. Unequal arm peak spacing can leave different left/right offsets.`;
  $("handPathAngle-value").textContent =
    `${settings.handPathAngle > 0 ? "+" : ""}${settings.handPathAngle}°`;
  $("pullDuty-value").textContent =
    `${format(settings.pullDuty * 100, 1)}% · ${Math.round((settings.pullDuty * 120000) / settings.strokeRate)} ms`;
  const maxDelay = Math.min(0.45, 0.85 - settings.pullDuty);
  for (const side of ["left", "right"]) {
    const field = `${side}CatchDelay`;
    $(field).max = maxDelay.toFixed(3);
    $(field).value = settings[field];
    $(`${field}-value`).textContent =
      `${format(settings[field] * 100, 1)}% · ${Math.round(settings[field] * periodMs)} ms`;
  }
  $("peakGap-value").textContent =
    `${format(settings.peakGap * 100, 1)}% · ${Math.round((settings.peakGap * 120000) / settings.strokeRate)} ms`;
  $("coordination-name").textContent = "Adjust the waveform, then inspect the motion";
  $("timing-limit").textContent =
    `Percent of one full cycle. Delays are capped at ${format(maxDelay * 100, 1)}% to leave at least 15% for recovery.`;
  $("mass-value").textContent = `${settings.mass} kg`;
  $("drag-value").textContent = `${settings.drag} N/(m/s)²`;
  $("armImpulse-value").textContent = `${settings.armImpulse} N·s`;
  $("kickImpulse-value").textContent = `${settings.kickImpulse} N·s`;
  $("breathing-note").textContent =
    settings.breathEvery % 2
      ? "Alternates left and right; breathing-side four-beat timing follows the turn."
      : `Breathes to the ${settings.breathSide}; breathing-side four-beat timing follows that side.`;
  $("cycle-info").textContent = `${format(settings.strokeRate / 2, 1)} full cycles/min`;
  updateProfileState();
  updateKickReadout(true);
}

function updateKickReadout(force = false) {
  const cycle = Math.floor(
    (time * settings.strokeRate) / 120 - settings.leftCatchDelay - settings.pullDuty / 2,
  );
  if (force || cycle !== kickSummaryCycle) {
    renderKickSummary($("kick-interval-summary"), settings, time);
    kickSummaryCycle = cycle;
  }
}

function syncControls() {
  const kickBounds = kickOffsetBounds(settings);
  $("armKickOffset").min = kickBounds.min;
  $("armKickOffset").max = kickBounds.max;
  const maxDelay = Math.min(0.45, 0.85 - settings.pullDuty);
  for (const side of ["left", "right"]) $(`${side}CatchDelay`).max = maxDelay.toFixed(3);
  for (const key of fields) {
    if (key === "kickBeats") {
      document.querySelectorAll('[name="kickBeats"]').forEach((radio) => {
        radio.checked = Number(radio.value) === settings.kickBeats;
      });
    } else $(key).value = settings[key];
  }
  updateLabels();
}

function applySettings(next, announce = false) {
  clearTimeout(recomputeTimer);
  settings = normalizeSettings(next);
  syncControls();
  const fullView = new URL("./", location.href);
  fullView.search = "";
  fullView.hash = new URLSearchParams(settings).toString();
  $("expand").href = fullView.href;
  result = simulate(settings);
  needsRender = true;
  time = 0;
  distance = 0;
  chartWindow = -1;
  const geometry = handPathMetrics(settings);
  $("entry-spacing").textContent = `${format(geometry.entrySpacing * 100, 1)} cm`;
  $("midline-crossing").textContent = geometry.crossesMidline ? "Yes" : "No";
  $("midline-crossing").classList.toggle("crossing", geometry.crossesMidline);
  const m = result.metrics;
  $("meanSpeed").textContent = format(m.meanSpeed);
  $("pace25").textContent = format(m.pace25, 1);
  $("speedCV").textContent = `${format(m.speedCV * 100, 1)}%`;
  $("dragPower").textContent = format(m.dragPower, 0);
  $("distancePerCycle").textContent = `${format(m.distancePerCycle)} m per full cycle`;
  $("numerics").textContent =
    `Model ${MODEL_VERSION}. RK4 integration at ≥240 steps/s; ${format(result.warmupSeconds, 1)} s settling, then ${format(result.measurementSeconds, 1)} s measured across 12 full cycles. This is a steady-rhythm comparison, not a simulated race start. The mannequin illustrates event timing; its geometry does not generate the model forces.`;
  renderComparison();
  drawCoordination();
  drawChart();
  if (announce)
    $("status").textContent =
      `Rhythm updated. Modeled mean speed ${format(m.meanSpeed)} metres per second; 25 metre equivalent ${format(m.pace25, 1)} seconds.`;
}

function readControls() {
  const value = {};
  for (const key of fields)
    value[key] =
      key === "kickBeats"
        ? document.querySelector('[name="kickBeats"]:checked').value
        : $(key).value;
  return normalizeSettings(value);
}

function cell(row, value, tag = "td") {
  const element = document.createElement(tag);
  element.textContent = value;
  row.append(element);
  return element;
}

function renderComparison() {
  const body = $("comparisons");
  body.replaceChildren();
  const rows = [
    { label: "Reference", ...reference },
    ...saved,
    { label: "Current", ...result, current: true },
  ];
  for (const item of rows) {
    const row = document.createElement("tr");
    if (item.current) row.className = "current";
    const s = item.settings;
    const m = item.metrics;
    const name = cell(row, item.label, "th");
    name.scope = "row";
    name.title = `Peak gap ${format(s.peakGap * 100, 1)}%; pull ${format(s.pullDuty * 100, 1)}%; entry delays L/R ${format(s.leftCatchDelay * 100, 1)}% / ${format(s.rightCatchDelay * 100, 1)}%; left kick ${signedMs(kickCoordinationMetrics(s).leftMs)}; mass ${s.mass} kg; drag ${s.drag}.`;
    cell(row, classifyCoordination(s).label);
    const timing = coordinationMetrics(s);
    cell(row, `${handoffText(timing.leftToRight, s)} / ${handoffText(timing.rightToLeft, s)}`);
    cell(row, format(s.strokeRate, 0));
    cell(
      row,
      `${s.kickBeats}-beat${s.kickBeats === 4 ? (s.fourBeatPattern === "even" ? " · even" : " · breath side") : ""}`,
    );
    cell(row, `${s.breathEvery} / ${s.breathEvery % 2 ? "alt." : s.breathSide}`);
    cell(row, `${s.handPathAngle}°`);
    const geometry = handPathMetrics(s);
    cell(
      row,
      `${format(geometry.entrySpacing * 100, 1)} cm${geometry.crossesMidline ? " · crosses" : ""}`,
    );
    cell(row, `${format(m.meanSpeed)} m/s`);
    cell(row, `${format(m.pace25, 1)} s`);
    cell(row, `${format(m.speedCV * 100, 1)}%`);
    cell(row, `${format(m.dragPower, 0)} W`);
    const actions = cell(row, "");
    if (!item.current) {
      const restore = document.createElement("button");
      restore.type = "button";
      restore.textContent = "Load";
      restore.setAttribute("aria-label", `Load ${item.label}`);
      restore.addEventListener("click", () => {
        applySettings(item.settings, true);
        notify(`${item.label} loaded.`);
      });
      actions.append(restore);
      if (item.id) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete";
        remove.textContent = "×";
        remove.setAttribute("aria-label", `Remove ${item.label}`);
        remove.addEventListener("click", () => {
          saved = saved.filter((value) => value.id !== item.id);
          renderComparison();
          notify(`${item.label} removed.`);
        });
        actions.append(remove);
      }
    }
    body.append(row);
  }
  const speedChange = (result.metrics.meanSpeed / reference.metrics.meanSpeed - 1) * 100;
  const powerChange = (result.metrics.dragPower / reference.metrics.dragPower - 1) * 100;
  const sign = (value) => `${value >= 0 ? "+" : ""}${format(value, 1)}%`;
  $("comparison-note").textContent =
    `Current versus reference: ${sign(speedChange)} mean speed; ${sign(powerChange)} modeled drag power. A faster result may require more input. This is not an energy-efficiency score.`;
  $("save").disabled = saved.length >= 4;
  $("save").textContent = saved.length >= 4 ? "Four rhythms saved" : "Save this rhythm";
}

const svgNS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes, text) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  if (text) el.textContent = text;
  return el;
}

function handoffText(fraction, s = settings) {
  const ms = Math.abs(fraction) * (120 / s.strokeRate) * 1000;
  return ms < 0.01 ? "continuous" : `${Math.round(ms)} ms ${fraction > 0 ? "overlap" : "gap"}`;
}
function drawCoordination() {
  const chart = $("coordination-chart");
  chart.replaceChildren();
  const x0 = 45,
    w = 640,
    y0 = 115,
    height = 75;
  const period = 120 / settings.strokeRate;
  const startPhase = settings.leftCatchDelay + settings.pullDuty / 2 - 0.25;
  const peakForce = (2 * settings.armImpulse) / (settings.pullDuty * period);
  const samples = Array.from({ length: 401 }, (_, i) => {
    const signal = instantSignals((startPhase + i / 200) * period, settings);
    return {
      x: x0 + (i / 400) * w,
      l: signal.leftArmForce / peakForce,
      r: signal.rightArmForce / peakForce,
    };
  });
  for (let i = 0; i < 400; i++)
    if (samples[i].l > 1e-7 && samples[i].r > 1e-7)
      chart.append(
        svgElement("rect", {
          x: samples[i].x,
          y: 34,
          width: w / 400 + 0.2,
          height: 81,
          fill: "#e8b960",
          opacity: 0.14,
        }),
      );
  for (let i = 0; i <= 4; i++) {
    const x = x0 + (w * i) / 4;
    chart.append(
      svgElement("line", {
        x1: x,
        x2: x,
        y1: 32,
        y2: 119,
        stroke: "#294b59",
        "stroke-dasharray": "3 5",
      }),
    );
    chart.append(
      svgElement(
        "text",
        { x, y: 141, fill: "#a2bbc6", "font-size": 10, "text-anchor": i === 4 ? "end" : "middle" },
        `${format((period * i) / 2, 2)} s`,
      ),
    );
  }
  for (const [key, color] of [
    ["l", "#78eed2"],
    ["r", "#78bcff"],
  ]) {
    const points = samples
      .map((p) => `${p.x.toFixed(2)},${(y0 - height * p[key]).toFixed(2)}`)
      .join(" ");
    chart.append(
      svgElement("polyline", { points, fill: "none", stroke: color, "stroke-width": 2.4 }),
    );
  }
  const leftX = x0 + (w * 0.25) / 2,
    rightX = x0 + (w * (0.25 + settings.peakGap)) / 2;
  for (const [x, label, color] of [
    [leftX, "Left peak", "#78eed2"],
    [rightX, "Right peak ↔", "#78bcff"],
  ]) {
    chart.append(
      svgElement("line", {
        x1: x,
        x2: x,
        y1: 30,
        y2: 117,
        stroke: color,
        opacity: 0.7,
        "stroke-dasharray": "3 4",
      }),
    );
    chart.append(
      svgElement(
        "text",
        { x, y: 23, fill: color, "font-size": 10, "text-anchor": "middle" },
        label,
      ),
    );
  }
  chart.append(
    svgElement("circle", {
      id: "right-peak-handle",
      cx: rightX,
      cy: 40,
      r: 9,
      fill: "#78bcff",
      stroke: "#e6f5ff",
      "stroke-width": 2,
      style: "cursor:ew-resize;touch-action:none",
    }),
  );
  chart.append(
    svgElement("line", {
      id: "coordination-playhead",
      x1: x0,
      x2: x0,
      y1: 32,
      y2: 119,
      stroke: "white",
      "stroke-width": 1,
      opacity: 0.7,
    }),
  );
  const t = coordinationMetrics(settings);
  $("handoff-lr").textContent = handoffText(t.leftToRight);
  $("handoff-rl").textContent = handoffText(t.rightToLeft);
  $("idc-value").textContent = `${t.idc >= 0 ? "+" : ""}${format(t.idc * 100, 1)}%`;
  $("coordination-coverage").textContent =
    `No arm propulsion: ${format(t.gapFraction * 100, 1)}% of cycle · Both arms propelling: ${format(t.overlapFraction * 100, 1)}%. Kick thrust is separate.`;
  const reference = classifyCoordination(settings);
  $("coordination-class").textContent = reference.label;
  const regionNames = {
    front: "forward",
    middle: "under shoulder",
    rear: "aft",
    recovery: "recovering",
    entry: "entering",
    other: "other",
  };
  $("entry-reference").textContent =
    `At left entry: right arm ${regionNames[reference.leftEntry.region] || reference.leftEntry.region}. At right entry: left arm ${regionNames[reference.rightEntry.region] || reference.rightEntry.region}.`;
  updatePhaseReadout();
}
function updatePhaseReadout() {
  const phase = (((time / (120 / settings.strokeRate)) % 1) + 1) % 1;
  const startPhase = settings.leftCatchDelay + settings.pullDuty / 2 - 0.25;
  const plotPhase = (((time / (120 / settings.strokeRate) - startPhase) % 2) + 2) % 2;
  const x = 45 + plotPhase * 320;
  $("coordination-playhead")?.setAttribute("x1", x);
  $("coordination-playhead")?.setAttribute("x2", x);
  if (document.activeElement !== $("motion-phase")) $("motion-phase").value = phase * 100;
  $("motion-phase-value").textContent = `${format(phase * 100, 1)}%`;
  const signal = instantSignals(time, settings);
  const stageNames = { entry: "forward / catch", pull: "pull + push", recovery: "recovery" };
  $("stage-status").textContent =
    `Left: ${stageNames[signal.leftStage]} · Right: ${stageNames[signal.rightStage]}`;
}
function inspectPhase(fraction, sideView = false) {
  running = false;
  time = fraction * (120 / settings.strokeRate);
  distance = 0;
  chartWindow = -1;
  if (sideView) {
    $("focus").value = "body";
    renderer.setFocus("body");
    renderer.setView("side");
    $("speed-overlay").hidden = false;
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.disabled = false;
      button.setAttribute("aria-pressed", String(button.dataset.view === "side"));
    });
  }
  updatePlayback();
  updatePhaseReadout();
}

function drawChart() {
  const chart = $("rhythm-chart");
  const period = 120 / settings.strokeRate;
  const windowIndex = Math.floor(time / (period * 2));
  if (chartWindow === windowIndex) return;
  chartWindow = windowIndex;
  const start = windowIndex * period * 2;
  chart.replaceChildren();
  chart.append(
    svgElement(
      "title",
      {},
      "Timing envelopes across two full arm cycles. Each row is scaled independently; heights do not compare force between arms and kicks.",
    ),
  );
  const plotX = 78,
    plotW = 607;
  for (let i = 0; i <= 4; i++) {
    const x = plotX + (plotW * i) / 4;
    chart.append(
      svgElement("line", {
        x1: x,
        x2: x,
        y1: 9,
        y2: 165,
        stroke: i === 2 ? "#e8b960" : "#274450",
        "stroke-dasharray": i === 2 ? "none" : "3 5",
      }),
    );
    chart.append(
      svgElement(
        "text",
        { x, y: 183, fill: "#9db7c4", "font-size": 9, "text-anchor": i === 4 ? "end" : "middle" },
        `${format((i * period) / 2, 1)} s`,
      ),
    );
  }
  const rows = [
    { label: "Left arm", color: "#78eed2", y: 30 },
    { label: "Left kick", color: "#c2f198", y: 62 },
    { label: "Right arm", color: "#78bcff", y: 94 },
    { label: "Right kick", color: "#c4a1ff", y: 126 },
    { label: "Breath", color: "#ffc879", y: 158 },
  ];
  const values = rows.map(() => []);
  for (let i = 0; i <= 360; i++) {
    const signal = instantSignals(start + (i / 360) * period * 2, settings);
    const envelope = (phase, duty) =>
      phase < duty ? (1 - Math.cos((Math.PI * 2 * phase) / duty)) / 2 : 0;
    values[0].push(envelope(signal.leftPropulsionPhase, settings.pullDuty));
    values[1].push(signal.leftKickEnvelope);
    values[2].push(envelope(signal.rightPropulsionPhase, settings.pullDuty));
    values[3].push(signal.rightKickEnvelope);
    values[4].push(signal.breath);
  }
  rows.forEach((row, index) => {
    chart.append(
      svgElement("text", { x: 0, y: row.y - 4, fill: row.color, "font-size": 10 }, row.label),
    );
    chart.append(
      svgElement("line", { x1: plotX, x2: plotX + plotW, y1: row.y, y2: row.y, stroke: "#284653" }),
    );
    const points = values[index]
      .map((value, i) => `${format(plotX + (i / 360) * plotW)},${format(row.y - value * 21)}`)
      .join(" ");
    chart.append(
      svgElement("polyline", {
        points,
        fill: "none",
        stroke: row.color,
        "stroke-width": 1.7,
        "stroke-linejoin": "round",
      }),
    );
  });
  chart.append(
    svgElement("line", {
      id: "playhead",
      x1: plotX,
      x2: plotX,
      y1: 6,
      y2: 166,
      stroke: "#ffffff",
      "stroke-width": 1,
      opacity: 0.7,
    }),
  );
}

function speedAt(t) {
  const phase = t % result.measurementSeconds;
  const samples = result.samples;
  const index = Math.min(samples.length - 2, Math.floor(phase / result.sampleInterval));
  const a = samples[index],
    b = samples[index + 1];
  const mix = Math.min(1, Math.max(0, (phase - a.t) / (b.t - a.t)));
  return a.v + (b.v - a.v) * mix;
}

function frame(timestamp) {
  const dt = previousFrame ? Math.min(0.05, (timestamp - previousFrame) / 1000) * playbackRate : 0;
  previousFrame = timestamp;
  if (visible && result && (running || needsRender)) {
    if (running) {
      distance += speedAt(time) * dt;
      time += dt;
    }
    const speed = speedAt(time);
    renderer.render({ time, settings, speed, distance, running });
    needsRender = false;
    updatePhaseReadout();
    updateKickReadout();
    $("live-speed").textContent = `${format(speed)} m/s`;
    drawChart();
    const phase = (time / (240 / settings.strokeRate)) % 1;
    const x = 78 + phase * 607;
    const line = $("playhead");
    line?.setAttribute("x1", x);
    line?.setAttribute("x2", x);
  }
  requestAnimationFrame(frame);
}

function updatePlayback() {
  needsRender = true;
  $("play").textContent = running ? "Pause" : "Play";
  $("play").setAttribute("aria-pressed", String(running));
  $("play-state").textContent = running
    ? playbackRate === 1
      ? "LIVE"
      : `${playbackRate}× SLOW`
    : "PAUSED";
}

async function share() {
  const url = new URL("./", location.href);
  url.search = "";
  url.hash = new URLSearchParams(settings).toString();
  try {
    await navigator.clipboard.writeText(url.href);
    notify("Rhythm link copied. It includes all model settings.");
  } catch {
    const existing = $("copy-link-field");
    if (existing) existing.remove();
    const field = document.createElement("input");
    field.id = "copy-link-field";
    field.type = "text";
    field.readOnly = true;
    field.value = url.href;
    field.setAttribute("aria-label", "Rhythm link. Select and copy this URL.");
    field.style.cssText =
      "width:100%;padding:12px;margin-bottom:12px;background:#123142;color:white;border:1px solid #78eed2;border-radius:8px";
    $("app").insertBefore(field, $("app").children[1]);
    field.focus();
    field.select();
    notify("Copy the selected link to share this rhythm.");
  }
}

function exportCSV() {
  const columns = [
    "name",
    "model_version",
    ...fields,
    "coordination_reference",
    "leftEntry_oppositeRegion",
    "rightEntry_oppositeRegion",
    "leftToRight_cycleFraction",
    "rightToLeft_cycleFraction",
    "meanIdC_fraction",
    "armGap_fraction",
    "armOverlap_fraction",
    "left_sameSideKickOffset_ms",
    "right_sameSideKickOffset_ms",
    "entrySpacing_m",
    "crossesMidline",
    "meanSpeed_m_s",
    "pace25_s",
    "distancePerCycle_m",
    "speedCV_fraction",
    "dragPower_W",
  ];
  const items = [{ label: "Reference", ...reference }, ...saved, { label: "Current", ...result }];
  const rows = items.map((item) => [
    item.label,
    MODEL_VERSION,
    ...fields.map((key) => item.settings[key]),
    classifyCoordination(item.settings).label,
    classifyCoordination(item.settings).leftEntry.region,
    classifyCoordination(item.settings).rightEntry.region,
    ...["leftToRight", "rightToLeft", "idc", "gapFraction", "overlapFraction"].map(
      (key) => coordinationMetrics(item.settings)[key],
    ),
    kickCoordinationMetrics(item.settings).leftMs,
    kickCoordinationMetrics(item.settings).rightMs,
    handPathMetrics(item.settings).entrySpacing,
    handPathMetrics(item.settings).crossesMidline,
    ...["meanSpeed", "pace25", "distancePerCycle", "speedCV", "dragPower"].map(
      (key) => item.metrics[key],
    ),
  ]);
  const csv = [columns, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "SwimCoachAI_Rhythm_Comparison.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("Exported modeled results and all input assumptions.");
}

function bind() {
  document.querySelectorAll("[data-coordination-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.coordinationProfile;
      loadProfile(
        name === "mixed" && $("mixed-variant").value === "front-rear" ? "mixedRear" : name,
      );
    });
  });
  $("mixed-variant").addEventListener("change", () =>
    loadProfile($("mixed-variant").value === "front-rear" ? "mixedRear" : "mixed"),
  );
  $("profile-mirror").addEventListener("click", () => {
    const next = mirrorTiming(settings);
    const name = matchingProfile(next);
    if (name) loadProfile(name);
    else {
      applySettings(next);
      inspectPhase(0, true);
      notify("Left/right arm timings swapped. Custom values retained.");
    }
  });
  let draggingPeak = false;
  const peakChart = $("coordination-chart");
  const movePeak = (event) => {
    const matrix = peakChart.getScreenCTM();
    if (!matrix) return;
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const gap = Math.min(0.85, Math.max(0.15, ((x - 45) / 640) * 2 - 0.25));
    $("peakGap").value = Math.round(gap * 1000) / 1000;
    applySettings(readControls());
  };
  peakChart.addEventListener("pointerdown", (event) => {
    if (event.target.id !== "right-peak-handle") return;
    draggingPeak = true;
    peakChart.setPointerCapture(event.pointerId);
    event.preventDefault();
    movePeak(event);
  });
  peakChart.addEventListener("pointermove", (event) => {
    if (draggingPeak) movePeak(event);
  });
  peakChart.addEventListener("pointerup", (event) => {
    draggingPeak = false;
    if (peakChart.hasPointerCapture(event.pointerId))
      peakChart.releasePointerCapture(event.pointerId);
  });
  peakChart.addEventListener("pointercancel", () => {
    draggingPeak = false;
  });
  $("motion-phase").addEventListener("input", () =>
    inspectPhase(Number($("motion-phase").value) / 100),
  );
  $("left-entry").addEventListener("click", () => inspectPhase(0, true));
  $("right-entry").addEventListener("click", () =>
    inspectPhase(coordinationMetrics(settings).rightEntryOffset, true),
  );
  for (const key of fields) {
    const elements =
      key === "kickBeats" ? document.querySelectorAll('[name="kickBeats"]') : [$(key)];
    for (const element of elements) {
      element.addEventListener("input", () => {
        // Labels update immediately; integration is debounced while dragging.
        const next = readControls();
        settings = next;
        updateLabels();
        clearTimeout(recomputeTimer);
        recomputeTimer = setTimeout(() => applySettings(next), 90);
      });
      element.addEventListener("change", () => applySettings(readControls(), true));
    }
  }
  $("reset").addEventListener("click", () => {
    applySettings(DEFAULTS, true);
    notify("Default rhythm restored. Saved comparisons are retained.");
  });
  $("play").addEventListener("click", () => {
    running = !running;
    updatePlayback();
  });
  $("restart").addEventListener("click", () => {
    time = 0;
    distance = 0;
    chartWindow = -1;
    needsRender = true;
    notify("Motion restarted. Metrics represent steady swimming.");
  });
  $("playback-rate").addEventListener("change", () => {
    playbackRate = Number($("playback-rate").value);
    updatePlayback();
    notify(
      playbackRate === 1
        ? "Normal playback speed."
        : "Slow motion. Performance estimates are unchanged.",
    );
  });
  window.addEventListener("resize", () => {
    needsRender = true;
  });
  document.querySelectorAll("[data-view]").forEach((button) =>
    button.addEventListener("click", () => {
      renderer.setView(button.dataset.view);
      document
        .querySelectorAll("[data-view]")
        .forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    }),
  );
  $("focus").addEventListener("change", () => {
    renderer.setFocus($("focus").value);
    $("speed-overlay").hidden = $("focus").value !== "body";
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.disabled = $("focus").value === "face";
    });
    needsRender = true;
  });
  $("inspect-path").addEventListener("click", () => {
    $("focus").value = "body";
    renderer.setFocus("body");
    renderer.setView("top");
    $("speed-overlay").hidden = false;
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.disabled = false;
      button.setAttribute("aria-pressed", String(button.dataset.view === "top"));
    });
    needsRender = true;
  });
  $("save").addEventListener("click", () => {
    if (saved.length >= 4) return;
    serial++;
    saved.push({
      id: serial,
      label: `Rhythm ${serial}`,
      settings: { ...result.settings },
      metrics: { ...result.metrics },
    });
    renderComparison();
    notify(`Rhythm ${serial} saved for comparison.`);
  });
  $("share").addEventListener("click", share);
  $("download").addEventListener("click", exportCSV);
  window.addEventListener("hashchange", () =>
    applySettings(Object.fromEntries(new URLSearchParams(location.hash.slice(1))), true),
  );
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    previousFrame = 0;
    needsRender = true;
  });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      previousFrame = 0;
      needsRender = true;
    }).observe($("app"));
}

function setupEmbedding() {
  if (new URLSearchParams(location.search).get("embed") === "1")
    document.body.classList.add("embedded");
  if (window.parent !== window) {
    let lastHeight = 0;
    const resize = () => {
      const height = Math.ceil($("app").getBoundingClientRect().height + 2);
      if (height !== lastHeight) {
        lastHeight = height;
        window.parent.postMessage({ type: "swimcoach-lab-height", height }, location.origin);
      }
    };
    new ResizeObserver(resize).observe($("app"));
    resize();
  }
}

try {
  reference = simulate(DEFAULTS);
  renderer = createPoolRenderer($("pool"));
  bind();
  setupEmbedding();
  applySettings(settings);
  updatePlayback();
  requestAnimationFrame(frame);
} catch (error) {
  $("load-error").hidden = false;
  $("load-error").textContent =
    "The virtual pool could not start in this browser. Please reload, or try a current browser with JavaScript and Canvas enabled.";
  console.error("SwimCoach AI initialization failed:", error);
}
