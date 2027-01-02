import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const model = require('../static/picow-lab/model.js');
const centerADC = 65535 / 2;
const at = (trace, time) => trace.find(frame => frame.time === time);

test('browser global and Node export expose the same independent model', () => {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(new URL('../static/picow-lab/model.js', import.meta.url), 'utf8'), context);
  assert.deepEqual(Object.keys(context.PicoLabModel), Object.keys(model));
  assert.equal(context.PicoLabModel.signals({ light: 0 }).duty, 65535);
});

test('night lamp maps calibrated darkness to full PWM and brightness to zero', () => {
  assert.deepEqual(model.signals({ light: 0 }), { adc: 56000, duty: 65535, dutyPercent: 100, gpio: 1, valid: true });
  assert.equal(model.signals({ light: 100 }).duty, 0);
  assert.equal(model.signals({ light: 50 }).adc, 32000);
  assert.equal(model.signals({ light: 50 }).duty, 32768);
  assert.equal(model.signals({ light: 50 }).dutyPercent, 50);
  assert.equal(model.signals({ light: -10 }).adc, 56000);
  assert.equal(model.signals({ light: 110 }).adc, 8000);
  assert.equal(model.signals({ light: 100, low: 20000, high: 40000 }).duty, 0);
  assert.equal(model.signals({ light: 0, low: 20000, high: 40000 }).duty, 65535);
});

test('uncalibrated or reversed endpoints cannot produce an invalid PWM value', () => {
  for (const [low, high] of [[8000, 8000], [56000, 8000], [NaN, 56000], [8000, Infinity]]) {
    const result = model.signals({ light: 50, low, high });
    assert.equal(result.valid, false);
    assert.equal(result.duty, 0);
    assert.equal(result.dutyPercent, 0);
  }
});

test('pull-up button is active low and does not alter the sensor', () => {
  const released = model.signals({ light: 40, buttonPressed: false });
  const pressed = model.signals({ light: 40, buttonPressed: true });
  assert.equal(released.gpio, 1);
  assert.equal(pressed.gpio, 0);
  assert.equal(pressed.adc, released.adc);
});

test('joystick controls paddle velocity, clamps boundaries, and leaves input unchanged', () => {
  const initial = model.createPong();
  const saved = { ...initial };
  assert.equal(model.stepPong(initial, centerADC).paddleX, 49);
  assert.equal(model.stepPong(initial, 0).paddleX, 46);
  assert.equal(model.stepPong(initial, 65535).paddleX, 52);
  assert.equal(model.stepPong({ ...initial, paddleX: 1 }, -1).paddleX, 0);
  assert.equal(model.stepPong({ ...initial, paddleX: 97 }, 70000).paddleX, 98);
  assert.deepEqual(initial, saved);
});

test('ball reflects wall overshoot and scores only a downward paddle crossing', () => {
  const initial = model.createPong();
  const wall = model.stepPong({ ...initial, ballX: 126, vx: 2 }, centerADC);
  assert.equal(wall.ballX, 126);
  assert.equal(wall.vx, -2);
  const ceiling = model.stepPong({ ...initial, ballY: 0.5, vy: -1.2 }, centerADC);
  assert.ok(Math.abs(ceiling.ballY - 0.7) < 1e-10);
  assert.equal(ceiling.vy, 1.2);
  const hit = model.stepPong({ ...initial, ballX: 64, ballY: 58.5, vx: 0, vy: 1.2 }, centerADC);
  assert.equal(hit.score, 1);
  assert.equal(hit.vy, -1.2);
  assert.ok(Math.abs(hit.ballY - 58.3) < 1e-10);
  assert.equal(model.stepPong({ ...initial, ballY: 59.5, vy: -1.2 }, centerADC).score, 0);
});

test('missing a paddle resets the ball while preserving score and paddle position', () => {
  const initial = model.createPong();
  const miss = model.stepPong({ ...initial, ballX: 5, ballY: 62.5, score: 4, misses: 2 }, centerADC);
  assert.equal(miss.misses, 3);
  assert.equal(miss.score, 4);
  assert.equal(miss.paddleX, initial.paddleX);
  assert.equal(miss.ballX, initial.ballX);
  assert.equal(miss.ballY, initial.ballY);
  let state = initial;
  for (let frame = 0; frame < 4000; frame += 1) {
    state = model.stepPong(state, frame % 100 < 50 ? 0 : 65535);
    assert.ok(state.ballX >= 0 && state.ballX <= 127);
    assert.ok(state.ballY >= 0 && state.ballY <= 63);
    assert.ok(state.paddleX >= 0 && state.paddleX <= 98);
  }
});

test('RGB request accepts exactly six hexadecimal digits with an optional hash', () => {
  const result = model.requestColor('#AbCd12');
  assert.equal(result.valid, true);
  assert.equal(result.color, '#abcd12');
  assert.equal(result.request, 'GET /?RGB_COLOR=abcd12 HTTP/1.1');
  assert.match(result.response, /^HTTP\/1\.1 200 OK/);
  assert.deepEqual(JSON.parse(result.response.split('\r\n\r\n')[1]), { ok: true, color: '#abcd12' });
  for (const input of ['abc', 'abcdef0', 'gggggg', ' abcdef', 'abcdef\n', '##abcdef', '', null, 123456]) {
    const invalid = model.requestColor(input);
    assert.equal(invalid.valid, false, String(input));
    assert.equal(invalid.request, '');
    assert.match(invalid.response, /^HTTP\/1\.1 400 Bad Request/);
  }
});

test('MQTT payload uses repeatable five-second virtual timestamps and JSON escaping', () => {
  const input = { temp: 24.5, humidity: 61, clientId: 'student-"a"', sequence: 3 };
  const result = JSON.parse(model.mqttMessage(input));
  assert.equal(result.timestamp, '2027-01-01T00:00:15.000Z');
  assert.equal(result.timestampSeconds, 15);
  assert.equal(result.temperature, 24.5);
  assert.equal(result.humidity, 61);
  assert.equal(result.clientId, input.clientId);
  assert.equal(model.mqttMessage(input), model.mqttMessage(input));
  assert.throws(() => model.mqttMessage({ ...input, sequence: -1 }), RangeError);
});

test('dual-core clock rolls over midnight and services sensor timer during request', () => {
  const trace = model.simulateClock('dual');
  assert.equal(trace.length, 25);
  assert.equal(trace[0].clock, '23:59:57');
  assert.equal(at(trace, 3).clock, '00:00:00');
  assert.equal(at(trace, 7.5).serverBusy, true);
  assert.equal(at(trace, 7.5).sensorReads, 1);
  assert.equal(at(trace, 7.5).pendingSensor, false);
  assert.equal(at(trace, 8).serverBusy, false);
  assert.equal(at(trace, 12).clockTicks, 12);
  assert.equal(at(trace, 12).clock, '00:00:09');
});

test('blocking core loses repeated Boolean timer events, then services each flag once', () => {
  const trace = model.simulateClock('blocking');
  assert.equal(at(trace, 2).serverBusy, true);
  assert.equal(at(trace, 2).pendingClock, true);
  assert.equal(at(trace, 2).clockTicks, 1);
  assert.equal(at(trace, 7.5).clockTicks, 1);
  assert.equal(at(trace, 7.5).pendingSensor, true);
  assert.equal(at(trace, 7.5).sensorReads, 0);
  assert.equal(at(trace, 8).clockTicks, 2);
  assert.equal(at(trace, 8).sensorReads, 1);
  assert.equal(at(trace, 8).pendingClock, false);
  assert.equal(at(trace, 8).pendingSensor, false);
  assert.equal(at(trace, 12).clockTicks, 6);
  assert.equal(at(trace, 12).clock, '00:00:03');
  assert.match(at(trace, 3).events.join(' '), /already pending/);
});

test('simulation accepts an empty-duration run and rejects invalid modes or durations', () => {
  assert.equal(model.simulateClock('dual', 0).length, 1);
  assert.throws(() => model.simulateClock('async'), RangeError);
  assert.throws(() => model.simulateClock('dual', -1), RangeError);
  assert.throws(() => model.simulateClock('dual', Infinity), TypeError);
});
