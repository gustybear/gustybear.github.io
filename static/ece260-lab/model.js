/* ECE 260 Digital Playground: ideal, binary-valued functional models. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DigitalModel = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function word(value, width) {
    if (!Number.isInteger(width) || width < 1 || width > 32) {
      throw new RangeError('Word width must be an integer from 1 to 32.');
    }
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('Word values must be safe integers.');
    }
    var modulus = Math.pow(2, width);
    return ((value % modulus) + modulus) % modulus;
  }

  /** Return bits from most-significant to least-significant position. */
  function bits(value, width) {
    width = width === undefined ? 4 : width;
    value = word(value, width);
    return Array.from({ length: width }, function (_, i) {
      return Math.floor(value / Math.pow(2, width - i - 1)) % 2;
    });
  }

  /** Interpret the low `width` bits as a two's-complement integer. */
  function signed(value, width) {
    width = width === undefined ? 4 : width;
    value = word(value, width);
    var modulus = Math.pow(2, width);
    return value >= modulus / 2 ? value - modulus : value;
  }

  function gate(type, a, b) {
    a = a ? 1 : 0;
    b = b ? 1 : 0;
    switch (String(type).toUpperCase()) {
      case 'AND': return a & b;
      case 'OR': return a | b;
      case 'XOR': return a ^ b;
      case 'NAND': return 1 ^ (a & b);
      case 'NOR': return 1 ^ (a | b);
      case 'XNOR': return 1 ^ a ^ b;
      default: throw new RangeError('Unknown gate type: ' + type);
    }
  }

  function logic(a, b, type, invertA, invertB, invertOut) {
    a = (a ? 1 : 0) ^ (invertA ? 1 : 0);
    b = (b ? 1 : 0) ^ (invertB ? 1 : 0);
    return gate(type, a, b) ^ (invertOut ? 1 : 0);
  }

  /**
   * Four-bit arithmetic with a visible ripple-carry implementation.
   * All flags and stage signals are numeric 0/1.
   * Subtraction is A + (~B) + 1: carry=1 means NO unsigned borrow.
   * fullUnsigned is the unwrapped unsigned-operand calculation, which
   * can be negative for subtraction. fullSigned uses signed operands.
   */
  function arithmetic(a, b, operation) {
    operation = operation === undefined ? 'add' : operation;
    if (operation !== 'add' && operation !== 'sub') {
      throw new RangeError('Arithmetic operation must be add or sub.');
    }
    a = word(a, 4);
    b = word(b, 4);
    var subtract = operation === 'sub';
    var carry = subtract ? 1 : 0;
    var result = 0;
    var stages = [];
    for (var index = 0; index < 4; index += 1) {
      var aBit = (a >> index) & 1;
      var bBit = (b >> index) & 1;
      var effective = bBit ^ (subtract ? 1 : 0);
      var total = aBit + effective + carry;
      var sum = total % 2;
      var nextCarry = total >= 2 ? 1 : 0;
      stages.push({
        index: index,
        a: aBit,
        b: bBit,
        bEffective: effective,
        carryIn: carry,
        sum: sum,
        carryOut: nextCarry
      });
      result += sum * Math.pow(2, index);
      carry = nextCarry;
    }
    var fullUnsigned = subtract ? a - b : a + b;
    var fullSigned = subtract ? signed(a) - signed(b) : signed(a) + signed(b);
    return {
      result: result,
      carry: carry,
      borrow: subtract && a < b ? 1 : 0,
      overflow: fullSigned < -8 || fullSigned > 7 ? 1 : 0,
      zero: result === 0 ? 1 : 0,
      negative: result >= 8 ? 1 : 0,
      fullUnsigned: fullUnsigned,
      fullSigned: fullSigned,
      stages: stages
    };
  }

  /** One rising clock edge. Reset is synchronous and takes priority. */
  function nextClock(state, inputs) {
    if (inputs.reset) return { q: 0, count: 0 };
    if (inputs.enable) {
      return { q: word(inputs.d, 4), count: word(state.count + 1, 4) };
    }
    return { q: word(state.q, 4), count: word(state.count, 4) };
  }

  return Object.freeze({
    bits: bits,
    signed: signed,
    gate: gate,
    logic: logic,
    arithmetic: arithmetic,
    nextClock: nextClock
  });
}));
