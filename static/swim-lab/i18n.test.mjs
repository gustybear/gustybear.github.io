import test from "node:test";
import assert from "node:assert/strict";
import { language, tr, languageURL } from "./i18n.js";
import { normalizeSettings, simulate } from "./model.js";
import { classifyCoordination } from "./coordination-view.js";
import { renderKickSummary } from "./kick-timing-view.js";
import { PROFILES, applyProfile } from "./profiles.js";

test("locale follows the explicit document language and defaults to English", () => {
  assert.equal(language(), "en");
  assert.equal(language("zh-CN"), "zh");
  assert.equal(language("zh-Hans"), "zh");
  assert.equal(language("en-US"), "en");
  assert.equal(tr("Reference", "参考节奏", "en"), "Reference");
  assert.equal(tr("Reference", "参考节奏", "zh-CN"), "参考节奏");
});

test("language links round-trip actual normalized settings and iframe context", () => {
  const settings = normalizeSettings({
    kickBeats: 4, fourBeatPattern: "breathing", breathEvery: 3,
    peakGap: 0.37, handPathAngle: 12, armKickOffset: 0.043,
  });
  const zh = new URL(languageURL("https://example.org/swim-lab/?embed=1#strokeRate=42", settings, "zh"));
  assert.equal(zh.pathname, "/swim-lab/zh/");
  assert.equal(zh.search, "?embed=1");
  assert.deepEqual(normalizeSettings(Object.fromEntries(new URLSearchParams(zh.hash.slice(1)))), settings);
  const en = new URL(languageURL(zh.href, settings, "en"));
  assert.equal(en.pathname, "/swim-lab/");
  assert.equal(en.search, "?embed=1");
  assert.equal(en.hash, zh.hash);
  const standalone = new URL(languageURL("https://example.org/swim-lab/zh/?unused=1", settings, "en"));
  assert.equal(standalone.search, "");
  const framed = new URL(languageURL("https://example.org/swim-lab/", settings, "zh", true));
  assert.equal(framed.search, "?embed=1");
});

test("teaching classifications translate without changing motion observations", () => {
  const names = {
    front: "前交叉", middle: "中交叉", rear: "后交叉",
    mixed: "混合交叉（前—中）", mixedRear: "混合交叉（前—后）",
  };
  for (const name of Object.keys(PROFILES)) {
    const settings = applyProfile({}, name);
    const en = classifyCoordination(settings, "en");
    const zh = classifyCoordination(settings, "zh-CN");
    assert.equal(zh.label, names[zh.key]);
    assert.deepEqual({ ...zh, label: undefined }, { ...en, label: undefined });
    assert.match(en.label, /\//);
  }
});

function viewRoot() {
  const nodes = new Map();
  return {
    nodes,
    querySelector(id) {
      if (!nodes.has(id)) nodes.set(id, {});
      return nodes.get(id);
    },
  };
}

test("Chinese kick readouts retain exact event counts, boundaries, and side changes", () => {
  for (const kickBeats of [2, 4, 6]) {
    for (const armKickOffset of [0, 0.037]) {
      for (const time of [0, 4.2]) {
        const settings = { kickBeats, armKickOffset, fourBeatPattern: "breathing", breathEvery: 3 };
        const en = viewRoot(), zh = viewRoot();
        assert.deepEqual(renderKickSummary(zh, settings, time, "zh"), renderKickSummary(en, settings, time, "en"));
        assert.match(zh.nodes.get("#kick-cycle-count").textContent, /本划臂周期向下打腿/);
        assert.match(zh.nodes.get("#kick-between-left-right").textContent, /左臂 → 右臂：\d+ 次打腿/);
        assert.match(zh.nodes.get("#kick-boundary-summary").textContent, /间隔末端的打腿计入下一间隔/);
        assert.match(zh.nodes.get("#kick-alternation-sequence").textContent, /[左右]腿 \d+ 毫秒/);
        assert.match(en.nodes.get("#kick-cycle-count").textContent, /downbeats in this arm cycle/);
      }
    }
  }
});

test("changing the document locale leaves modeled results and settings identical", () => {
  const original = globalThis.document;
  const settings = normalizeSettings({ kickBeats: 4, breathEvery: 3, peakGap: 0.43, handPathAngle: 8 });
  try {
    globalThis.document = { documentElement: { lang: "en" } };
    const en = simulate(settings);
    globalThis.document.documentElement.lang = "zh-CN";
    assert.equal(language(), "zh");
    assert.equal(tr("Current", "当前节奏"), "当前节奏");
    assert.deepEqual(simulate(settings), en);
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});
