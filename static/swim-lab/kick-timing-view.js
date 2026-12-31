/** Count continuous downbeat peaks in [left arm peak, next left arm peak). */
import {
  normalizeSettings,
  kickCoordinationMetrics,
  kickEvents,
  kickPatternForCycle,
} from "./model.js?v=1.5";
import { tr, language } from "./i18n.js?v=1.6";
const EPS = 1e-8;
const mod = (x) => ((x % 1) + 1) % 1;
const letter = (side) => (side === "left" ? "L" : "R");
export function kickIntervalSummary(input = {}, time = 0) {
  const s = normalizeSettings(input),
    m = kickCoordinationMetrics(s, time);
  const cycleMs = 120000 / s.strokeRate;
  const safeTime = Number.isFinite(Number(time)) ? Number(time) : 0;
  const cycleIndex = Math.floor((safeTime * 1000) / cycleMs - m.leftArmPeak + EPS);
  const start = cycleIndex + m.leftArmPeak;
  const pattern = kickPatternForCycle(s, cycleIndex);
  // A translated event can cross the arm-cycle seam as breathing changes side.
  // Select real neighboring-cycle events instead of wrapping a single pattern.
  const candidates = [cycleIndex - 1, cycleIndex, cycleIndex + 1].flatMap((index) =>
    kickEvents(s, index),
  );
  const events = candidates
    .filter((event) => event.absolutePeak >= start - EPS && event.absolutePeak < start + 1 - EPS)
    .map((event) => {
      let phase = event.absolutePeak - start;
      if (phase < EPS || 1 - phase < EPS) phase = 0;
      const atArm = phase === 0 ? "left" : Math.abs(phase - s.peakGap) < EPS ? "right" : null;
      if (atArm === "right") phase = s.peakGap;
      return {
        side: event.side,
        absolutePeak: event.absolutePeak,
        phase,
        timeMs: phase * cycleMs,
        cyclePhase: mod(m.leftArmPeak + phase),
        atArm,
      };
    })
    .sort((a, b) => a.phase - b.phase);
  const interval = (start, end) =>
    events.filter((e) => e.phase > start + EPS && e.phase < end - EPS);
  return {
    totalInCycle: events.length,
    nominalKickBeats: s.kickBeats,
    cycleIndex,
    cycleStartSeconds: (start * cycleMs) / 1000,
    pattern: pattern.pattern,
    breathingSide: pattern.side,
    followsBreathing: s.kickBeats === 4 && s.fourBeatPattern === "breathing",
    cycleMs,
    events,
    intervals: [interval(0, s.peakGap), interval(s.peakGap, 1)],
    boundaries: {
      left: events.find((e) => e.atArm === "left") || null,
      right: events.find((e) => e.atArm === "right") || null,
      nextLeft: candidates.find((e) => Math.abs(e.absolutePeak - (start + 1)) < EPS) || null,
    },
  };
}
export function renderKickSummary(element, input = {}, time = 0, locale = language()) {
  const result = kickIntervalSummary(input, time);
  if (!element) return result;
  const translate = (english, chinese) => tr(english, chinese, locale);
  const sideName = (side) => side === "left" ? "左" : "右";
  const set = (id, text) => {
    const node = element.querySelector(`#${id}`);
    if (node) node.textContent = text;
  };
  set(
    "kick-cycle-count",
    translate(
      `${result.totalInCycle} downbeats in this arm cycle${result.totalInCycle !== result.nominalKickBeats ? ` · nominal ${result.nominalKickBeats}-beat` : ""}${result.followsBreathing ? ` · extra kicks: ${result.breathingSide === "left" ? "left" : "right"} interval (${result.pattern})` : ""}`,
      `本划臂周期向下打腿 ${result.totalInCycle} 次${result.totalInCycle !== result.nominalKickBeats ? ` · 标称 ${result.nominalKickBeats} 次腿` : ""}${result.followsBreathing ? ` · 额外打腿：${sideName(result.breathingSide)}侧间隔（${result.pattern}）` : ""}`,
    ),
  );
  result.intervals.forEach((events, i) => {
    const start = i ? result.boundaries.right : result.boundaries.left;
    const startName = i ? "R" : "L";
    const count = events.length + Number(Boolean(start));
    set(
      i ? "kick-between-right-left" : "kick-between-left-right",
      translate(
        `${i ? "R → next L" : "L → R"}: ${count} ${count === 1 ? "kick" : "kicks"} (${events.length} between${start ? ` + 1 at ${startName} arm peak` : ""})`,
        `${i ? "右臂 → 下一次左臂" : "左臂 → 右臂"}：${count} 次打腿（间隔内 ${events.length} 次${start ? `＋${i ? "右" : "左"}臂波峰处 1 次` : ""}）`,
      ),
    );
  });
  const boundary = (e) => e
    ? translate(`${letter(e.side)} kick`, `${sideName(e.side)}腿打水`)
    : translate("no kick peak", "无打腿波峰");
  set(
    "kick-boundary-summary",
    translate(
      `At L arm peak: ${boundary(result.boundaries.left)}. At R arm peak: ${boundary(result.boundaries.right)}. At next L arm peak: ${boundary(result.boundaries.nextLeft)}. End boundaries count in the following interval.`,
      `左臂波峰时：${boundary(result.boundaries.left)}。右臂波峰时：${boundary(result.boundaries.right)}。下一次左臂波峰时：${boundary(result.boundaries.nextLeft)}。间隔末端的打腿计入下一间隔。`,
    ),
  );
  set(
    "kick-alternation-sequence",
    result.events
      .map(
        (e) =>
          translate(
            `${letter(e.side)} ${Math.round(e.timeMs)} ms${e.atArm ? ` (${letter(e.atArm)} arm)` : ""}`,
            `${sideName(e.side)}腿 ${Math.round(e.timeMs)} 毫秒${e.atArm ? `（${sideName(e.atArm)}臂波峰）` : ""}`,
          ),
      )
      .join(" → "),
  );
  return result;
}
