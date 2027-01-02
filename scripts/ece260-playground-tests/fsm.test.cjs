'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../../static/ece260-lab/fsm-model.js');
let assertions = 0;
const equal = (actual, expected, message) => { assert.deepEqual(actual, expected, message); assertions++; };
const throws = fn => { assert.throws(fn); assertions++; };
const run = (bits, state = M.createState()) => [...bits].reduce((s, b) => M.step(s, { input: Number(b) }), state);

equal(M.STATES.map(s => s.id), ['S0', 'S1', 'S2', 'S3'], 'stable state identifiers');
equal(M.STATES.map(s => s.output), [0, 0, 0, 1], 'Moore output table');
equal(M.createState(), { state: 'S0', ticks: 0, detections: 0, history: [], last: null });
const expectedTransitions = {
  S0: ['S0', 'S1'], S1: ['S2', 'S1'], S2: ['S0', 'S3'], S3: ['S2', 'S1']
};
for (const [from, pair] of Object.entries(expectedTransitions)) {
  for (const input of [0, 1]) {
    const to = pair[input];
    equal(M.nextState(from, input), to, `${from} with ${input}`);
    equal(M.TRANSITIONS.find(t => t.from === from && t.input === input), { from, input, to });
    const s = { ...M.createState(), state: from };
    const next = M.step(s, { input });
    equal(next.state, to);
    equal(next.last, { tick: 1, input, reset: false, from, to, output: to === 'S3' ? 1 : 0 });
    equal(M.step(s, { input, reset: true }).state, 'S0', 'reset overrides every state/input transition');
  }
}

// Independent reference: scan sampled bits for the suffix 101, without using the transition table.
// All bit strings of lengths zero through twelve exercise every continuation and overlapping match.
for (let length = 0; length <= 12; length++) {
  for (let word = 0; word < 2 ** length; word++) {
    const bits = length ? word.toString(2).padStart(length, '0') : '';
    let state = M.createState(), prefix = '', detections = 0;
    for (const bit of bits) {
      prefix += bit;
      const expectedOutput = prefix.endsWith('101') ? 1 : 0;
      detections += expectedOutput;
      state = M.step(state, { input: Number(bit) });
      const expectedState = prefix.endsWith('101') ? 'S3'
        : prefix.endsWith('10') ? 'S2' : prefix.endsWith('1') ? 'S1' : 'S0';
      equal(state.state, expectedState, `suffix state for ${prefix}`);
      equal(M.output(state.state), expectedOutput, `output for ${prefix}`);
      equal(state.detections, detections, `match count for ${prefix}`);
    }
    equal(state.ticks, length);
  }
}

// Reset does not splice a prefix from before reset into a later match.
let state = run('10');
const beforeReset = JSON.stringify(state);
state = M.step(state, { input: 1, reset: true });
equal(state.state, 'S0');
equal(state.detections, 0);
equal(state.last.output, 0);
equal(state.last.reset, true);
state = M.step(state, { input: 1 });
equal(state.state, 'S1');
equal(state.detections, 0);
equal(JSON.parse(beforeReset).state, 'S2');
state = M.step(run('101'), { input: 0, reset: true });
equal(state.detections, 0, 'reset clears the accumulated detection count');

// Synchronous behavior: calculating an input preview cannot mutate stored state or Moore output.
const held = run('101');
const heldJson = JSON.stringify(held);
equal(M.nextState(held.state, 0), 'S2');
equal(M.nextState(held.state, 1), 'S1');
equal(M.output(held.state), 1, 'Moore output remains high until a clock edge');
equal(JSON.stringify(held), heldJson, 'next-state calculation is pure');
const next = M.step(held, { input: 0 });
equal(JSON.stringify(held), heldJson, 'step does not mutate its input snapshot');
assert.notEqual(next.history, held.history); assertions++;
assert.notEqual(next.history[0], held.history[0]); assertions++;
equal(next.last, next.history.at(-1));
next.history[0].input = 0;
equal(held.history[0].input, 1, 'new history has no mutable aliases to the old history');

// Overlap and challenge evidence: two distinct detected prefixes in five consecutive samples.
state = run('10101');
equal(state.history.map(h => h.output), [0, 0, 1, 0, 1]);
equal(state.detections, 2);
equal(M.check(state).ok, true);
equal(M.check(M.createState()).ok, false);
equal(M.check(run('101')).ok, false);
equal(M.check(run('101001')).ok, false);
equal(M.check(run('010101')).ok, true, 'earlier samples are allowed if the last five begin in S0');
equal(M.check(run('110101')).ok, false, 'the five-edge challenge starts in S0');
equal(M.check(run('10101', M.step(run('101'), { input: 0, reset: true }))).ok, true);
state = M.step(run('1010'), { input: 1, reset: true });
equal(M.check(state).ok, false, 'reset within the five samples invalidates the overlap evidence');

// History is bounded but totals remain accurate.
state = run('101'.repeat(30));
equal(state.history.length, 32);
equal(state.ticks, 90);
equal(state.history[0].tick, 59);
equal(state.last.tick, 90);
equal(state.detections, 30);
equal(M.check(run('0010101', state)).ok, true, 'challenge works after history truncation');

for (const id of ['S4', '__proto__', 'constructor', '', null, 1]) {
  throws(() => M.nextState(id, 0));
  throws(() => M.output(id));
  throws(() => M.step({ ...M.createState(), state: id }, { input: 0 }));
}
for (const input of [NaN, Infinity, -1, 2, 0.5, '0', '1', false, true, null, undefined]) {
  throws(() => M.nextState('S0', input));
  throws(() => M.step(M.createState(), { input }));
}
for (const reset of ['0', '1', 2, null, NaN]) throws(() => M.step(M.createState(), { input: 0, reset }));
for (const reset of [true, 1]) equal(M.step(run('10'), { input: 1, reset }).state, 'S0');
for (const reset of [false, 0, undefined]) equal(M.step(run('10'), { input: 1, reset }).state, 'S3');
throws(() => M.step(null, { input: 0 }));
throws(() => M.step(M.createState()));
throws(() => M.step({ ...M.createState(), ticks: Number.MAX_SAFE_INTEGER }, { input: 0 }));
throws(() => M.step({ ...M.createState(), detections: 1 }, { input: 0 }));

// Browser build exports the same API without CommonJS.
const browser = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../static/ece260-lab/fsm-model.js'), 'utf8'), browser);
equal(browser.FSMModel.nextState('S2', 1), 'S3');
equal(browser.FSMModel.step(browser.FSMModel.createState(), { input: 1 }).state, 'S1');
assert.ok(Object.isFrozen(M.STATES) && Object.isFrozen(M.STATES[0]) && Object.isFrozen(M.TRANSITIONS)); assertions++;
console.log(`PASS: ${assertions} FSM model checks, including exhaustive binary sequences through 12 edges, overlapping matches, synchronous reset, state purity, and challenge evidence.`);
