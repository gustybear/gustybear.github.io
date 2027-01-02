'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const model = require('../../static/ece260-lab/model.js');

let checks = 0;
function equal(actual, expected, context) {
  assert.deepEqual(actual, expected, context);
  checks += 1;
}
const wrap = value => ((value % 16) + 16) % 16;
const asSigned = value => value < 8 ? value : value - 16;

// Independent encoding references, including arbitrary supported widths.
for (let width = 1; width <= 12; width += 1) {
  const modulus = 2 ** width;
  for (let value = 0; value < modulus; value += 1) {
    const expectedBits = value.toString(2).padStart(width, '0').split('').map(Number);
    equal(model.bits(value, width), expectedBits, `bits ${width}/${value}`);
    equal(model.signed(value, width), value < modulus / 2 ? value : value - modulus,
      `signed ${width}/${value}`);
  }
}
equal(model.bits(0x80000001, 32), [1, ...Array(30).fill(0), 1], '32-bit boundary');
equal(model.signed(0x80000000, 32), -2147483648, '32-bit signed minimum');
equal(model.signed(0xffffffff, 32), -1, '32-bit negative one');
equal(model.bits(-1), [1, 1, 1, 1], 'negative input encoding');
equal(model.bits(16), [0, 0, 0, 0], 'word wrapping');
assert.throws(() => model.bits(1, 0), RangeError);
assert.throws(() => model.bits(1, 33), RangeError);
assert.throws(() => model.bits(NaN), TypeError);
checks += 3;

const gateReferences = {
  AND: (a, b) => Number(a === 1 && b === 1),
  OR: (a, b) => Number(a === 1 || b === 1),
  XOR: (a, b) => Number(a !== b),
  NAND: (a, b) => Number(!(a === 1 && b === 1)),
  NOR: (a, b) => Number(!(a === 1 || b === 1)),
  XNOR: (a, b) => Number(a === b)
};
for (const [type, reference] of Object.entries(gateReferences)) {
  for (const a of [0, 1]) for (const b of [0, 1]) {
    equal(model.gate(type, a, b), reference(a, b), `${type} ${a}${b}`);
    for (const invertA of [false, true]) for (const invertB of [false, true]) {
      for (const invertOut of [false, true]) {
        let expected = reference(invertA ? 1 - a : a, invertB ? 1 - b : b);
        if (invertOut) expected = 1 - expected;
        equal(model.logic(a, b, type, invertA, invertB, invertOut), expected,
          `${type} ${a}${b} inversion ${invertA}/${invertB}/${invertOut}`);
      }
    }
  }
}
assert.throws(() => model.gate('UNKNOWN', 0, 1), RangeError);
assert.throws(() => model.arithmetic(0, 1, 'multiply'), RangeError);
checks += 2;

// Exhaustive four-bit add/sub inputs, using integer mathematics as the oracle.
for (const operation of ['add', 'sub']) {
  for (let a = 0; a < 16; a += 1) for (let b = 0; b < 16; b += 1) {
    const context = `${a} ${operation} ${b}`;
    const result = model.arithmetic(a, b, operation);
    const full = operation === 'add' ? a + b : a - b;
    const signedFull = operation === 'add' ? asSigned(a) + asSigned(b) : asSigned(a) - asSigned(b);
    equal(result.result, wrap(full), `${context}: low word`);
    equal(result.fullUnsigned, full, `${context}: unwrapped unsigned calculation`);
    equal(result.fullSigned, signedFull, `${context}: signed calculation`);
    equal(result.carry, Number(operation === 'add' ? full > 15 : a >= b), `${context}: carry`);
    equal(result.borrow, Number(operation === 'sub' && a < b), `${context}: borrow`);
    equal(result.overflow, Number(signedFull < -8 || signedFull > 7), `${context}: overflow`);
    equal(result.zero, Number(wrap(full) === 0), `${context}: zero`);
    equal(result.negative, Number(wrap(full) >= 8), `${context}: sign bit`);
    equal(result.stages.length, 4, `${context}: stage count`);
    for (let i = 0; i < 4; i += 1) {
      const stage = result.stages[i];
      const lowMask = 2 ** (i + 1) - 1;
      const prefixResult = operation === 'add'
        ? (a & lowMask) + (b & lowMask)
        : (a & lowMask) - (b & lowMask);
      const expectedCarryOut = operation === 'add'
        ? Number(prefixResult > lowMask) : Number(prefixResult >= 0);
      equal(stage.index, i, `${context}: stage index`);
      equal(stage.a, Math.floor(a / 2 ** i) % 2, `${context}: A bit ${i}`);
      equal(stage.b, Math.floor(b / 2 ** i) % 2, `${context}: B bit ${i}`);
      equal(stage.bEffective, operation === 'add' ? stage.b : 1 - stage.b,
        `${context}: effective B bit ${i}`);
      equal(stage.carryIn, i === 0 ? Number(operation === 'sub') : result.stages[i - 1].carryOut,
        `${context}: carry chain ${i}`);
      equal(stage.sum, Math.floor(wrap(full) / 2 ** i) % 2, `${context}: sum bit ${i}`);
      equal(stage.carryOut, expectedCarryOut, `${context}: prefix carry ${i}`);
    }
  }
}

// Exhaust every stored value, input word, enable, and reset combination.
// A call represents exactly one rising edge; toggling inputs alone is not a call.
for (let q = 0; q < 16; q += 1) for (let count = 0; count < 16; count += 1) {
  for (let d = 0; d < 16; d += 1) for (const enable of [false, true]) {
    for (const reset of [false, true]) {
      const state = Object.freeze({ q, count });
      const inputs = Object.freeze({ d, enable, reset });
      const expected = reset ? { q: 0, count: 0 }
        : enable ? { q: d, count: (count + 1) % 16 } : { q, count };
      equal(model.nextClock(state, inputs), expected,
        `clock q=${q} count=${count} d=${d} enable=${enable} reset=${reset}`);
    }
  }
}

// Ensure the same file exposes its API in a plain browser script context.
const browser = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../static/ece260-lab/model.js'), 'utf8'), browser);
equal(typeof browser.DigitalModel.arithmetic, 'function', 'browser global export');
equal(browser.DigitalModel.arithmetic(15, 1).result, 0, 'browser arithmetic');

console.log(`PASS: ${checks.toLocaleString()} checks; all 512 arithmetic cases, all gates/inversions, ` +
  '16,384 clock transitions, bit encodings, and browser/Node exports.');
