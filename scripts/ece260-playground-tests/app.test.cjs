'use strict';

// Exercise the app's event handlers and rendered results without a browser.
// Browser QA remains responsible for layout, native controls, and real focus.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const model = require('../../static/ece260-lab/model.js');
const source = fs.readFileSync(path.join(__dirname, '../../static/ece260-lab/app.js'), 'utf8');
let assertions = 0;

function has(actual, expected, context) {
  assert.ok(actual.includes(expected), `${context}: missing ${expected}`);
  assertions += 1;
}

function harness(hash = '') {
  const elements = new Map();
  for (const id of ['modules', 'app', 'announcement', 'progress-label', 'progress-bar']) {
    elements.set(id, { innerHTML: '', textContent: '', style: {} });
  }
  const listeners = {};
  const storage = new Map();
  const intervals = new Map();
  let nextTimer = 1;
  const processorCalls = {mount:0,stop:0,reset:0};
  const processorStub = {mount(){processorCalls.mount++;},stop(){processorCalls.stop++;},reset(){processorCalls.reset++;},check(){return {ok:true,text:'Final output is 55.'};}};
  const document = {
    activeElement: null,
    hidden: false,
    getElementById: id => elements.get(id) || null,
    addEventListener: (type, handler) => { listeners[type] = handler; }
  };
  const context = {
    window: { DigitalModel: model, ProcessorLab: processorStub, addEventListener() {} },
    document,
    location: { hash },
    history: { replaceState() {} },
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    setInterval: fn => { const id = nextTimer++; intervals.set(id, fn); return id; },
    clearInterval: id => intervals.delete(id)
  };
  vm.runInNewContext(source, context);
  return {
    html: () => elements.get('app').innerHTML,
    announcement: () => elements.get('announcement').textContent,
    progress: () => elements.get('progress-label').textContent,
    storage,
    click(action, data = {}) {
      const button = { dataset: { action, ...data }, disabled: false };
      listeners.click({ target: { closest: () => button } });
    },
    change(control, value) {
      const checkbox = typeof value === 'boolean';
      listeners.change({ target: { dataset: { control }, type: checkbox ? 'checkbox' : 'select-one',
        checked: checkbox && value, value } });
    },
    tick() { for (const fn of [...intervals.values()]) fn(); },
    hide() { document.hidden = true; listeners.visibilitychange(); },
    processorCalls,
    timers: () => intervals.size
  };
}

// Bits: a switch changes the live value; signed interpretation preserves bits.
const bits = harness();
has(bits.html(), 'Bits & numbers', 'default route');
has(bits.html(), '<code>0101</code>', 'initial input');
bits.click('bit', { key: 'bits', bit: '3' });
has(bits.html(), '<code>1101</code>', 'bit 3 switch');
bits.click('signed', { value: '1' });
has(bits.html(), '<strong>-3</strong>', 'signed readout');
has(bits.html(), '<code>1101</code>', 'interpretation preserves wiring');
bits.click('mode', { value: 'challenge' });
bits.click('check');
has(bits.html(), 'Yes. 1101 represents', 'signed challenge passes');
has(bits.progress(), '1 of 5', 'progress updates');
assert.equal(bits.storage.get('ece260-completed-v1'), '["bits"]');
assertions += 1;

// Logic: an incorrect design reports a concrete failing row, then XOR passes.
const logic = harness('#logic');
logic.click('mode', { value: 'challenge' });
logic.click('check');
has(logic.html(), 'Try inputs A=0, B=1.', 'failing input counterexample');
logic.change('gate', 'XOR');
logic.click('check');
has(logic.html(), 'All four rows pass.', 'XOR challenge passes');
logic.click('logicbit', { key: 'b' });
has(logic.html(), 'Y=0', 'XOR at 11');
logic.change('invY', true);
has(logic.html(), 'Y=1', 'output inversion updates circuit');

// Arithmetic: presets drive both results and flags, and subtraction excerpts.
const arithmetic = harness('#arithmetic');
arithmetic.click('mode', { value: 'challenge' });
arithmetic.click('check');
has(arithmetic.html(), 'You found it.', '7+1 distinguishes overflow from carry');
arithmetic.click('preset', { a: '15', b: '1', op: 'add' });
has(arithmetic.html(), 'RESULT · LOW FOUR BITS</span><code>0000</code>', '15+1 wraps');
arithmetic.click('check');
has(arithmetic.html(), 'Use addition. Try two positive', 'carry case fails overflow challenge');
arithmetic.click('preset', { a: '0', b: '1', op: 'sub' });
has(arithmetic.html(), 'RESULT · LOW FOUR BITS</span><code>1111</code>', '0-1 wraps');
has(arithmetic.html(), 'Unsigned: 0 − 1 = -1', 'unwrapped subtraction');
has(arithmetic.html(), 'Carry (no borrow)', 'subtraction carry convention');
has(arithmetic.html(), "{1'b0, (~b)} + 5'd1", 'subtract Verilog');

// Clock: between-edge input changes cannot change Q; reset is synchronous.
const clock = harness('#clock');
has(clock.html(), 'STORED OUTPUT Q</span><code>0000</code>', 'initial storage');
clock.click('step');
has(clock.html(), 'STORED OUTPUT Q</span><code>1010</code>', 'capture at edge');
has(clock.html(), '<span class="clock-value">0001</span> (1)', 'counter increments');
for (const position of [0, 1, 2, 3]) clock.click('bit', { key: 'd', bit: String(position) });
has(clock.html(), 'DATA INPUT D</span><code>0101</code>', 'changed input');
has(clock.html(), 'STORED OUTPUT Q</span><code>1010</code>', 'Q holds between edges');
clock.change('enable', false);
clock.click('step');
has(clock.html(), 'STORED OUTPUT Q</span><code>1010</code>', 'disabled capture holds');
has(clock.html(), '<span class="clock-value">0001</span> (1)', 'disabled counter holds');
clock.click('mode', { value: 'challenge' });
clock.click('check');
has(clock.html(), 'Captured, then held.', 'clock challenge');
clock.change('reset', true);
has(clock.html(), 'STORED OUTPUT Q</span><code>1010</code>', 'reset waits for edge');
clock.click('step');
has(clock.html(), 'STORED OUTPUT Q</span><code>0000</code>', 'reset clears on edge');
has(clock.html(), '<span class="clock-value">0000</span> (0)', 'reset overrides disabled hold');
clock.change('enable', true);
clock.click('step');
has(clock.html(), 'STORED OUTPUT Q</span><code>0000</code>', 'reset overrides enable');
assert.ok(!clock.html().includes('NaN'), 'waveform has finite coordinates');
assertions += 1;

// Slow running stops when changing experiment or hiding the document.
clock.change('reset', false);
clock.click('run');
assert.equal(clock.timers(), 1);
clock.tick();
has(clock.html(), 'STORED OUTPUT Q</span><code>0101</code>', 'slow clock captures data');
clock.hide();
assert.equal(clock.timers(), 0);
clock.click('run');
clock.click('topic', { value: 'bits' });
assert.equal(clock.timers(), 0);
assertions += 3;

// Predict mode reveals its explanation after an answer and advances questions.
const predict = harness('#arithmetic');
predict.click('mode', { value: 'predict' });
has(predict.html(), 'Question 1 of 3', 'first prediction');
predict.click('answer', { index: '1' });
has(predict.html(), 'Let’s trace it.', 'incorrect answer receives explanation');
has(predict.html(), 'carry is 0 and signed overflow is 1', 'correct explanation');
predict.click('next-question');
has(predict.html(), 'Question 2 of 3', 'next prediction');
predict.click('answer', { index: '1' });
has(predict.html(), 'Exactly.', 'correct prediction');

const processor = harness('#processor');
has(processor.html(), 'Run a tiny processor', 'fifth tab route');
assert.equal(processor.processorCalls.mount,1);
processor.click('mode',{value:'predict'});
has(processor.html(),'After these three instructions','processor prediction');
assert.equal(processor.processorCalls.mount,1,'prediction mode does not mount processor');
processor.click('mode',{value:'challenge'});
processor.click('check');
has(processor.html(),'Final output is 55.','processor challenge dispatch');
has(processor.progress(),'1 of 5','five experiment progress');
processor.click('restart');
assert.equal(processor.processorCalls.reset,1);
const stops=processor.processorCalls.stop;
processor.hide();
assert.equal(processor.processorCalls.stop,stops+1,'hidden page pauses processor');
assertions += 4;

console.log(`PASS: ${assertions} app integration checks across all five experiments, ` +
  'challenge feedback, predictions, progress, and clock lifecycle.');
