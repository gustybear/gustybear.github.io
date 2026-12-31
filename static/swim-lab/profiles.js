import { COORDINATION_PRESETS, normalizeSettings } from "./model.js?v=1.4";

// Constructed teaching examples, not fitted athlete data.
export const TIMING_FIELDS = Object.freeze([
  "pullDuty",
  "leftCatchDelay",
  "rightCatchDelay",
  "peakGap",
]);
export const PROFILES = Object.freeze({
  front: COORDINATION_PRESETS.front,
  middle: COORDINATION_PRESETS.middle,
  rear: COORDINATION_PRESETS.rear,
  mixed: COORDINATION_PRESETS.mixedLeft,
  mixedMirror: COORDINATION_PRESETS.mixedRight,
  mixedRear: Object.freeze({
    pullDuty: 0.4,
    leftCatchDelay: 0.22,
    rightCatchDelay: 0.35,
    peakGap: 0.41,
  }),
  mixedRearMirror: Object.freeze({
    pullDuty: 0.4,
    leftCatchDelay: 0.35,
    rightCatchDelay: 0.22,
    peakGap: 0.59,
  }),
});

export function applyProfile(input, name) {
  if (!Object.hasOwn(PROFILES, name)) throw new RangeError("Unknown coordination profile");
  return normalizeSettings({ ...input, ...PROFILES[name] });
}

export function matchingProfile(input) {
  const settings = normalizeSettings(input);
  return (
    Object.keys(PROFILES).find((name) =>
      TIMING_FIELDS.every((key) => Math.abs(settings[key] - PROFILES[name][key]) < 1e-8),
    ) || null
  );
}

export function mirrorTiming(input) {
  const settings = normalizeSettings(input);
  return normalizeSettings({
    ...settings,
    leftCatchDelay: settings.rightCatchDelay,
    rightCatchDelay: settings.leftCatchDelay,
    peakGap: 1 - settings.peakGap,
  });
}
