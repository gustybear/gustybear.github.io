/* ECE 260: an unsigned 8 x 8 shift-and-add multiplier.
 * One load edge captures operands, then eight ADD/SHIFT pairs reuse one adder.
 * P and M are 16-bit registers; Q is an 8-bit register. P is valid in DONE.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SequentialArithmeticModel = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function integer(value, maximum, name) {
    if (!Number.isInteger(value) || value < 0 || value > maximum)
      throw new RangeError(`${name} must be an integer from 0 through ${maximum}.`);
    return value;
  }
  function validate(state) {
    if (!state || typeof state !== 'object') throw new TypeError('A multiplier snapshot is required.');
    if (!['IDLE', 'ADD', 'SHIFT', 'DONE'].includes(state.phase))
      throw new RangeError('Use a multiplier phase of IDLE, ADD, SHIFT, or DONE.');
    integer(state.a, 255, 'Operand A');
    integer(state.b, 255, 'Operand B');
    integer(state.p, 65535, 'Product register P');
    integer(state.m, 65535, 'Shifted multiplicand M');
    integer(state.q, 255, 'Multiplier register Q');
    integer(state.bitIndex, 8, 'Processed bit count');
    integer(state.cycles, 17, 'Clock-edge count');
    integer(state.additions, 8, 'Addition count');
    const expectedCycles = state.phase === 'IDLE' ? 0 : state.phase === 'DONE' ? 17
      : 1 + 2 * state.bitIndex + (state.phase === 'SHIFT' ? 1 : 0);
    if (state.cycles !== expectedCycles ||
        (state.phase === 'IDLE' && state.bitIndex !== 0) ||
        (state.phase === 'DONE' && state.bitIndex !== 8) ||
        (['ADD', 'SHIFT'].includes(state.phase) && state.bitIndex > 7))
      throw new RangeError('The phase, processed bit count, and clock-edge count must agree.');
    if (!Array.isArray(state.history) || state.history.length > 17 ||
        state.history.some(edge => !edge || typeof edge !== 'object' || !edge.before || !edge.after))
      throw new TypeError('The multiplier history must contain register snapshots for at most 17 edges.');
  }
  const registers = state => ({ p: state.p, m: state.m, q: state.q });
  const copyEdge = edge => ({ ...edge, before: { ...edge.before }, after: { ...edge.after } });
  function copyState(state) {
    const history = state.history.map(copyEdge);
    return { ...state, history, last: history.length ? history[history.length - 1] : null };
  }

  function createState() {
    return { phase: 'IDLE', a: 0, b: 0, p: 0, m: 0, q: 0, bitIndex: 0,
      cycles: 0, additions: 0, history: [], last: null };
  }

  /** Capture input switches on one load/start rising edge. */
  function start(a, b) {
    integer(a, 255, 'Operand A');
    integer(b, 255, 'Operand B');
    const entry = {
      cycle: 1, phase: 'LOAD', nextPhase: 'ADD', bitIndex: 0, inputBit: null,
      before: { p: 0, m: 0, q: 0 }, after: { p: 0, m: a, q: b }, addPerformed: false,
      description: `Load A=${a} and B=${b}: clear P, set M=A and Q=B. The next edge tests Q[0].`
    };
    return { phase: 'ADD', a, b, p: 0, m: a, q: b, bitIndex: 0,
      cycles: 1, additions: 0, history: [entry], last: entry };
  }

  /** Execute one controller action at a rising edge. IDLE and DONE hold. */
  function step(state) {
    validate(state);
    const result = copyState(state);
    if (state.phase === 'IDLE' || state.phase === 'DONE') return result;
    const inputBit = state.q & 1;
    const entry = { cycle: state.cycles + 1, phase: state.phase, nextPhase: '',
      bitIndex: state.bitIndex, inputBit, before: registers(state), after: null,
      addPerformed: false, description: '' };
    if (state.phase === 'ADD') {
      result.p = state.p + (inputBit ? state.m : 0);
      integer(result.p, 65535, 'Product register P after addition');
      result.additions += inputBit;
      result.phase = 'SHIFT';
      entry.addPerformed = inputBit === 1;
      entry.description = inputBit
        ? `Bit ${state.bitIndex}: Q[0]=1, so P becomes ${state.p} + ${state.m} = ${result.p}. M and Q hold until SHIFT.`
        : `Bit ${state.bitIndex}: Q[0]=0, so P holds at ${state.p}. M and Q hold until SHIFT.`;
    } else {
      result.m = (state.m << 1) & 65535;
      result.q = state.q >>> 1;
      result.bitIndex = state.bitIndex + 1;
      result.phase = result.bitIndex === 8 ? 'DONE' : 'ADD';
      entry.description = `Shift after bit ${state.bitIndex}: M becomes ${result.m}, Q becomes ${result.q}. ` +
        (result.phase === 'DONE'
          ? `All 8 bits are processed. Product P=${result.p} is valid.`
          : `${result.bitIndex} of 8 bits are processed. The next edge tests Q[0].`);
    }
    result.cycles = entry.cycle;
    entry.nextPhase = result.phase;
    entry.after = registers(result);
    result.history.push(entry);
    result.last = entry;
    return result;
  }

  function check(state) {
    validate(state);
    const ok = state.phase === 'DONE' && state.a === 13 && state.b === 11 && state.p === 143;
    return {
      ok,
      text: ok
        ? '13 × 11 = 143. One load edge and sixteen ADD/SHIFT edges reused the adder to produce the full 16-bit result.'
        : 'Load A=13 and B=11, then clock the multiplier until DONE. Watch the conditional additions and shifts produce P=143.'
    };
  }

  return Object.freeze({ createState, start, step, check });
}));
