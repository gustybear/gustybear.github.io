import { DEFAULTS, createAperture, farFieldAt } from "./physics.mjs";
const $ = (id) => document.getElementById(id),
  TAU = Math.PI * 2;
const state = { ...DEFAULTS, edits: {} };
const controlIds = [
  "theta",
  "splitThetaA",
  "splitThetaB",
  "splitRelativePhase",
  "splitGlobalPhase",
  "splitPrephase",
  "splitSeed",
  "focusZ",
  "focusX",
  "cone",
  "charge",
  "airyStrength",
  "zSlice",
  "n",
  "spacing",
  "shape",
  "phaseLevels",
  "taper",
  "frequency",
  "xSpan",
  "zMax",
];
const textControls = new Set(["shape", "taper", "splitPrephase"]);
let currentAperture,
  result,
  worker,
  timer,
  revision = 0,
  selected = -1;
const square = { x: 100, y: 20, w: 370, h: 370 },
  wide = { x: 65, y: 20, w: 470, h: 370 };
const modes = {
  steer: [
    "A linear phase ramp tilts the outgoing wavefront. Positive angles steer toward +x.",
    "Change the angle, then compare 16 × 16 and 32 × 32 grids. How does aperture size affect the far-field main lobe?",
  ],
  focus: [
    "A curved phase profile makes the element contributions arrive in phase at the chosen point.",
    "Move the focus sideways, then switch to 1-bit phase. What happens to the focal spot and the sidelobes?",
  ],
  bessel: [
    "A conical phase creates a narrow central region surrounded by rings. A finite aperture limits its useful range.",
    "Increase the cone angle. Watch the central region get narrower and its useful propagation length get shorter.",
  ],
  airy: [
    "A cubic phase combined with a lens creates a finite Airy-like caustic near the lens plane. This is an approximation, not an ideal Airy beam.",
    "Reverse the cubic phase strength. Does the asymmetric beam bend the other way? Move the observation plane through the lens region.",
  ],
  vortex: [
    "A helical phase winds around the aperture and creates a central null. A focusing profile brings the ring near the chosen distance.",
    "Change the vortex charge from 0 to 1, then to 2. Watch the central null and ring; opposite charges can have the same intensity.",
  ],
  split: [
    "Alternate checkerboard cells steer toward two independent angles in the x–z plane. Try two angles on the same side, or an asymmetric pair across broadside.",
    "Set A to +10° and B to +35°. Compare continuous and 1-bit phases, then try fixed random pre-phasing. Can you explain the mirror lobes?",
  ],
  random: [
    "Uncorrelated element phases create a speckled field instead of a coherent main beam.",
    "Compare a random mask with the focused mask. Can a few element edits restore a sharp spot?",
  ],
  custom: [
    "Start with a flat phase, then edit cells to build your own wavefront. Open the element editor below.",
    "Paint one half of the aperture at 180°. What happens to the intensity on the central axis?",
  ],
};
const presets = {
  steer: { theta: 20, xSpan: 16, zSlice: 20, zMax: 50 },
  focus: { focusZ: 20, focusX: 0, xSpan: 10, zSlice: 20, zMax: 50 },
  bessel: { cone: 12, xSpan: 10, zSlice: 12, zMax: 50 },
  airy: { airyStrength: 8, focusZ: 20, xSpan: 10, zSlice: 28, zMax: 50, taper: "gaussian" },
  vortex: { charge: 1, focusZ: 20, xSpan: 8, zSlice: 20, zMax: 50 },
  split: {
    splitThetaA: 20,
    splitThetaB: -35,
    splitRelativePhase: 0,
    splitGlobalPhase: 0,
    splitPrephase: "none",
    splitSeed: 17,
    xSpan: 16,
    zSlice: 20,
    zMax: 50,
  },
  random: { xSpan: 12, zSlice: 15, zMax: 50 },
  custom: { xSpan: 12, zSlice: 20, zMax: 50 },
};
if (new URLSearchParams(location.search).has("embed")) document.body.classList.add("embed");
const tidy = (n) => Number(n.toFixed(1)).toString();
function labelValue(id, value) {
  if (id === "frequency") return `${value} GHz`;
  if (
    [
      "theta",
      "cone",
      "brush",
      "splitThetaA",
      "splitThetaB",
      "splitRelativePhase",
      "splitGlobalPhase",
    ].includes(id)
  )
    return `${value}°`;
  if (["focusZ", "focusX", "zSlice", "zMax"].includes(id)) return `${value} λ`;
  if (id === "xSpan") return `±${value} λ`;
  if (id === "airyStrength") return `${value} rad`;
  return value;
}
function syncUI() {
  $("zSlice").max = state.zMax;
  $("phase").style.touchAction = $("paint").checked ? "none" : "pan-y";
  controlIds.forEach((id) => {
    $(id).value = state[id];
    const o = document.querySelector(`output[for="${id}"]`);
    if (o) o.value = labelValue(id, state[id]);
  });
  $("splitResolution").value = state.phaseLevels;
  $("split-summary").textContent =
    `Checkerboard A: ${state.splitThetaA}° · B: ${state.splitThetaB}°. ` +
    (state.phaseLevels === 2 && state.splitPrephase === "none"
      ? "1-bit phases with uniform illumination create equal-power mirror lobes. Common phase offsets cannot remove this symmetry."
      : state.splitPrephase === "random"
        ? `Compensated fixed pre-phasing, seed ${state.splitSeed}. Requires a matching phase layer or illumination; improvement is not guaranteed.`
        : "Angles are independent; closely spaced beams may merge. Interleaving can create additional lobes outside this cut.");
  ["cell-row", "cell-col"].forEach((id) => ($(id).max = state.n));
  document
    .querySelectorAll("[data-mode]")
    .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.mode === state.mode)));
  document
    .querySelectorAll("[data-modes]")
    .forEach((el) => (el.hidden = !el.dataset.modes.split(" ").includes(state.mode)));
  $("mode-help").textContent = modes[state.mode][0];
  $("challenge").textContent = modes[state.mode][1];
  $("slice-label").textContent = `z = ${tidy(state.zSlice)} λ`;
  const count = Object.keys(state.edits).length;
  $("edit-count").textContent = count ? ` · ${count} edited` : "";
  document.querySelector('output[for="brush"]').value = `${$("brush").value}°`;
  updateCellInfo();
}
function pickMode(mode) {
  Object.assign(state, { mode, taper: "uniform" }, presets[mode], { edits: {} });
  selected = -1;
  $("phase-map-view").value = "outgoing";
  if (mode === "split") $("far-panel").open = true;
  if (mode === "custom") {
    $("element-editor").open = true;
    $("paint").checked = true;
  } else $("paint").checked = false;
  syncUI();
  schedule();
}
document
  .querySelectorAll("[data-mode]")
  .forEach((b) => b.addEventListener("click", () => pickMode(b.dataset.mode)));
controlIds.forEach((id) =>
  $(id).addEventListener("input", () => {
    if (!textControls.has(id) && ($(id).value === "" || !Number.isFinite(Number($(id).value))))
      return;
    state[id] = textControls.has(id) ? $(id).value : Number($(id).value);
    if (id === "splitSeed")
      state.splitSeed = Math.max(1, Math.min(4294967295, Math.round(state.splitSeed)));
    if (id === "frequency") state.frequency = Math.max(1, Math.min(300, state.frequency));
    if (["n", "shape"].includes(id)) {
      state.edits = {};
      selected = -1;
    }
    if (id === "focusZ") {
      state.zSlice = state.focusZ;
      state.zMax = Math.max(state.zMax, Math.ceil(state.focusZ / 5) * 5);
    }
    state.zSlice = Math.min(state.zSlice, state.zMax);
    syncUI();
    schedule();
  }),
);
$("reset").addEventListener("click", () => {
  Object.assign(state, DEFAULTS, { edits: {} });
  selected = -1;
  $("paint").checked = false;
  $("row-normalize").checked = true;
  $("phase-map-view").value = "outgoing";
  syncUI();
  schedule();
});
$("shuffle").addEventListener("click", () => {
  state.seed += 1;
  state.edits = {};
  syncUI();
  schedule();
});
$("splitResolution").addEventListener("input", () => {
  state.phaseLevels = Number($("splitResolution").value);
  syncUI();
  schedule();
});
$("split-random-offset").addEventListener("click", () => {
  state.splitGlobalPhase = (state.splitGlobalPhase + 1 + Math.floor(Math.random() * 359)) % 360;
  syncUI();
  schedule();
});
$("split-new-prephase").addEventListener("click", () => {
  state.splitSeed = state.splitSeed >= 4294967295 ? 1 : state.splitSeed + 1;
  syncUI();
  schedule();
});
$("phase-map-view").addEventListener("change", drawPhase);
$("row-normalize").addEventListener("change", () => {
  if (result) drawFields();
});
$("brush").addEventListener("input", () => {
  document.querySelector('output[for="brush"]').value = `${$("brush").value}°`;
});
$("paint").addEventListener("change", () => {
  $("phase").style.touchAction = $("paint").checked ? "none" : "pan-y";
});
function schedule() {
  revision++;
  clearTimeout(timer);
  if (worker) {
    worker.terminate();
    worker = null;
  }
  currentAperture = createAperture(state);
  drawPhase();
  updateMetrics();
  updateCellInfo();
  $("status").classList.remove("error");
  $("status").textContent = "Computing field…";
  $("split-target-power").textContent = "Computing power at target directions…";
  $("plots").classList.add("pending");
  document.body.dataset.ready = "false";
  const myRevision = revision;
  timer = setTimeout(() => {
    try {
      worker = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => {
        if (data.id !== revision) return;
        if (data.error) {
          showError(data.error);
          return;
        }
        result = data.result;
        drawFields();
        drawFar();
        $("status").textContent = `Ready · ${result.aperture.elements.length} elements`;
        $("plots").classList.remove("pending");
        document.body.dataset.ready = "true";
        worker.terminate();
        worker = null;
      };
      worker.onerror = (event) => showError(event.message || "Worker unavailable");
      worker.postMessage({ id: myRevision, params: structuredClone(state) });
    } catch (error) {
      showError(error.message);
    }
  }, 90);
}
function showError(message) {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  $("status").classList.add("error");
  $("status").textContent = `Could not compute: ${message}. Reload to retry.`;
  document.body.dataset.ready = "error";
}
function updateMetrics() {
  const a = currentAperture,
    l = 299.792458 / state.frequency;
  $("count").textContent = `${a.elements.length} / ${state.n}²`;
  $("aperture-size").textContent = `${tidy(a.width)} λ · ${tidy((a.width * l) / 10)} cm`;
  $("far-distance").textContent =
    `${tidy(2 * a.diameter * a.diameter)} λ · ${tidy((2 * a.diameter * a.diameter * l) / 1000)} m`;
}
function base(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b1f27";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "15px system-ui";
  ctx.lineWidth = 1;
  return ctx;
}
function axes(ctx, box, xMin, xMax, yMin, yMax, yLabel) {
  ctx.strokeStyle = "#3b5861";
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = "#a8c0c2";
  ctx.font = "15px system-ui";
  for (let i = 0; i <= 4; i++) {
    const x = box.x + (i * box.w) / 4,
      y = box.y + box.h - (i * box.h) / 4;
    ctx.textAlign = "center";
    ctx.fillText(tidy(xMin + ((xMax - xMin) * i) / 4), x, box.y + box.h + 23);
    ctx.textAlign = "right";
    ctx.fillText(tidy(yMin + ((yMax - yMin) * i) / 4), box.x - 10, y + 5);
  }
  ctx.textAlign = "center";
  ctx.fillText("x / λ", box.x + box.w / 2, box.y + box.h + 49);
  ctx.save();
  ctx.translate(box.x - 54, box.y + box.h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
}
function drawPhase() {
  const ctx = base($("phase")),
    a = currentAperture,
    box = square,
    view = state.mode === "split" ? $("phase-map-view").value : "outgoing";
  ctx.fillStyle = "#071319";
  ctx.fillRect(box.x, box.y, box.w, box.h);
  a.elements.forEach((e) => {
    const row = Math.floor(e.index / a.n),
      col = e.index % a.n;
    ctx.fillStyle =
      view === "assignment"
        ? e.beam === "A"
          ? "#72e5b3"
          : "#f3bb73"
        : `hsl(${((view === "command" ? e.commandPhase : e.phase) / TAU) * 360} 77% 60%)`;
    ctx.fillRect(
      box.x + (col * box.w) / a.n,
      box.y + (row * box.h) / a.n,
      box.w / a.n + 0.5,
      box.h / a.n + 0.5,
    );
    if (e.index === selected) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        box.x + (col * box.w) / a.n + 1,
        box.y + (row * box.h) / a.n + 1,
        box.w / a.n - 2,
        box.h / a.n - 2,
      );
    }
  });
  axes(ctx, box, -a.width / 2, a.width / 2, -a.width / 2, a.width / 2, "y / λ");
  $("phase-legend").classList[view === "assignment" ? "add" : "remove"]("assignment");
  $("phase-legend-start").textContent = view === "assignment" ? "A" : "0°";
  $("phase-legend-end").textContent = view === "assignment" ? "B" : "360°";
  $("phase-caption").textContent =
    view === "assignment"
      ? "Green cells steer toward A; amber cells steer toward B. Each group spans the aperture."
      : view === "command"
        ? "Programmable phase after compensation and quantization. With pre-phasing, this differs from the outgoing phase."
        : state.mode === "split" && state.splitPrephase === "random"
          ? "Outgoing phase drives the field calculation. Fixed pre-phasing lets it vary across cells even with 1-bit commands."
          : "Each color is an outgoing phase. Edit individual elements below.";
  $("phase").setAttribute(
    "aria-label",
    `${state.mode} aperture ${view} map, ${a.elements.length} active elements. Use the element editor for keyboard access.`,
  );
}
const stops = [
  [8, 16, 30],
  [64, 50, 132],
  [175, 65, 150],
  [248, 124, 88],
  [255, 240, 162],
];
function color(value) {
  const t = Math.max(0, Math.min(1, value)) * 4,
    idx = Math.min(3, Math.floor(t)),
    f = t - idx;
  return stops[idx].map((v, i) => Math.round(v + (stops[idx + 1][i] - v) * f));
}
function heatmap(canvas, map, isXZ) {
  const ctx = base(canvas),
    box = isXZ ? wide : square,
    off = document.createElement("canvas");
  off.width = map.width;
  off.height = map.height;
  const oc = off.getContext("2d"),
    pixels = oc.createImageData(map.width, map.height),
    peak = Math.max(...map.values, 1e-30);
  for (let row = 0; row < map.height; row++) {
    const rowPeak =
      isXZ && $("row-normalize").checked
        ? Math.max(...map.values.slice(row * map.width, (row + 1) * map.width), 1e-30)
        : peak;
    for (let col = 0; col < map.width; col++) {
      const i = row * map.width + col,
        db = 10 * Math.log10(Math.max(1e-30, map.values[i]) / rowPeak),
        rgb = color((db + 30) / 30),
        j = i * 4;
      pixels.data[j] = rgb[0];
      pixels.data[j + 1] = rgb[1];
      pixels.data[j + 2] = rgb[2];
      pixels.data[j + 3] = 255;
    }
  }
  oc.putImageData(pixels, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, box.x, box.y, box.w, box.h);
  axes(
    ctx,
    box,
    map.xMin,
    map.xMax,
    isXZ ? map.zMin : map.yMin,
    isXZ ? map.zMax : map.yMax,
    isXZ ? "z / λ" : "y / λ",
  );
  if (isXZ) {
    const y = box.y + ((map.zMax - state.zSlice) / (map.zMax - map.zMin)) * box.h;
    ctx.strokeStyle = "#e7fff2";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (["focus", "airy", "vortex"].includes(state.mode) && state.focusZ <= map.zMax) {
      const target = state.mode === "focus" ? state.focusX : 0,
        x = box.x + ((target - map.xMin) / (map.xMax - map.xMin)) * box.w,
        zy = box.y + ((map.zMax - state.focusZ) / (map.zMax - map.zMin)) * box.h;
      if (x >= box.x && x <= box.x + box.w) {
        ctx.strokeStyle = "#72e5b3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, zy, 7, 0, TAU);
        ctx.stroke();
      }
    }
  }
}
function drawFields() {
  heatmap($("xz"), result.xz, true);
  heatmap($("xy"), result.xy, false);
  $("xz-caption").textContent =
    ($("row-normalize").checked
      ? "Each z row has its own peak. "
      : "One peak for the entire panel. ") +
    "Dashed line: observation plane. Axis scales differ." +
    (["focus", "airy", "vortex"].includes(state.mode)
      ? " Green circle: design focus / lens reference."
      : "");
}
function drawFar() {
  const ctx = base($("far")),
    box = { x: 70, y: 22, w: 1020, h: 230 },
    peak = Math.max(...result.far.power, 1e-30);
  ctx.font = "16px system-ui";
  ctx.fillStyle = "#a8c0c2";
  ctx.strokeStyle = "#29454c";
  for (let db = -40; db <= 0; db += 10) {
    const y = box.y - (db / 40) * box.h;
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(`${db}`, box.x - 12, y + 5);
  }
  for (let angle = -80; angle <= 80; angle += 20) {
    const x = box.x + ((angle + 80) / 160) * box.w;
    ctx.textAlign = "center";
    ctx.fillText(`${angle}°`, x, box.y + box.h + 28);
  }
  ctx.save();
  ctx.translate(21, box.y + box.h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Relative power / dB", 0, 0);
  ctx.restore();
  ctx.fillText("Angle from broadside · x–z cut", box.x + box.w / 2, box.y + box.h + 57);
  if (state.mode === "split") {
    [
      ["A", state.splitThetaA, "#72e5b3"],
      ["B", state.splitThetaB, "#f3bb73"],
    ].forEach(([name, angle, color], i) => {
      const x = box.x + ((angle + 80) / 160) * box.w;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(x, box.y);
      ctx.lineTo(x, box.y + box.h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.fillText(`${name} ${angle}°`, x, box.y + 18 + i * 19);
    });
    const elements = result.aperture.elements,
      coherent = Math.max(1e-30, elements.reduce((sum, e) => sum + e.amplitude, 0) ** 2),
      targetDB = (angle) =>
        (10 * Math.log10(Math.max(1e-30, farFieldAt(elements, angle).power) / coherent)).toFixed(1);
    $("split-target-power").textContent =
      `At targets: A (${state.splitThetaA}°) ${targetDB(state.splitThetaA)} dB · B (${state.splitThetaB}°) ${targetDB(state.splitThetaB)} dB. Reference: this full aperture coherently steered into one direction. These are not power fractions or efficiencies.`;
  }
  ctx.strokeStyle = "#72e5b3";
  ctx.lineWidth = 3;
  ctx.beginPath();
  result.far.power.forEach((power, i) => {
    const db = Math.max(-40, 10 * Math.log10(Math.max(power, 1e-30) / peak)),
      x = box.x + ((result.far.angles[i] + 80) / 160) * box.w,
      y = box.y - (db / 40) * box.h;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.stroke();
  $("far").setAttribute(
    "aria-label",
    `Far-field angular cut. Peak in this cut at ${result.metrics.farPeakAngle} degrees; power normalized to the cut peak.` +
      (state.mode === "split"
        ? ` Requested A ${state.splitThetaA} degrees and B ${state.splitThetaB} degrees.`
        : ""),
  );
}
function updateCellInfo() {
  if (!currentAperture) return;
  const e = currentAperture.elements.find((el) => el.index === selected);
  if (e) {
    $("cell-row").value = Math.floor(e.index / state.n) + 1;
    $("cell-col").value = (e.index % state.n) + 1;
    $("cell-info").textContent =
      `Row ${Math.floor(e.index / state.n) + 1}, column ${(e.index % state.n) + 1}: outgoing phase ${tidy((e.phase / TAU) * 360)}°, amplitude ${e.amplitude.toFixed(2)}.` +
      (state.mode === "split"
        ? ` Beam ${e.beam}; programmable phase ${tidy((e.commandPhase / TAU) * 360)}°, fixed pre-phase ${tidy((e.prephase / TAU) * 360)}°.`
        : "") +
      " Rows run from +y to −y.";
  } else
    $("cell-info").textContent =
      "Select an active cell on the phase map, or enter a row and column. Rows run from +y to −y.";
}
function applyCell(index) {
  if (!currentAperture.elements.some((e) => e.index === index)) {
    $("cell-info").textContent =
      "That cell is outside the circular aperture. Choose an active cell.";
    return;
  }
  selected = index;
  state.edits[index] = Number($("brush").value);
  syncUI();
  schedule();
}
$("apply-cell").addEventListener("click", () => {
  const row = Number($("cell-row").value),
    col = Number($("cell-col").value);
  if (
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    row < 1 ||
    col < 1 ||
    row > state.n ||
    col > state.n
  ) {
    $("cell-info").textContent = `Choose a row and column between 1 and ${state.n}.`;
    return;
  }
  applyCell((row - 1) * state.n + col - 1);
});
$("clear-edits").addEventListener("click", () => {
  state.edits = {};
  syncUI();
  schedule();
});
function pointerCell(event) {
  const c = $("phase"),
    r = c.getBoundingClientRect(),
    x = ((event.clientX - r.left) / r.width) * c.width,
    y = ((event.clientY - r.top) / r.height) * c.height,
    col = Math.floor(((x - square.x) / square.w) * state.n),
    row = Math.floor(((y - square.y) / square.h) * state.n);
  if (col < 0 || row < 0 || col >= state.n || row >= state.n) return -1;
  const index = row * state.n + col;
  return currentAperture.elements.some((e) => e.index === index) ? index : -1;
}
let dragging = false,
  lastPainted = -1;
$("phase").addEventListener("pointerdown", (event) => {
  const index = pointerCell(event);
  if (index < 0) return;
  selected = index;
  dragging = true;
  lastPainted = index;
  $("phase").setPointerCapture(event.pointerId);
  $("element-editor").open = true;
  if ($("paint").checked) applyCell(index);
  else {
    drawPhase();
    updateCellInfo();
  }
});
$("phase").addEventListener("pointermove", (event) => {
  if (!dragging || !$("paint").checked) return;
  const index = pointerCell(event);
  if (index >= 0 && index !== lastPainted) {
    lastPainted = index;
    applyCell(index);
  }
});
["pointerup", "pointercancel"].forEach((name) =>
  $("phase").addEventListener(name, () => {
    dragging = false;
    lastPainted = -1;
  }),
);
$("export").addEventListener("click", () => {
  const rows = [
    "row,column,x_lambda,y_lambda,amplitude,outgoing_phase_deg,frequency_GHz,command_phase_deg,prephase_deg,target_phase_deg,beam,split_theta_a_deg,split_theta_b_deg,split_relative_phase_deg,split_global_phase_deg,split_prephase_seed",
  ];
  currentAperture.elements.forEach((e) =>
    rows.push(
      [
        Math.floor(e.index / state.n) + 1,
        (e.index % state.n) + 1,
        e.x,
        e.y,
        e.amplitude.toFixed(6),
        ((e.phase / TAU) * 360).toFixed(6),
        state.frequency,
        ((e.commandPhase / TAU) * 360).toFixed(6),
        ((e.prephase / TAU) * 360).toFixed(6),
        ((e.targetPhase / TAU) * 360).toFixed(6),
        e.beam,
        ...(state.mode === "split"
          ? [
              state.splitThetaA,
              state.splitThetaB,
              state.splitRelativePhase,
              state.splitGlobalPhase,
              state.splitSeed,
            ]
          : ["", "", "", "", ""]),
      ].join(","),
    ),
  );
  const url = URL.createObjectURL(
      new Blob([rows.join("\n") + "\n"], { type: "text/csv;charset=utf-8" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = `rasre-${state.mode}-${state.n}x${state.n}-phase.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
let lastHeight = 0;
function reportHeight() {
  const padding = getComputedStyle(document.body);
  const height = Math.ceil(
    document.querySelector("main").getBoundingClientRect().height +
      parseFloat(padding.paddingTop) +
      parseFloat(padding.paddingBottom),
  );
  if (height !== lastHeight) {
    lastHeight = height;
    if (parent !== window)
      parent.postMessage({ type: "rasre-beam-lab-height", height: height + 4 }, location.origin);
  }
}
new ResizeObserver(reportHeight).observe(document.querySelector("main"));
window.addEventListener("load", reportHeight);
syncUI();
schedule();
