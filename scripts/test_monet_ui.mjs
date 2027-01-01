// Tests the real UI handlers and solver; canvas/DOM adapters do not test layout.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const html = await readFile(new URL("../static/monet-lab/index.html", import.meta.url), "utf8");
const els = [],
  ids = new Map(),
  outputs = new Map(),
  blobs = new Map(),
  downloads = [];
let draws = 0,
  share = "";
const ctx = new Proxy(
  {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    measureText: (s) => ({ width: String(s).length * 6 }),
  },
  { get: (o, k) => o[k] ?? (o[k] = () => draws++) },
);
class El {
  constructor(tag, a = {}) {
    Object.assign(this, a);
    this.tagName = tag.toUpperCase();
    this.attrs = a;
    this.dataset = {};
    for (const [k, v] of Object.entries(a)) if (k.startsWith("data-")) this.dataset[k.slice(5)] = v;
    this.listeners = new Map();
    this.hidden = "hidden" in a;
    this.checked = "checked" in a;
    this.style = { setProperty() {} };
    this.type = a.type || "";
    this.value = a.value || "";
    this.width = 480;
    this.height = 240;
    this._text = "";
    this._html = "";
    const c = new Set((a.class || "").split(" "));
    this.classList = {
      add: (x) => c.add(x),
      contains: (x) => c.has(x),
      toggle: (x, on) => (on ? c.add(x) : c.delete(x)),
    };
  }
  set innerHTML(v) {
    this._html = String(v);
    this._text = this._html.replace(/<[^>]+>/g, "");
  }
  get innerHTML() {
    return this._html;
  }
  set textContent(v) {
    this._text = String(v);
  }
  get textContent() {
    return this._text;
  }
  setAttribute(k, v) {
    this.attrs[k] = v;
  }
  getAttribute(k) {
    return this.attrs[k] ?? null;
  }
  addEventListener(k, f) {
    this.listeners.set(k, [...(this.listeners.get(k) || []), f]);
  }
  emit(k, target = this) {
    for (const f of this.listeners.get(k) || []) f({ target, preventDefault() {} });
  }
  click() {
    if (this.tagName === "A")
      downloads.push({ filename: this.download, blob: blobs.get(this.href) });
    this.emit("click");
  }
  appendChild() {}
  remove() {}
  getBoundingClientRect() {
    return { width: 480, height: 240 };
  }
  getContext() {
    return ctx;
  }
}
for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*?)>/gi)) {
  const a = {};
  for (const x of m[2].matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
    a[x[1]] = x[2] ?? x[3] ?? x[4] ?? "";
  const e = new El(m[1], a);
  els.push(e);
  if (a.id) {
    assert.ok(!ids.has(a.id), `Duplicate ${a.id}`);
    ids.set(a.id, e);
  }
  if (e.tagName === "OUTPUT") outputs.set(a.for, e);
}
const $ = (id) => {
  assert.ok(ids.has(id), `Missing ${id}`);
  return ids.get(id);
};
globalThis.document = {
  body: els.find((e) => e.tagName === "BODY"),
  documentElement: { scrollHeight: 2500 },
  getElementById: (id) => ids.get(id),
  querySelector: (s) => outputs.get(s.match(/^output\[for="([^"]+)"\]$/)?.[1]),
  querySelectorAll: (s) =>
    els.filter((e) =>
      s === "[data-preset]" ? "preset" in e.dataset : s === "details" && e.tagName === "DETAILS",
    ),
  createElement: (t) => new El(t),
};
globalThis.location = {
  href: "https://example.org/monet-lab/?embed=1",
  search: "?embed=1",
  origin: "https://example.org",
};
globalThis.window = { devicePixelRatio: 2, addEventListener() {}, parent: { postMessage() {} } };
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.cancelAnimationFrame = clearTimeout;
globalThis.ResizeObserver = class {
  observe() {}
};
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: {
    clipboard: {
      writeText: async (s) => {
        share = s;
      },
    },
  },
});
globalThis.history = { replaceState() {} };
URL.createObjectURL = (b) => {
  const k = `blob:${blobs.size}`;
  blobs.set(k, b);
  return k;
};
URL.revokeObjectURL = () => {};
await import("../static/monet-lab/app.mjs");
const wait = () => new Promise((r) => setTimeout(r, 120));
const ready = () => {
  assert.match($("run-status").textContent, /Updated/);
  assert.doesNotMatch($("app-message").textContent, /could not run/);
};
async function change(id, v) {
  const e = $(id);
  if (e.type === "checkbox") e.checked = v;
  else e.value = String(v);
  const geometryKeys = ["stationXM", "stationYM", "headingDeg", "commRangeM", "commAngleDeg"];
  $(geometryKeys.includes(id) ? "geometry-form" : "controls-form").emit("input", e);
  await wait();
  ready();
}
async function settings() {
  $("export-config").click();
  return JSON.parse(await downloads.at(-1).blob.text()).config;
}
ready();
assert.ok(draws > 100);
assert.ok(document.body.classList.contains("embed"));
assert.match(html, /<legend><span>03<\/span> ISAC receiver<\/legend>/);
for (const type of ["awgn", "colored", "impulsive"]) {
  await change("noiseType", type);
  assert.equal((await settings()).noiseType, type);
  assert.equal($("colored-noise-control").hidden, type !== "colored");
  assert.equal($("impulsive-noise-controls").hidden, type !== "impulsive");
  assert.ok(Number.isFinite(parseFloat($("noise-relative-power").textContent)));
}
await change("commSnrDb", 25);
assert.equal(parseFloat($("noise-relative-power").textContent), -25);
await change("noiseCorrelation", 0.92);
await change("impulseProbability", 0.08);
await change("impulseBoostDb", 25);
assert.equal((await settings()).impulseProbability, 0.08);
const initialScene = $("scene-locations").innerHTML;
const initialRadar = $("metric-snr").textContent;
await change("stationXM", 50);
await change("stationYM", -20);
await change("headingDeg", 90);
await change("commRangeM", 200);
await change("commAngleDeg", -20);
assert.equal((await settings()).stationXM, 50);
assert.equal((await settings()).commRangeM, 200);
assert.notEqual($("scene-locations").innerHTML, initialScene);
assert.equal($("metric-snr").textContent, initialRadar);
assert.ok($("array-dimensions").textContent.length > 10);
await change("noiseType", "awgn");
for (const mode of ["ofdm", "single", "chirp", "composite", "otfs", "dftsofdm", "afdm"]) {
  assert.ok(html.includes(`value="${mode}"`));
  await change("waveform", mode);
  assert.equal((await settings()).waveform, mode);
  if (mode === "chirp") {
    assert.equal($("metric-evm").textContent, "N/A");
    assert.ok($("modulation").disabled);
  } else {
    assert.ok(Number.isFinite(parseFloat($("metric-evm").textContent)));
    assert.ok(!$("modulation").disabled);
  }
  assert.equal($("sensing-control").hidden, mode !== "composite");
}
await change("waveform", "ofdm");
await change("commSnrDb", 40);
const high = parseFloat($("metric-evm").textContent);
await change("commSnrDb", 5);
assert.ok(parseFloat($("metric-evm").textContent) > high * 10);
await change("bandwidthMHz", 20);
const r20 = parseFloat($("metric-resolution").textContent);
await change("bandwidthMHz", 40);
assert.ok(Math.abs(parseFloat($("metric-resolution").textContent) - r20 / 2) < 0.02);
await change("secondTarget", true);
assert.ok(!$("second-target-controls").hidden);
await change("secondRangeM", 200);
assert.match($("target-results").innerHTML, /200 m/);
const seed = (await settings()).seed;
$("reroll").click();
assert.equal((await settings()).seed, seed + 1);
for (const p of els.filter((e) => "preset" in e.dataset)) {
  p.click();
  ready();
  assert.equal(p.getAttribute("aria-pressed"), "true");
}
await change("noiseType", "colored");
await change("stationXM", 40);
$("export-csv").click();
assert.match(downloads.at(-1).filename, /\.csv$/);
const csv = await downloads.at(-1).blob.text();
assert.match(csv, /"section","quantity"/);
assert.match(csv, /"scene_truth"/);
assert.match(csv, /"radar_range"/);
assert.match(csv, /"noise_time"/);
assert.match(csv, /"noise_spectrum"/);
assert.match(csv, /"system_geometry"/);
assert.doesNotMatch(csv, /NaN|undefined/);
$("share").click();
await wait();
assert.ok(new URL(share).searchParams.get("config"));
const sharedSettings = JSON.parse(new URL(share).searchParams.get("config"));
assert.equal(sharedSettings.noiseType, "colored");
assert.equal(sharedSettings.stationXM, 40);
assert.equal(new URL(share).searchParams.get("embed"), null);
$("reset").click();
ready();
assert.equal((await settings()).waveform, "ofdm");
console.log(
  "MONET UI passed: seven waveforms, three noise modes and visuals, scene configuration, controls, CSV/JSON exports and shared settings.",
);
