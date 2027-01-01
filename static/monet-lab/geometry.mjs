import { C, normalizeConfig } from "./model.mjs";

// The sensing model is monostatic: transmitter and sensing receiver share one
// station. Communication-receiver geometry is a visual aid; its SNR is supplied
// by the channel controls, not inferred from distance in this teaching model.
export function sceneGeometry(input = {}) {
  const c = normalizeConfig(input);
  const station = { xM: c.stationXM ?? 0, yM: c.stationYM ?? 0, headingDeg: c.headingDeg ?? 0 };
  const rad = Math.PI / 180;
  const position = (rangeM, angleDeg) => {
    const direction = (station.headingDeg + angleDeg) * rad;
    return {
      xM: station.xM + rangeM * Math.sin(direction),
      yM: station.yM + rangeM * Math.cos(direction),
      rangeM,
      angleDeg,
    };
  };
  const communicationReceiver = position(c.commRangeM ?? 160, c.commAngleDeg ?? -35);
  const targets = [
    { id: "A", ...position(c.targetRangeM, c.targetAngleDeg), rcsDbsm: c.targetRcsDbsm },
  ];
  if (c.secondTarget)
    targets.push({
      id: "B",
      ...position(c.secondRangeM, c.secondAngleDeg),
      rcsDbsm: c.secondRcsDbsm,
    });
  const heading = station.headingDeg * rad;
  const broadside = { x: Math.sin(heading), y: Math.cos(heading) };
  const wavelengthM = C / (c.carrierGHz * 1e9);
  const spacingM = wavelengthM / 2;
  const apertureM = (c.elements - 1) * spacingM;
  const axis = { x: Math.cos(heading), y: -Math.sin(heading) };
  const array = {
    elements: c.elements,
    wavelengthM,
    spacingM,
    apertureM,
    axis,
    elementPositions: Array.from({ length: c.elements }, (_, index) => {
      const offset = index * spacingM - apertureM / 2;
      return { xM: station.xM + axis.x * offset, yM: station.yM + axis.y * offset };
    }),
  };
  const points = [station, communicationReceiver, ...targets];
  const xs = points.map((p) => p.xM),
    ys = points.map((p) => p.yM);
  const xCenter = (Math.min(...xs) + Math.max(...xs)) / 2;
  const yCenter = (Math.min(...ys) + Math.max(...ys)) / 2;
  const xSpan = Math.max(80, Math.max(...xs) - Math.min(...xs));
  const ySpan = Math.max(80, Math.max(...ys) - Math.min(...ys));
  const padding = Math.max(xSpan, ySpan) * 0.14;
  const bounds = {
    xMin: xCenter - xSpan / 2 - padding,
    xMax: xCenter + xSpan / 2 + padding,
    yMin: yCenter - ySpan / 2 - padding,
    yMax: yCenter + ySpan / 2 + padding,
  };
  return { station, communicationReceiver, targets, array, broadside, bounds };
}
