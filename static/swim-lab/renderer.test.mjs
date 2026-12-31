import test from "node:test";
import assert from "node:assert/strict";
import { createPoolRenderer } from "./renderer.js";
import { applyProfile } from "./profiles.js";

test("athlete remains renderable without WebGL in every inspection view and profile", () => {
  let polygons = 0;
  const ctx = new Proxy(
    {},
    {
      get(target, key) {
        if (key === "createLinearGradient" || key === "createRadialGradient")
          return () => ({ addColorStop() {} });
        return (...args) => {
          for (const n of args)
            if (typeof n === "number") assert.ok(Number.isFinite(n), `${key} coordinate`);
          if (key === "fill") polygons++;
        };
      },
    },
  );
  const canvas = {
    dataset: {},
    getContext: () => ctx,
    getBoundingClientRect: () => ({ width: 920, height: 440 }),
  };
  const renderer = createPoolRenderer(canvas);
  for (const name of ["front", "middle", "rear", "mixed", "mixedRear"]) {
    const settings = applyProfile({}, name);
    for (const time of [0, 0.71, 1.63]) {
      const metrics = renderer.render({ time, settings, speed: 1.4, distance: 2 });
      assert.equal(metrics.kickBeats, settings.kickBeats);
      assert.equal(canvas.dataset.renderer, "canvas");
    }
  }
  for (const view of ["angled", "side", "top"]) renderer.setView(view);
  for (const focus of ["hands", "feet", "face", "body"]) renderer.setFocus(focus);
  assert.ok(polygons > 50000);
  renderer.dispose();
  const before = polygons;
  renderer.render({ time: 3 });
  assert.equal(polygons, before);
});
