'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../../static/ece260-lab/sequential-arithmetic-model.js');
let assertions = 0;
const equal = (actual, expected, message) => { assert.deepEqual(actual, expected, message); assertions++; };
const throws = fn => { assert.throws(fn); assertions++; };
const popcount = value => value.toString(2).replaceAll('0', '').length;
const run = (a, b) => {
  let state = M.start(a, b);
  while (state.phase !== 'DONE') state = M.step(state);
  return state;
};

equal(M.createState(), { phase: 'IDLE', a: 0, b: 0, p: 0, m: 0, q: 0, bitIndex: 0,
  cycles: 0, additions: 0, history: [], last: null });
const idle = M.createState();
equal(M.step(idle), idle, 'IDLE holds without counting a clock action');
equal(M.check(idle).ok, false);

// Every unsigned 8-bit operand pair is compared with integer multiplication.
// At each completed iteration, P contains the contribution of the low k bits
// of B, while M*Q represents the contribution not yet accumulated.
for (let a = 0; a <= 255; a++) {
  for (let b = 0; b <= 255; b++) {
    let state = M.start(a, b);
    equal([state.phase, state.a, state.b, state.p, state.m, state.q, state.cycles],
      ['ADD', a, b, 0, a, b, 1]);
    equal(state.p + state.m * state.q, a * b, 'load invariant');
    for (let bit = 0; bit < 8; bit++) {
      state = M.step(state);
      equal([state.phase, state.bitIndex, state.cycles], ['SHIFT', bit, 2 + bit * 2]);
      equal(state.p, a * (b % (2 ** (bit + 1))), 'partial sum after conditional ADD');
      equal(state.last.addPerformed, Math.floor(b / 2 ** bit) % 2 === 1);
      state = M.step(state);
      equal([state.phase, state.bitIndex, state.cycles],
        [bit === 7 ? 'DONE' : 'ADD', bit + 1, 3 + bit * 2]);
      equal([state.m, state.q], [a * 2 ** (bit + 1), Math.floor(b / 2 ** (bit + 1))]);
      equal(state.p + state.m * state.q, a * b, 'remaining product invariant after SHIFT');
    }
    equal([state.p, state.cycles, state.additions, state.history.length],
      [a * b, 17, popcount(b), 17], 'full product, fixed latency, data-dependent additions');
  }
}

// The worked example shows the reused adder and the exact edge accounting.
const example = run(13, 11);
equal(example.p, 143);
equal(example.history.filter(e => e.phase === 'ADD').map(e => e.after.p),
  [13, 39, 39, 143, 143, 143, 143, 143]);
equal(example.history.filter(e => e.phase === 'ADD').map(e => e.inputBit), [1, 1, 0, 1, 0, 0, 0, 0]);
equal(example.history.filter(e => e.phase === 'ADD').filter(e => e.addPerformed).length, 3);
equal(example.history.map(e => e.phase), ['LOAD', ...Array.from({ length: 8 }, () => ['ADD', 'SHIFT']).flat()]);
equal(example.history.map(e => e.cycle), Array.from({ length: 17 }, (_, i) => i + 1));
equal(example.history[0].inputBit, null);
equal(example.history[0].before, { p: 0, m: 0, q: 0 });
equal(example.history[0].after, { p: 0, m: 13, q: 11 });
equal(example.last.nextPhase, 'DONE');
equal(example.last.bitIndex, 7);
equal(example.last.after, { p: 143, m: 3328, q: 0 });
equal(M.check(example).ok, true);
equal(M.check(run(11, 13)).ok, false, 'challenge specifies the operand roles');
equal(M.check(M.start(13, 11)).ok, false, 'loading the right operands is not completion');
equal(run(0, 0).cycles, 17, 'zero does not use an early-out shortcut');
equal(run(255, 255).p, 65025, 'full-width result is not truncated to a byte');

// A previous snapshot must survive stepping and edits of the returned trace.
const captured = M.start(13, 11);
const capturedJson = JSON.stringify(captured);
const added = M.step(captured);
equal(JSON.stringify(captured), capturedJson, 'step does not mutate its argument');
assert.notEqual(added.history, captured.history); assertions++;
assert.notEqual(added.history[0], captured.history[0]); assertions++;
assert.notEqual(added.history[0].after, captured.history[0].after); assertions++;
added.history[0].after.m = 999;
equal(captured.history[0].after.m, 13, 'nested history snapshots have no mutable aliases');
equal(added.last, added.history.at(-1));
const doneJson = JSON.stringify(example);
const held = M.step(example);
equal(held, example, 'DONE holds data, history, and edge count');
held.last.after.p = 0;
equal(JSON.stringify(example), doneJson, 'DONE returns an independent snapshot too');

for (const value of [NaN, Infinity, -Infinity, -1, 256, 1.5, '1', false, true, null, undefined]) {
  throws(() => M.start(value, 1));
  throws(() => M.start(1, value));
}
for (const state of [null, undefined, {}, { ...captured, phase: 'LOAD' },
  { ...captured, p: 65536 }, { ...captured, q: -1 }, { ...captured, cycles: 2 },
  { ...captured, bitIndex: 8 }, { ...captured, additions: 9 },
  { ...captured, history: null }, { ...captured, history: [null] },
  { ...captured, history: Array(18).fill(captured.last) }]) {
  throws(() => M.step(state));
  throws(() => M.check(state));
}

// The same source loads as a standalone browser script without CommonJS.
const browser = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
  '../../static/ece260-lab/sequential-arithmetic-model.js'), 'utf8'), browser);
equal(Object.keys(browser.SequentialArithmeticModel), ['createState', 'start', 'step', 'check']);
equal(browser.SequentialArithmeticModel.start(7, 9).m, 7);

console.log(`PASS: ${assertions} sequential arithmetic checks, including all 65,536 unsigned products, intermediate registers, fixed latency, snapshots, and challenge validation.`);
