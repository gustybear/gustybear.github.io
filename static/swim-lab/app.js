import {
  DEFAULTS,
  MODEL_VERSION,
  normalizeSettings,
  simulate,
  instantSignals,
} from "./model.js?v=1.2";
import { createPoolRenderer } from "./renderer.js?v=1.2.1";
import { handPathMetrics } from "./pose.js?v=1.2";

const $ = (id) => document.getElementById(id);
const fields = Object.keys(DEFAULTS);
const presets = {
  balanced: { ...DEFAULTS },
  two: { ...DEFAULTS, kickBeats: 2 },
  six: { ...DEFAULTS, kickBeats: 6 },
};
const format = (n, digits = 2) => Number(n).toFixed(digits);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let settings = normalizeSettings(Object.fromEntries(new URLSearchParams(location.hash.slice(1))));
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
let recomputeTimer;
let toastTimer;

function notify(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
  }, 3500);
  $("status").textContent = message;
}

function updateLabels() {
  $("strokeRate-value").textContent = `${settings.strokeRate} strokes/min`;
  $("kickPhase-value").textContent = `${settings.kickPhase}°`;
  $("handPathAngle-value").textContent =
    `${settings.handPathAngle > 0 ? "+" : ""}${settings.handPathAngle}°`;
  $("pullDuty-value").textContent = `${Math.round(settings.pullDuty * 100)}%`;
  $("mass-value").textContent = `${settings.mass} kg`;
  $("drag-value").textContent = `${settings.drag} N/(m/s)²`;
  $("armImpulse-value").textContent = `${settings.armImpulse} N·s`;
  $("kickImpulse-value").textContent = `${settings.kickImpulse} N·s`;
  $("breathing-note").textContent =
    settings.breathEvery % 2
      ? "Alternates left and right. Animation only."
      : `Breathes to the ${settings.breathSide}. Animation only.`;
  $("cycle-info").textContent = `${format(settings.strokeRate / 2, 1)} full cycles/min`;
}

function syncControls() {
  for (const key of fields) {
    if (key === "kickBeats") {
      document.querySelectorAll('[name="kickBeats"]').forEach((radio) => {
        radio.checked = Number(radio.value) === settings.kickBeats;
      });
    } else $(key).value = settings[key];
  }
  const preset = Object.entries(presets).find(([, value]) =>
    fields.every((key) => value[key] === settings[key]),
  );
  $("preset").value = preset?.[0] || "custom";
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
    name.title = `Phase ${s.kickPhase}°; pull ${Math.round(s.pullDuty * 100)}%; mass ${s.mass} kg; drag ${s.drag}; arm impulse ${s.armImpulse} N·s; kick impulse ${s.kickImpulse} N·s.`;
    cell(row, format(s.strokeRate, 0));
    cell(row, `${s.kickBeats}-beat`);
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
        y2: 133,
        stroke: "#274450",
        "stroke-dasharray": "3 5",
      }),
    );
    chart.append(
      svgElement(
        "text",
        { x, y: 151, fill: "#9db7c4", "font-size": 9, "text-anchor": i === 4 ? "end" : "middle" },
        `${format((i * period) / 2, 1)} s`,
      ),
    );
  }
  const rows = [
    { label: "Left arm", color: "#78eed2", y: 30 },
    { label: "Right arm", color: "#78bcff", y: 62 },
    { label: "Kick", color: "#c4a1ff", y: 94 },
    { label: "Breath", color: "#ffc879", y: 126 },
  ];
  const values = rows.map(() => []);
  for (let i = 0; i <= 360; i++) {
    const signal = instantSignals(start + (i / 360) * period * 2, settings);
    const envelope = (phase, duty) =>
      phase < duty ? (1 - Math.cos((Math.PI * 2 * phase) / duty)) / 2 : 0;
    values[0].push(envelope(signal.leftArmPhase, settings.pullDuty));
    values[1].push(envelope(signal.rightArmPhase, settings.pullDuty));
    values[2].push(settings.kickImpulse > 0 ? envelope(signal.kickPhase, 0.32) : 0);
    values[3].push(signal.breath);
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
      y2: 134,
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
  for (const key of fields) {
    const elements =
      key === "kickBeats" ? document.querySelectorAll('[name="kickBeats"]') : [$(key)];
    for (const element of elements) {
      element.addEventListener("input", () => {
        // Labels update immediately; integration is debounced while dragging.
        const next = readControls();
        settings = next;
        updateLabels();
        $("preset").value = "custom";
        clearTimeout(recomputeTimer);
        recomputeTimer = setTimeout(() => applySettings(next), 90);
      });
      element.addEventListener("change", () => applySettings(readControls(), true));
    }
  }
  $("preset").addEventListener("change", () => {
    if (presets[$("preset").value]) applySettings(presets[$("preset").value], true);
  });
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
