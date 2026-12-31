/**
 * Qualitative, pose-derived reference names for inter-arm entry timing.
 *
 * Chinese front/middle/rear coordination observes the opposite arm when a
 * hand enters. This is distinct from both lateral hand-path crossing and IdC
 * (the gap/overlap between propulsive phases). The 60/120 degree boundaries
 * below divide illustrative teaching examples near 30/90/150 degrees; they
 * are not validated thresholds or measurements of a real swimmer.
 * https://sport.nuaa.edu.cn/2007/0704/c3676a60245/page.htm
 */
import { normalizeSettings, coordinationMetrics } from "./model.js?v=1.5";
import { swimmerPose } from "./pose.js?v=1.5";
import { tr, language } from "./i18n.js?v=1.6";

const DEG = 180 / Math.PI;
const POSITION_REGIONS = new Set(["front", "middle", "rear"]);
const LABELS = Object.freeze({
  front: ["前交叉 / Front coordination", "前交叉"],
  middle: ["中交叉 / Middle coordination", "中交叉"],
  rear: ["后交叉 / Rear coordination", "后交叉"],
});

function oppositeArmAtEntry(time, enteringSide, settings) {
  const pose = swimmerPose(time, settings);
  const otherSide = enteringSide === "left" ? "right" : "left";
  const arm = pose.arms[otherSide];
  const [dx, dy, dz] = arm.fingertip.map((value, i) => value - arm.shoulder[i]);
  // Undo torso roll on a vector: no world-origin translation is necessary.
  const bodyY = dy * Math.cos(pose.roll) + dz * Math.sin(pose.roll);
  const angle = Math.atan2(-bodyY, dx) * DEG;
  const stage = arm.stage;
  // An arm can still point aft just after exit. Its recovery stage takes
  // priority over its angle, so that exit is not mislabeled rear coordination.
  const region =
    stage === "recovery"
      ? "recovery"
      : angle < 0 || angle > 180
        ? "above"
        : angle < 60
          ? "front"
          : angle <= 120
            ? "middle"
            : "rear";
  return { region, angle, stage };
}

/**
 * Derive a reference label from the current animation, without changing it.
 * leftEntry describes the RIGHT arm at LEFT entry; rightEntry describes the
 * LEFT arm at RIGHT entry. angle is a torso-sagittal shoulder-to-fingertip
 * angle, measured downward from forward: underwater vectors are in [0,180].
 * A recovery/above-plane vector may have a negative angle; its region, not
 * that angle, determines whether a front/middle/rear reference is applicable.
 */
export function classifyCoordination(input = {}, locale = language()) {
  const settings = normalizeSettings(input);
  const offset = coordinationMetrics(settings).rightEntryOffset;
  const period = 120 / settings.strokeRate;
  const leftEntry = oppositeArmAtEntry(0, "left", settings);
  const rightEntry = oppositeArmAtEntry(period * offset, "right", settings);
  const observations = { leftEntry, rightEntry };

  if (offset < 0.03 || offset > 0.97)
    return {
      key: "synchronized",
      label: tr("同步入水 / Synchronized", "同步入水", locale),
      ...observations,
    };

  if (POSITION_REGIONS.has(leftEntry.region) && POSITION_REGIONS.has(rightEntry.region)) {
    if (leftEntry.region === rightEntry.region)
      return { key: leftEntry.region, label: tr(...LABELS[leftEntry.region], locale), ...observations };
    // Name the actual pairing, so front-middle and front-rear teaching
    // examples cannot silently substitute for one another.
    const regions = new Set([leftEntry.region, rightEntry.region]);
    const frontMiddle = regions.has("front") && regions.has("middle");
    const frontRear = regions.has("front") && regions.has("rear");
    return {
      key: frontMiddle ? "mixed" : frontRear ? "mixedRear" : "asymmetric",
      label: frontMiddle
        ? tr("混合交叉（前—中） / Front–middle", "混合交叉（前—中）", locale)
        : frontRear
          ? tr("混合交叉（前—后） / Front–rear", "混合交叉（前—后）", locale)
          : tr("不对称配合 / Asymmetric", "不对称配合", locale),
      ...observations,
    };
  }

  return {
    key: "other",
    label: tr("其他配合 / Other", "其他配合", locale),
    ...observations,
  };
}
