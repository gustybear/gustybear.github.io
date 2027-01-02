/* ECE 260: a rising-edge, overlapping Moore detector for the sequence 101.
 * Inputs determine the next state; only a clock edge changes the current state.
 * The output is 1 exactly when the current state is S3.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FSMModel = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STATES = Object.freeze([
    Object.freeze({ id: 'S0', label: 'No match', meaning: 'No useful prefix of 101 is stored.', output: 0 }),
    Object.freeze({ id: 'S1', label: 'Saw 1', meaning: 'The most recent useful suffix is 1.', output: 0 }),
    Object.freeze({ id: 'S2', label: 'Saw 10', meaning: 'The most recent useful suffix is 10.', output: 0 }),
    Object.freeze({ id: 'S3', label: 'Saw 101', meaning: '101 has just been detected. Its final 1 can begin the next match.', output: 1 })
  ]);
  const destinations = Object.freeze({
    S0: Object.freeze(['S0', 'S1']),
    S1: Object.freeze(['S2', 'S1']),
    S2: Object.freeze(['S0', 'S3']),
    S3: Object.freeze(['S2', 'S1'])
  });
  const TRANSITIONS = Object.freeze(STATES.flatMap(state => [0, 1].map(input =>
    Object.freeze({ from: state.id, input, to: destinations[state.id][input] })
  )));

  function validStateId(id) {
    if (typeof id !== 'string' || !Object.hasOwn(destinations, id))
      throw new RangeError('Use an FSM state from S0 through S3.');
    return id;
  }
  function validInput(input) {
    if (input !== 0 && input !== 1)
      throw new TypeError('The input must be the number 0 or 1.');
    return input;
  }
  function validReset(reset) {
    if (reset !== false && reset !== true && reset !== 0 && reset !== 1)
      throw new TypeError('Reset must be on or off.');
    return reset === true || reset === 1;
  }
  function validSnapshot(state) {
    if (!state || typeof state !== 'object') throw new TypeError('An FSM snapshot is required.');
    validStateId(state.state);
    if (!Number.isSafeInteger(state.ticks) || state.ticks < 0 || state.ticks >= Number.MAX_SAFE_INTEGER)
      throw new RangeError('The clock-edge count must be a nonnegative safe integer with room for another edge.');
    if (!Number.isSafeInteger(state.detections) || state.detections < 0 || state.detections > state.ticks)
      throw new RangeError('The detection count must be between zero and the clock-edge count.');
    if (!Array.isArray(state.history)) throw new TypeError('The FSM history must be an array.');
  }

  function nextState(stateId, input) {
    return destinations[validStateId(stateId)][validInput(input)];
  }
  function output(stateId) {
    return validStateId(stateId) === 'S3' ? 1 : 0;
  }
  function createState() {
    return { state: 'S0', ticks: 0, detections: 0, history: [], last: null };
  }

  /** One rising edge, with synchronous reset taking priority over the input. */
  function step(state, inputs) {
    validSnapshot(state);
    if (!inputs || typeof inputs !== 'object') throw new TypeError('Clock inputs are required.');
    const input = validInput(inputs.input);
    const reset = validReset(inputs.reset === undefined ? false : inputs.reset);
    const to = reset ? 'S0' : nextState(state.state, input);
    const tick = state.ticks + 1;
    const entry = { tick, input, reset, from: state.state, to, output: output(to) };
    const history = state.history.slice(-31).map(previous => ({ ...previous }));
    history.push(entry);
    return {
      state: to,
      ticks: tick,
      detections: reset ? 0 : state.detections + entry.output,
      history,
      last: entry
    };
  }

  /** Require five consecutive sampled bits after S0, including both overlaps. */
  function check(state) {
    validSnapshot(state);
    const edges = state.history.slice(-5);
    const inputs = [1, 0, 1, 0, 1];
    const outputs = [0, 0, 1, 0, 1];
    const ok = edges.length === 5 && edges[0].from === 'S0' && edges.every((edge, i) =>
      !edge.reset && edge.input === inputs[i] && edge.output === outputs[i]
    );
    return {
      ok,
      text: ok
        ? 'Two overlapping matches: 10101 produces output 1 on edges 3 and 5. The final 1 of the first match also starts the second.'
        : 'Start in S0, then clock in 1, 0, 1, 0, 1 without a reset between those five edges. Watch the output become 1 after the third and fifth edges.'
    };
  }

  return Object.freeze({ STATES, TRANSITIONS, nextState, output, createState, step, check });
}));
