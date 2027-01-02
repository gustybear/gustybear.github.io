/* An overlapping Moore 101 detector, one rising clock edge at a time. */
(() => {
  'use strict';
  const M = window.FSMModel;
  let host = null;
  let timer = null;
  const s = { machine: M.createState(), input: 1, reset: false, draft: '10101', sequence: '10101', cursor: 0, dirty: false, error: '', note: 'Start in S0. Choose an input, then clock one rising edge.' };
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  const $ = selector => host?.querySelector(selector);
  const say = message => { const live = document.getElementById('announcement'); if (live) live.textContent = message; };
  const changed = () => { if (typeof CustomEvent === 'function' && document.dispatchEvent) document.dispatchEvent(new CustomEvent('fsm-change')); };
  const names = { S0: 'No matched prefix', S1: 'Matched 1', S2: 'Matched 10', S3: 'Matched 101' };
  const next = () => s.reset ? 'S0' : M.nextState(s.machine.state, s.input);
  const canSequence = () => !s.dirty && !s.error && !s.reset && s.cursor < s.sequence.length;
  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
      s.note = 'Sequence paused. The current state and output are held.';
      const button = $('#fsm-run');
      if (button) { button.textContent = 'Run sequence'; button.disabled = !canSequence(); }
      const note = $('.fsm-status');
      if (note) note.textContent = s.note;
      const step = $('#fsm-queue-step');
      if (step) step.disabled = !canSequence();
    }
  }
  function reset() {
    stop();
    Object.assign(s, { machine: M.createState(), input: 1, reset: false, draft: '10101', sequence: '10101', cursor: 0, dirty: false, error: '', note: 'Start in S0. Choose an input, then clock one rising edge.' });
    changed();
  }
  function edge(fromQueue = false) {
    if (fromQueue && !canSequence()) return;
    if (fromQueue) s.input = Number(s.sequence[s.cursor++]);
    s.machine = M.step(s.machine, { input: s.input, reset: s.reset });
    changed();
    const edge = s.machine.last;
    s.note = edge.reset
      ? `Rising edge ${edge.tick}: synchronous reset takes priority. State is S0 and detection count is cleared.`
      : `Rising edge ${edge.tick}: sampled ${edge.input}, ${edge.from} → ${edge.to}. Output Y = ${edge.output}.${edge.output ? ' Detected 101.' : ''}`;
    if (fromQueue && s.cursor === s.sequence.length) {
      stop();
      s.note = `Sequence complete. ${s.machine.detections} detection${s.machine.detections === 1 ? '' : 's'} since reset. Current state ${s.machine.state}; Y = ${M.output(s.machine.state)}.`;
    }
    if (timer === null || edge.output) say(s.note);
  }
  function run() {
    if (timer !== null) { stop(); render(); return; }
    if (!canSequence()) return;
    s.note = 'Running one queued bit per rising edge, every 600 ms.';
    timer = setInterval(() => {
      if (!host?.isConnected) { stop(); return; }
      edge(true);
      render();
    }, 600);
    render();
  }
  function validSequence() {
    if (!/^[01]{1,32}$/.test(s.draft)) return 'Enter 1–32 binary digits, using only 0 and 1 (no spaces).';
    return '';
  }
  function loadSequence() {
    stop();
    s.error = validSequence();
    if (s.error) { say(s.error); render(); return; }
    s.sequence = s.draft;
    s.cursor = 0;
    s.dirty = false;
    changed();
    s.note = `Loaded ${s.sequence.length} bits. The current state is unchanged. Restart the experiment to begin again in S0.`;
    say(s.note);
    render();
  }
  // Coordinates describe exact topology. Short labels keep the eight edges legible.
  const paths = [
    { from:'S0', input:0, to:'S0', d:'M50 125 C7 57 143 57 100 125', x:75, y:71 },
    { from:'S0', input:1, to:'S1', d:'M110 150 H190', x:150, y:134 },
    { from:'S1', input:0, to:'S2', d:'M260 150 H340', x:300, y:134 },
    { from:'S1', input:1, to:'S1', d:'M200 125 C157 57 293 57 250 125', x:225, y:71 },
    { from:'S2', input:0, to:'S0', d:'M355 179 C325 287 123 287 95 179', x:225, y:260 },
    { from:'S2', input:1, to:'S3', d:'M410 150 H490', x:450, y:134 },
    { from:'S3', input:0, to:'S2', d:'M503 123 C478 75 422 75 397 123', x:450, y:81 },
    { from:'S3', input:1, to:'S1', d:'M536 183 C590 370 170 370 214 183', x:375, y:326 }
  ];
  function diagram() {
    const last = s.machine.last;
    return `<svg class="fsm-diagram" viewBox="0 0 600 365" role="img" aria-label="Moore 101 detector. Current state ${s.machine.state}, output ${M.output(s.machine.state)}. ${s.reset ? 'Reset will select S0 at the next rising edge.' : `Input ${s.input} selects ${next()} for the next rising edge.`}">
      <defs>${[['base','#667d6b'],['last','#f2c777'],['next','#b6ef8c']].map(([id,color])=>`<marker id="fsm-arrow-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${color}"/></marker>`).join('')}</defs>
      <text class="fsm-reset-label" x="18" y="24">Reset → S0 at a rising edge</text>
      ${paths.map(p=>{const preview = !s.reset && p.from===s.machine.state && p.input===s.input; const taken = last && !last.reset && p.from===last.from && p.input===last.input; return `<g class="fsm-edge" aria-label="${p.from}, input ${p.input}, to ${p.to}"><path class="fsm-edge-base" d="${p.d}" marker-end="url(#fsm-arrow-base)"/>${taken?`<path class="fsm-edge-last" d="${p.d}" marker-end="url(#fsm-arrow-last)"/>`:''}${preview?`<path class="fsm-edge-next" d="${p.d}" marker-end="url(#fsm-arrow-next)"/>`:''}<text class="fsm-edge-label ${preview?'is-next':''} ${taken?'was-taken':''}" x="${p.x}" y="${p.y}" text-anchor="middle">${p.input}</text></g>`;}).join('')}
      ${['S0','S1','S2','S3'].map((id,i)=>`<g class="fsm-node ${id===s.machine.state?'is-current':''} ${id===next()?'is-next':''}"><circle cx="${75+i*150}" cy="150" r="35"/>${id===s.machine.state?`<circle class="fsm-current-ring" cx="${75+i*150}" cy="150" r="40"/>`:''}<text x="${75+i*150}" y="145" text-anchor="middle">${id}</text><text class="fsm-node-output" x="${75+i*150}" y="166" text-anchor="middle">Y=${M.output(id)}</text><text class="fsm-node-meaning" x="${75+i*150}" y="215" text-anchor="middle">${['none','1','10','101'][i]}</text></g>`).join('')}
    </svg>`;
  }
  function table() {
    return `<div class="fsm-table-wrap"><table class="fsm-table"><thead><tr><th scope="col">State</th><th scope="col">Input X</th><th scope="col">Next state</th><th scope="col">Y now</th></tr></thead><tbody>${M.TRANSITIONS.map(row=>`<tr class="${!s.reset&&row.from===s.machine.state&&row.input===s.input?'is-selected':''}"><th scope="row">${row.from}</th><td>${row.input}</td><td>${row.to}</td><td>${M.output(row.from)}</td></tr>`).join('')}</tbody></table></div><p class="fsm-small">Highlighted row: current state and input. <b>Y now</b> depends on the current state. After the edge, Y follows the new state. Reset overrides every row.</p>`;
  }
  function trace() {
    if (!s.machine.history.length) return '<p class="fsm-empty">No clock edges yet. Changing X alone does not advance the machine.</p>';
    return `<div class="fsm-table-wrap fsm-trace-scroll"><table class="fsm-table fsm-trace"><caption>Sampled at each rising edge · most recent 32 edges</caption><thead><tr><th scope="col">Edge</th>${s.machine.history.map(e=>`<th scope="col">${e.tick}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">Input X</th>${s.machine.history.map(e=>`<td>${e.input}</td>`).join('')}</tr><tr><th scope="row">Reset</th>${s.machine.history.map(e=>`<td>${e.reset?1:0}</td>`).join('')}</tr><tr><th scope="row">State after</th>${s.machine.history.map(e=>`<td>${e.to}</td>`).join('')}</tr><tr><th scope="row">Y after</th>${s.machine.history.map(e=>`<td class="${e.output?'is-hit':''}">${e.output}</td>`).join('')}</tr></tbody></table></div>`;
  }
  const verilog = `// Moore machine: output depends on stored state.
localparam S0=2'd0, S1=2'd1, S2=2'd2, S3=2'd3;
reg [1:0] state, next_state;
always @* begin
  case (state)
    S0: next_state = x ? S1 : S0;
    S1: next_state = x ? S1 : S2;
    S2: next_state = x ? S3 : S0;
    S3: next_state = x ? S1 : S2; // allow overlap
    default: next_state = S0;
  endcase
end
always @(posedge clk) begin
  if (reset) state <= S0;
  else       state <= next_state;
end
assign y = (state == S3);`;
  function render() {
    if (!host) return;
    const active = document.activeElement;
    const focus = active?.id;
    const start = active?.selectionStart;
    const end = active?.selectionEnd;
    const output = M.output(s.machine.state);
    host.innerHTML = `<div class="fsm-lab">
      <p class="fsm-intro">A register remembers the <b>current state</b>. Combinational logic uses that state and input X to choose the <b>next state</b>. This Moore machine detects <b>101</b> in a stream of bits, including overlapping matches.</p>
      <section class="fsm-controls" aria-label="Finite state machine controls">
        <div class="fsm-input-control"><span>Input X</span><div class="segmented" aria-label="Input bit"><button id="fsm-input-0" data-fsm="input" data-value="0" class="${s.input===0?'selected':''}" aria-pressed="${s.input===0}">0</button><button id="fsm-input-1" data-fsm="input" data-value="1" class="${s.input===1?'selected':''}" aria-pressed="${s.input===1}">1</button></div></div>
        <label class="check-option"><input id="fsm-reset" data-fsm-control="reset" type="checkbox" ${s.reset?'checked':''}>Synchronous reset</label>
        <button id="fsm-clock" class="primary" data-fsm="clock">Clock rising edge</button>
        <p class="fsm-small">Input changes only the next-state preview. State and Y update at a rising edge. Reset also waits for an edge.</p>
      </section>
      <section class="fsm-state-strip" aria-label="Live state and output">
        <div><span>Current state</span><strong>${s.machine.state}</strong><small>${names[s.machine.state]}</small></div>
        <div><span>At the next edge</span><strong>${next()}</strong><small>${s.reset?'Reset has priority':`With X = ${s.input}`}</small></div>
        <div class="fsm-output"><span>Moore output Y</span><strong><i class="fsm-led ${output?'on':''}" aria-hidden="true"></i>${output}</strong><small>${output?'101 detected':'No match in this state'}</small></div>
        <div><span>Detections since reset</span><strong>${s.machine.detections}</strong><small>${s.machine.ticks} rising edge${s.machine.ticks===1?'':'s'} total</small></div>
      </section>
      <div class="fsm-status" role="status" aria-live="polite">${esc(s.note)}</div>
      <div class="fsm-main-grid">
        <section class="fsm-panel"><div class="fsm-panel-heading"><h2>Follow the state diagram</h2><span>MOORE · 4 STATES</span></div><div class="fsm-panel-body"><div class="fsm-diagram-scroll">${diagram()}</div><div class="fsm-legend"><span><i class="fsm-key-current"></i>Current state</span><span><i class="fsm-key-next"></i>Next edge</span><span><i class="fsm-key-last"></i>Last edge taken</span></div><p class="fsm-small">Arrow labels are input X. The text below each state shows the matched prefix. The circles include Y, the output for that state.</p><p class="fsm-small"><b>Overlap:</b> after detecting 101, input 0 returns to S2 (matched 10). The next 1 detects another 101, so <b>10101 gives two detections</b>.</p></div></section>
        <section class="fsm-panel"><div class="fsm-panel-heading"><h2>Read the transition table</h2></div><div class="fsm-panel-body">${table()}</div></section>
      </div>
      <section class="fsm-panel fsm-sequence-panel"><div class="fsm-panel-heading"><h2>Try a bit sequence</h2><span>INPUT → CLOCK → STATE</span></div><div class="fsm-panel-body"><div class="fsm-sequence-controls"><label for="fsm-sequence">Binary sequence</label><input id="fsm-sequence" data-fsm-control="sequence" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="64" value="${esc(s.draft)}" aria-describedby="fsm-sequence-note"><button class="secondary" data-fsm="load">Load sequence</button><button id="fsm-queue-step" class="secondary" data-fsm="queue-step" ${!canSequence()||timer!==null?'disabled':''}>Step next bit</button><button id="fsm-run" class="primary" data-fsm="run" ${!canSequence()&&timer===null?'disabled':''}>${timer!==null?'Pause sequence':'Run sequence'}</button></div>
      <p id="fsm-sequence-note" class="fsm-small ${s.error?'fsm-error':''}">${esc(s.error || (s.dirty?'Edited sequence: load it before playback. The current state is held.':s.reset?'Turn off synchronous reset before sequence playback, or clock manually to reset.':'Use 1–32 bits. Playback sets X, then clocks one rising edge for each bit. Loading does not reset the state.'))}</p>
      <div class="fsm-queue" aria-label="Loaded sequence: ${esc(s.sequence)}; ${s.cursor} of ${s.sequence.length} bits clocked">${[...s.sequence].map((v,i)=>`<span class="${i<s.cursor?'was-clocked':''} ${i===s.cursor?'is-next':''}" ${i===s.cursor?'aria-current="step"':''}><b>${v}</b><small>${i+1}</small></span>`).join('')}</div><p class="fsm-small">${s.cursor} of ${s.sequence.length} bits clocked${s.cursor<s.sequence.length?` · Next queued bit: ${s.sequence[s.cursor]}`:' · Sequence finished'}. Each position is used once; Run does not repeat the sequence.</p>
      ${trace()}</div></section>
      <details class="fsm-help"><summary>Connect the diagram to hardware</summary><p class="fsm-small">Two state bits encode four states. The Registers experiment supplies the storage idea; the Logic experiment supplies the decisions. <b>Moore</b> means Y depends only on the stored state. A <b>Mealy</b> output would also depend directly on the input; that is a different machine.</p><pre><code>${esc(verilog)}</code></pre><p class="fsm-small">This is an ideal synchronous model. Reset is synchronous. It does not model setup/hold violations, propagation delay, or metastability.</p></details>
    </div>`;
    if (focus) {
      const replacement = document.getElementById(focus);
      if (replacement && host.contains(replacement) && !replacement.disabled) {
        replacement.focus({ preventScroll: true });
        if (typeof start === 'number' && typeof replacement.setSelectionRange === 'function') replacement.setSelectionRange(start, end);
      }
    }
  }
  function click(event) {
    const button = event.target.closest('button[data-fsm]');
    if (!button || !host?.contains(button) || button.disabled) return;
    const action = button.dataset.fsm;
    if (action === 'run') { run(); return; }
    stop();
    if (action === 'input') { s.input = Number(button.dataset.value); changed(); s.note = `X is now ${s.input}. Current state ${s.machine.state} and Y = ${M.output(s.machine.state)} are held until the next edge.`; }
    if (action === 'clock') edge();
    if (action === 'queue-step') edge(true);
    if (action === 'load') { loadSequence(); return; }
    render();
  }
  function change(event) {
    if (event.target.dataset.fsmControl !== 'reset') return;
    stop();
    s.reset = !!event.target.checked;
    changed();
    s.note = s.reset ? 'Reset is asserted. Current state and Y are still held; clock a rising edge to reset to S0.' : 'Reset is released. The next rising edge will use input X.';
    render();
  }
  function input(event) {
    if (event.target.dataset.fsmControl !== 'sequence') return;
    stop();
    s.draft = event.target.value;
    s.dirty = true;
    changed();
    s.error = validSequence();
    s.note = 'Sequence edited. The machine is paused and its state is held.';
    render();
  }
  function mount(element) {
    stop();
    if (host) { host.removeEventListener('click',click); host.removeEventListener('change',change); host.removeEventListener('input',input); }
    host = element;
    if (!host) return;
    host.addEventListener('click',click);
    host.addEventListener('change',change);
    host.addEventListener('input',input);
    render();
  }
  window.FSMLab = { mount, stop, reset, check: () => M.check(s.machine) };
})();
