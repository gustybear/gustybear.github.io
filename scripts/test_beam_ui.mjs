// Node-only integration checks for the public UI event wiring. The DOM/canvas
// shim does not test visual layout; the Worker adapter runs the real solver.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { simulate } from "../static/beam-lab/physics.mjs";

const html = await readFile(new URL("../static/beam-lab/index.html", import.meta.url), "utf8");
const all = [],
  ids = new Map(),
  outputs = new Map(),
  downloads = [],
  blobs = new Map();
let drawCalls = 0,
  requestCount = 0,
  lastRequest,
  lastResult,
  nextBlob = 0;
const ctx = new Proxy(
  {},
  {
    get(target, key) {
      if (key === "createImageData") return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
      if (!(key in target))
        target[key] = () => {
          drawCalls++;
        };
      return target[key];
    },
  },
);

class Element {
  constructor(tag, attributes = {}) {
    this.tagName = tag.toUpperCase();
    this.attributes = { ...attributes };
    this.dataset = {};
    for (const [key, value] of Object.entries(attributes)) {
      if (key.startsWith("data-")) this.dataset[key.slice(5)] = value;
    }
    this.listeners = new Map();
    this.style = {};
    this.hidden = false;
    this.checked = "checked" in attributes;
    this.open = false;
    this.value = attributes.value ?? "";
    this.min = attributes.min ?? "";
    this.max = attributes.max ?? "";
    this.width = Number(attributes.width) || 560;
    this.height = Number(attributes.height) || 460;
    this.textContent = "";
    const classes = new Set((attributes.class || "").split(" "));
    this.classList = {
      add: (...values) => values.forEach((value) => classes.add(value)),
      remove: (...values) => values.forEach((value) => classes.delete(value)),
      contains: (value) => classes.has(value),
    };
  }
  set value(value) {
    this._value = String(value);
  }
  get value() {
    return this._value;
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
  getAttribute(name) {
    return this.attributes[name] ?? null;
  }
  addEventListener(name, fn) {
    if (!this.listeners.has(name)) this.listeners.set(name, []);
    this.listeners.get(name).push(fn);
  }
  emit(name, properties = {}) {
    for (const fn of this.listeners.get(name) || []) fn({ target: this, ...properties });
  }
  click() {
    if (this.tagName === "A")
      downloads.push({ filename: this.download, blob: blobs.get(this.href) });
    this.emit("click");
  }
  getContext() {
    return ctx;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: this.width, height: this.height };
  }
  setPointerCapture() {}
}

for (const match of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*?)>/gi)) {
  const attrs = {};
  for (const attribute of match[2].matchAll(
    /([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g,
  )) {
    attrs[attribute[1]] = attribute[2] ?? attribute[3] ?? attribute[4] ?? "";
  }
  const el = new Element(match[1], attrs);
  all.push(el);
  if (attrs.id) {
    assert.ok(!ids.has(attrs.id), `Duplicate HTML ID: ${attrs.id}`);
    ids.set(attrs.id, el);
  }
  if (el.tagName === "OUTPUT") outputs.set(attrs.for, el);
}
const body = all.find((el) => el.tagName === "BODY");
const main = all.find((el) => el.tagName === "MAIN");
globalThis.document = {
  body,
  getElementById: (id) => ids.get(id),
  querySelector: (selector) =>
    selector === "main" ? main : outputs.get(selector.match(/^output\[for="([^"]+)"\]$/)?.[1]),
  querySelectorAll: (selector) =>
    all.filter((el) =>
      selector === "[data-mode]"
        ? "mode" in el.dataset
        : selector === "[data-modes]" && "modes" in el.dataset,
    ),
  createElement: (tag) => new Element(tag),
};
globalThis.location = { search: "?embed=1", origin: "http://beam-lab.test" };
globalThis.window = { addEventListener() {} };
globalThis.parent = globalThis.window;
globalThis.getComputedStyle = () => ({ paddingTop: "20px", paddingBottom: "14px" });
globalThis.ResizeObserver = class {
  constructor(callback) {
    this.callback = callback;
  }
  observe() {
    this.callback();
  }
};
globalThis.Worker = class {
  constructor() {
    this.closed = false;
  }
  postMessage(data) {
    requestCount++;
    lastRequest = structuredClone(data.params);
    queueMicrotask(() => {
      if (this.closed) return;
      try {
        lastResult = simulate(data.params);
        this.onmessage?.({ data: { id: data.id, result: lastResult } });
      } catch (error) {
        this.onerror?.({ message: error.message });
      }
    });
  }
  terminate() {
    this.closed = true;
  }
};
URL.createObjectURL = (blob) => {
  const id = `blob:test-${++nextBlob}`;
  blobs.set(id, blob);
  return id;
};
URL.revokeObjectURL = (id) => blobs.delete(id);
const $ = (id) => {
  assert.ok(ids.has(id), `Missing HTML control: ${id}`);
  return ids.get(id);
};
const modeButton = (mode) => all.find((el) => el.dataset.mode === mode);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ready() {
  const start = Date.now();
  while (body.dataset.ready !== "true") {
    assert.notEqual(body.dataset.ready, "error", $("status").textContent);
    assert.ok(Date.now() - start < 10000, `UI readiness timed out: ${$("status").textContent}`);
    await sleep(10);
  }
}
async function input(id, value) {
  $(id).value = value;
  $(id).emit("input");
  await ready();
}
async function choose(mode) {
  modeButton(mode).click();
  await ready();
}
async function csv() {
  $("export").click();
  const download = downloads.at(-1);
  assert.ok(download?.blob, "Export must create a downloadable Blob");
  const lines = (await download.blob.text()).trim().split("\n");
  assert.equal(
    lines[0],
    "row,column,x_lambda,y_lambda,amplitude,outgoing_phase_deg,frequency_GHz,command_phase_deg,prephase_deg,target_phase_deg,beam,split_theta_a_deg,split_theta_b_deg,split_relative_phase_deg,split_global_phase_deg,split_prephase_seed",
  );
  return {
    filename: download.filename,
    rows: lines
      .slice(1)
      .map((line) =>
        line
          .split(",")
          .map((value, column) => (column === 10 || value === "" ? value : Number(value))),
      ),
  };
}

await import("../static/beam-lab/app.mjs");
const failures = [];
let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

await test("initial solver readiness and canvas drawing", async () => {
  await ready();
  assert.equal(lastRequest.mode, "steer");
  assert.equal(lastResult.metrics.farPeakAngle, 20);
  assert.match($("count").textContent, /^448 \/ 24²$/);
  assert.ok(drawCalls > 100);
  assert.ok(body.classList.contains("embed"));
});
await test("all eight presets complete and expose correct controls", async () => {
  for (const mode of ["steer", "focus", "bessel", "airy", "vortex", "split", "random", "custom"]) {
    await choose(mode);
    assert.equal(lastRequest.mode, mode);
    const pressed = all.filter((el) => el.getAttribute("aria-pressed") === "true");
    assert.equal(pressed.length, 1);
    assert.equal(pressed[0].dataset.mode, mode);
    for (const el of all.filter((el) => "modes" in el.dataset))
      assert.equal(el.hidden, !el.dataset.modes.split(" ").includes(mode));
    assert.ok($("mode-help").textContent.length > 20);
  }
  assert.ok($("paint").checked && $("element-editor").open);
});
await test("steering sign and far-field accessible result update", async () => {
  await choose("steer");
  await input("theta", -30);
  assert.equal(lastResult.metrics.farPeakAngle, -30);
  assert.match($("far").getAttribute("aria-label"), /-30 degrees/);
});
await test("split controls steer independently and expose the far-field result", async () => {
  await choose("split");
  assert.ok($("far-panel").open, "Split preset should open the far-field angular pattern");
  await input("splitThetaA", 10);
  await input("splitThetaB", 35);
  assert.equal(lastRequest.splitThetaA, 10);
  assert.equal(lastRequest.splitThetaB, 35);
  assert.match($("split-summary").textContent, /10/);
  assert.match($("split-summary").textContent, /35/);
  assert.ok($("split-target-power").textContent.length > 15);
  await input("splitThetaB", -25);
  assert.equal(lastRequest.splitThetaA, 10, "Changing B must leave A unchanged");
  assert.equal(lastRequest.splitThetaB, -25);
});
await test("split resolution and shared aperture resolution stay synchronized", async () => {
  await input("splitResolution", 2);
  assert.equal(lastRequest.phaseLevels, 2);
  assert.equal($("phaseLevels").value, "2");
  assert.match($("split-summary").textContent, /mirror|symmetric|symmetry/i);
  await input("phaseLevels", 4);
  assert.equal($("splitResolution").value, "4");
  await input("splitResolution", 0);
  assert.equal(lastRequest.phaseLevels, 0);
  assert.equal($("phaseLevels").value, "0");
});
await test("common phase offset is inert continuously and changes the quantized mask", async () => {
  await input("splitPrephase", "none");
  await input("splitRelativePhase", 0);
  await input("splitGlobalPhase", 0);
  const continuousPower = Array.from(lastResult.far.power);
  await input("splitGlobalPhase", 67);
  const scale = Math.max(...continuousPower, 1);
  lastResult.far.power.forEach((power, i) =>
    assert.ok(Math.abs(power - continuousPower[i]) / scale < 1e-10),
  );
  await input("splitResolution", 2);
  const quantizedBefore = (await csv()).rows.map((row) => row[7]);
  await input("splitGlobalPhase", 111);
  assert.notDeepEqual(
    (await csv()).rows.map((row) => row[7]),
    quantizedBefore,
  );
  const offsetBefore = lastRequest.splitGlobalPhase;
  $("split-random-offset").click();
  await ready();
  assert.notEqual(lastRequest.splitGlobalPhase, offsetBefore);
  assert.ok(lastRequest.splitGlobalPhase >= 0 && lastRequest.splitGlobalPhase < 360);
});
await test("relative phase acts on the second interleaved subarray", async () => {
  await input("splitResolution", 0);
  await input("splitRelativePhase", 0);
  const before = (await csv()).rows;
  await input("splitRelativePhase", 90);
  const after = (await csv()).rows;
  const moduloError = (value) => Math.abs(((value + 540) % 360) - 180);
  for (let i = 0; i < before.length; i++) {
    const expected = after[i][10] === "B" ? 90 : 0;
    assert.ok(moduloError(after[i][5] - before[i][5] - expected) < 0.00001);
  }
});
await test("fixed pre-phasing exports hardware commands and can be reproduced by seed", async () => {
  await input("splitResolution", 2);
  await input("splitPrephase", "random");
  await input("splitSeed", 17);
  const before = (await csv()).rows;
  assert.ok(before.every((row) => row[7] === 0 || row[7] === 180));
  assert.ok(before.some((row) => row[5] !== 0 && row[5] !== 180));
  assert.ok(before.some((row) => row[8] > 0));
  for (let i = 0; i < before.length; i++) {
    const row = before[i],
      element = lastResult.aperture.elements[i];
    assert.ok(Math.abs(row[5] - (element.phase * 180) / Math.PI) < 0.000001);
    assert.equal(row[10], (row[0] + row[1]) % 2 === 0 ? "A" : "B");
    assert.equal(row[11], lastRequest.splitThetaA);
    assert.equal(row[12], lastRequest.splitThetaB);
    assert.equal(row[13], lastRequest.splitRelativePhase);
    assert.equal(row[14], lastRequest.splitGlobalPhase);
    assert.equal(row[15], 17);
  }
  $("split-new-prephase").click();
  await ready();
  assert.equal(lastRequest.splitSeed, 18);
  assert.notDeepEqual(
    (await csv()).rows.map((row) => row[8]),
    before.map((row) => row[8]),
  );
  await input("splitSeed", 17);
  assert.deepEqual((await csv()).rows, before);
});
await test("phase map views redraw without changing or recomputing the beam", async () => {
  const requestsBefore = requestCount,
    fieldsBefore = lastResult,
    drawsBefore = drawCalls;
  for (const value of ["command", "assignment", "outgoing"]) {
    $("phase-map-view").value = value;
    $("phase-map-view").emit("change");
  }
  await sleep(150);
  assert.equal(requestCount, requestsBefore);
  assert.equal(lastResult, fieldsBefore);
  assert.ok(drawCalls > drawsBefore);
});
await test("focus and observation distance synchronization", async () => {
  await choose("focus");
  await input("focusZ", 57);
  assert.equal(lastRequest.zSlice, 57);
  assert.equal(lastRequest.zMax, 60);
  assert.equal(Number($("zSlice").max), 60);
  assert.match($("slice-label").textContent, /57 λ/);
  await input("zMax", 30);
  assert.equal(lastRequest.zSlice, 30);
});
await test("phase edits, hardware quantization, and CSV values", async () => {
  await choose("custom");
  await input("shape", "square");
  await input("n", 16);
  await input("phaseLevels", 4);
  $("cell-row").value = 8;
  $("cell-col").value = 8;
  $("brush").value = 80;
  $("brush").emit("input");
  $("apply-cell").click();
  await ready();
  let exported = await csv();
  assert.equal(exported.rows.length, 256);
  assert.equal(exported.filename, "rasre-custom-16x16-phase.csv");
  assert.equal(exported.rows.find((row) => row[0] === 8 && row[1] === 8)[5], 90);
  assert.match($("cell-info").textContent, /90°/);
  assert.ok(exported.rows.every((row) => Number.isInteger(row[5] / 90)));
  assert.ok(
    exported.rows.every((row) => row[10] === "" && row.slice(11).every((value) => value === "")),
  );
  await input("phaseLevels", 2);
  exported = await csv();
  // The original 80-degree desired phase is re-quantized, not the previous 90.
  assert.equal(exported.rows.find((row) => row[0] === 8 && row[1] === 8)[5], 0);
  $("clear-edits").click();
  await ready();
  assert.equal(Object.keys(lastRequest.edits).length, 0);
});
await test("inactive and out-of-range cell rejection", async () => {
  await input("shape", "circle");
  $("cell-row").value = 1;
  $("cell-col").value = 1;
  $("apply-cell").click();
  assert.match($("cell-info").textContent, /outside the circular aperture/);
  $("cell-row").value = 0;
  $("apply-cell").click();
  assert.match($("cell-info").textContent, /between 1 and 16/);
  assert.equal(Object.keys(lastRequest.edits).length, 0);
});
await test("pointer painting changes the selected active cell", async () => {
  await input("phaseLevels", 0);
  $("brush").value = 123;
  $("paint").checked = true;
  $("phase").emit("pointerdown", { clientX: 285, clientY: 205, pointerId: 1 });
  $("phase").emit("pointerup", { pointerId: 1 });
  await ready();
  assert.ok(Object.values(lastRequest.edits).includes(123));
  assert.match($("cell-info").textContent, /123°/);
});
await test("grid size changes clear edits and synchronize cell limits", async () => {
  await input("n", 32);
  assert.equal(Number($("cell-row").max), 32);
  assert.equal(Number($("cell-col").max), 32);
  assert.equal(Object.keys(lastRequest.edits).length, 0);
});
await test("random shuffle changes the mask", async () => {
  await choose("random");
  const before = (await csv()).rows;
  $("shuffle").click();
  await ready();
  assert.notDeepEqual((await csv()).rows, before);
});
await test("normalization checkbox updates rendering caption", async () => {
  $("row-normalize").checked = false;
  $("row-normalize").emit("change");
  assert.match($("xz-caption").textContent, /One peak for the entire panel/);
});
await test("frequency retains its displayed GHz unit", async () => {
  await input("frequency", 60);
  assert.match(String(outputs.get("frequency").value), /60\s*GHz/);
});
await test("paint toggle immediately updates mobile touch handling", async () => {
  await choose("focus");
  assert.equal($("phase").style.touchAction, "pan-y");
  $("paint").checked = true;
  $("paint").emit("change");
  assert.equal($("phase").style.touchAction, "none");
  $("paint").checked = false;
  $("paint").emit("change");
  assert.equal($("phase").style.touchAction, "pan-y");
});
await test("reset restores defaults and clears editing state", async () => {
  $("reset").click();
  await ready();
  assert.equal(lastRequest.mode, "steer");
  assert.equal(lastRequest.n, 24);
  assert.equal(lastRequest.phaseLevels, 0);
  assert.equal(lastRequest.frequency, 28);
  assert.equal(lastRequest.theta, 20);
  assert.equal(lastRequest.splitThetaA, 20);
  assert.equal(lastRequest.splitThetaB, -35);
  assert.equal(lastRequest.splitRelativePhase, 0);
  assert.equal(lastRequest.splitGlobalPhase, 0);
  assert.equal(lastRequest.splitPrephase, "none");
  assert.equal(lastRequest.splitSeed, 17);
  assert.equal($("splitResolution").value, "0");
  assert.equal($("phase-map-view").value, "outgoing");
  assert.equal(Object.keys(lastRequest.edits).length, 0);
  assert.equal($("paint").checked, false);
  assert.equal($("row-normalize").checked, true);
});
console.log(
  `Beam UI integration: ${passed} passed, ${failures.length} failed. Visual layout requires a real browser.`,
);
if (failures.length) process.exitCode = 1;
