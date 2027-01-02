/* Small-program / assembly / processor workbench for ECE 260. */
(() => {
  'use strict';
  const P = window.ProcessorModel;
  const EXAMPLES = {
    sum: {
      name: 'Sum 1 through 5',
      hint: 'Run the example to print 15. Then change n from 5 to 10, compile again, and predict the new output.',
      mini: '// Add the numbers 1 through 5.\nlet n = 5;\nlet sum = 0;\nwhile (n > 0) {\n  sum = sum + n;\n  n = n - 1;\n}\nprint(sum);',
      assembly: '; Sum 1 through 5\nLDI R0, 5\nLDI R1, 0\nLDI R2, 1\nLDI R3, 0\nloop:\n  ADD R1, R0\n  SUB R0, R2\n  CMP R0, R3\n  BGT loop\nOUT R1\nHALT'
    },
    countdown: {
      name: 'Countdown',
      hint: 'The branch repeats the same instructions with a different register value. Expect the output sequence 4, 3, 2, 1.',
      mini: '// Repeat a small block of instructions.\nlet n = 4;\nwhile (n > 0) {\n  print(n);\n  n = n - 1;\n}',
      assembly: '; Count down from 4\nLDI R0, 4\nLDI R1, 1\nLDI R2, 0\nloop:\n  OUT R0\n  SUB R0, R1\n  CMP R0, R2\n  BGT loop\nHALT'
    },
    wrap: {
      name: 'Eight-bit wraparound',
      hint: 'The mathematical sum is 260, but an eight-bit register holds only 0–255. Step through ADD and inspect the carry flag.',
      mini: '// The low eight bits of 260 are 4.\nlet value = 250;\nvalue = value + 10;\nprint(value);',
      assembly: '; Watch ADD set carry-out\nLDI R0, 250\nLDI R1, 10\nADD R0, R1\nOUT R0\nHALT'
    }
  };
  const state = {
    inputMode: 'mini',
    drafts: { mini: EXAMPLES.sum.mini, assembly: EXAMPLES.sum.assembly },
    loadedMode: null,
    program: null,
    cpu: null,
    dirty: false,
    error: '',
    note: '',
    example: 'sum',
    loadedExample: 'sum',
    assemblyEdited: false,
    speed: 100,
    initialized: false
  };
  let host = null;
  let interval = null;
  let sessionSteps = 0;
  const RUN_BUDGET = 2000;
  const TOTAL_BUDGET = 10000;
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  const binary = value => (Number(value) & 255).toString(2).padStart(8, '0');
  const hex = value => (Number(value) & 255).toString(16).toUpperCase().padStart(2, '0');
  const $ = selector => host?.querySelector(selector);
  const say = message => {
    const live = document.getElementById('announcement');
    if (live) live.textContent = message;
  };
  function stop() {
    if (interval !== null) {
      clearInterval(interval);
      interval = null;
      state.note = 'Paused. Step or run to continue.';
      const runButton = $('#proc-run');
      const stepButton = $('#proc-step');
      if (runButton) { runButton.textContent = 'Run'; runButton.disabled = !canExecute(); }
      if (stepButton) stepButton.disabled = !canExecute();
      const pill = $('.proc-status-pill');
      if (pill && !state.dirty && !state.error) pill.textContent = 'Ready / paused';
      const alert = $('.proc-alert');
      if (alert && !state.dirty && !state.error) alert.textContent = state.note;
    }
  }
  function compile(quiet = false) {
    stop();
    state.error = '';
    state.note = '';
    try {
      const source = state.drafts[state.inputMode];
      const result = state.inputMode === 'mini' ? P.compile(source) : P.assemble(source);
      state.program = result;
      state.loadedMode = state.inputMode;
      state.cpu = P.createState();
      state.dirty = false;
      if (state.inputMode === 'mini' && !state.assemblyEdited) state.drafts.assembly = result.assembly;
      state.note = `${result.instructions.length} instructions loaded. PC starts at 0.`;
      if (!quiet) say(state.note);
    } catch (error) {
      // A failed build has no runnable processor image.
      state.program = null;
      state.cpu = P.createState();
      state.loadedMode = null;
      state.dirty = true;
      state.error = error?.message || 'The program could not be translated.';
      if (!quiet) say(state.error);
    }
  }
  function reset() {
    stop();
    Object.assign(state, {
      inputMode: 'mini',
      drafts: { mini: EXAMPLES.sum.mini, assembly: EXAMPLES.sum.assembly },
      example: 'sum', loadedExample: 'sum', assemblyEdited: false, dirty: false, error: '', note: '', initialized: true
    });
    compile(true);
  }
  function exampleHint() {
    if (!state.loadedExample) return 'Compile or assemble your edited program, then step through its instructions and explain each change.';
    if (state.inputMode === 'assembly' && state.loadedExample === 'sum') return 'Run the example to print 15. Then change LDI R0, 5 to LDI R0, 10, assemble again, and predict the output.';
    return EXAMPLES[state.loadedExample].hint;
  }
  function canExecute() {
    return !!state.program && !state.dirty && !state.error && !!state.cpu && !state.cpu.halted && !state.cpu.error && state.cpu.steps < TOTAL_BUDGET;
  }
  function currentLine() {
    if (state.dirty || !state.program || !state.cpu || state.loadedMode !== state.inputMode) return 0;
    const pc = state.cpu.halted ? state.cpu.last?.pc : state.cpu.pc;
    return state.loadedMode === 'mini' ? Number(state.program.sourceMap?.[pc] || 0) : Number(state.program.instructions?.[pc]?.line || 0);
  }
  function performStep(manual) {
    if (!canExecute()) return false;
    try {
      state.cpu = P.step(state.cpu, state.program.instructions);
      sessionSteps += 1;
      const last = state.cpu.last;
      if (state.cpu.error) {
        stop();
        state.error = state.cpu.error;
      } else if (state.cpu.halted) {
        stop();
        state.note = `HALT reached after ${state.cpu.steps} instructions.`;
      } else if (state.cpu.steps >= TOTAL_BUDGET) {
        stop();
        state.note = `Paused at the ${TOTAL_BUDGET.toLocaleString()}-instruction limit. Reset CPU before continuing.`;
      } else if (!manual && sessionSteps >= RUN_BUDGET) {
        stop();
        state.note = `Paused after ${RUN_BUDGET.toLocaleString()} instructions in this run. Check the loop, then run again to continue.`;
      } else {
        state.note = last?.description || 'One instruction executed.';
      }
      if (manual || state.cpu.halted || state.cpu.error) say(state.error || state.note);
      return true;
    } catch (error) {
      stop();
      state.error = error?.message || 'Processor execution stopped.';
      say(state.error);
      return false;
    }
  }
  function run() {
    if (interval !== null) { stop(); render(); return; }
    if (!canExecute()) return;
    sessionSteps = 0;
    state.note = 'Running. Each highlight represents one complete instruction.';
    interval = setInterval(() => {
      if (!host?.isConnected) { stop(); return; }
      performStep(false);
      render();
    }, state.speed);
    render();
  }
  function flagsHTML() {
    const flags = state.cpu?.flags || { z: 0, c: 0, n: 0, v: 0 };
    return Object.entries({ z: 'Zero', c: 'Carry', n: 'Negative bit', v: 'Signed overflow' }).map(([key, label]) => `<div class="proc-flag ${flags[key] ? 'is-set' : ''}" title="${label}"><span>${key.toUpperCase()}</span><strong>${Number(flags[key]) || 0}</strong><small>${label}</small></div>`).join('');
  }
  function sourceGutter() {
    const line = currentLine();
    return state.drafts[state.inputMode].split('\n').map((_, i) => `<span class="${i + 1 === line ? 'is-current' : ''}">${i + 1}</span>`).join('');
  }
  function instructionsHTML() {
    if (!state.program) return '<div class="proc-empty">Compile a mini program or assemble instructions to load the processor.</div>';
    const cpu = state.cpu;
    return state.program.instructions.map((instruction, index) => {
      const pending = !state.dirty && !cpu.halted && !cpu.error && index === cpu.pc;
      const last = !state.dirty && index === cpu.last?.pc;
      const source = state.loadedMode === 'mini' ? state.program.sourceMap?.[index] : null;
      return `<div class="proc-instruction ${pending ? 'is-next' : ''} ${last ? 'was-executed' : ''}" ${pending ? 'aria-current="step"' : ''} data-pc="${index}"><span class="proc-address">${index.toString().padStart(3, '0')}</span><code>${esc(instruction.text || instruction.op)}</code><span class="proc-line-ref">${source ? `line ${source}` : ''}</span><span class="proc-row-state">${pending ? 'NEXT' : last ? 'LAST' : ''}</span></div>`;
    }).join('');
  }
  function datapathHTML() {
    const last = !state.dirty ? state.cpu?.last : null;
    const op = last?.op || '';
    const active = !!last;
    const arithmetic = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'CMP'].includes(op);
    const reads = !!last?.reads?.length;
    const writes = !!last?.writes?.length;
    const memory = last?.memoryRead != null || last?.memoryWrite != null;
    const output = op === 'OUT';
    const branch = last?.branchTaken === true;
    const node = (x, y, w, title, subtitle, on) => `<g class="proc-node ${on ? 'is-active' : ''}"><rect x="${x}" y="${y}" width="${w}" height="56" rx="7"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle">${title}</text><text class="proc-node-sub" x="${x + w / 2}" y="${y + 42}" text-anchor="middle">${subtitle}</text></g>`;
    return `<svg class="proc-datapath" viewBox="0 0 600 250" role="img" aria-label="Instruction-level datapath. ${last ? `Last executed: ${esc(last.text || op)}. Highlighted blocks participated in that instruction.` : 'Step an instruction to highlight its active blocks.'}">
      <path class="proc-path ${active ? 'is-active' : ''}" d="M113 48H155M310 48H350"/>
      <path class="proc-path ${reads ? 'is-active' : ''}" d="M143 157H245"/>
      <path class="proc-path ${arithmetic ? 'is-active' : ''}" d="M305 129V104H425V76"/>
      <path class="proc-path ${writes ? 'is-active' : ''}" d="M280 188V218H80V185"/>
      <path class="proc-path ${memory ? 'is-active' : ''}" d="M365 157H430"/>
      <path class="proc-path ${memory ? 'is-active' : ''}" d="M500 129V103H80V129"/>
      <path class="proc-path ${output ? 'is-active' : ''}" d="M80 185V232H500V214"/>
      <path class="proc-path proc-branch ${branch ? 'is-active' : ''}" d="M425 20V8H67V20"/>
      ${node(22, 20, 91, 'PC', `${state.cpu?.pc ?? 0}${state.cpu?.halted ? ' stopped' : ' next'}`, active)}
      ${node(155, 20, 155, 'Instruction memory', 'program', active)}
      ${node(350, 20, 150, 'Control / decode', op || 'ready', active)}
      ${node(22, 129, 121, 'Registers', 'R0 · R1 · R2 · R3', reads || writes)}
      ${node(245, 129, 120, 'ALU', arithmetic ? op : '8-bit arithmetic', arithmetic)}
      ${node(430, 129, 140, 'Data memory', '16 bytes', memory)}
      <g class="proc-output-node ${output ? 'is-active' : ''}"><rect x="432" y="214" width="138" height="30" rx="6"/><text x="501" y="234" text-anchor="middle">OUT / LEDs</text></g>
      <text class="proc-small-label" x="193" y="146" text-anchor="middle">operands</text><text class="proc-small-label" x="170" y="211" text-anchor="middle">write back</text><text class="proc-small-label" x="309" y="99" text-anchor="middle">flags</text>
    </svg>`;
  }
  function cpuHTML() {
    const cpu = state.cpu || P.createState();
    const last = state.dirty ? null : cpu.last;
    const latest = cpu.output.length ? cpu.output[cpu.output.length - 1] : null;
    const variables = new Map((state.program?.variables || []).map(v => [v.address, v.name]));
    const current = state.program?.instructions?.[cpu.pc];
    const status = state.dirty ? 'Rebuild needed' : cpu.error ? 'Stopped on error' : cpu.halted ? 'Halted' : interval !== null ? 'Running' : 'Ready / paused';
    return `<section class="proc-panel proc-machine ${state.dirty ? 'is-stale' : ''}" aria-label="Processor state"><div class="proc-panel-title"><h2>Processor state</h2><span class="proc-status-pill ${cpu.halted ? 'halted' : ''}">${status}</span></div>
      <div class="proc-cpu-summary"><div><span>PC · next instruction</span><strong>${cpu.pc}</strong></div><div><span>Instructions executed</span><strong>${cpu.steps}</strong></div><div class="proc-current-instruction"><span>${cpu.error ? 'Execution stopped on error' : cpu.halted ? 'Processor stopped' : state.dirty ? 'Loaded program is out of date' : 'Next to execute'}</span><code>${esc(cpu.error ? 'Execution error' : cpu.halted ? 'HALT' : current?.text || '—')}</code></div></div>
      <div class="proc-registers">${cpu.registers.map((value, i) => `<div class="proc-register ${last?.writes?.includes(i) ? 'was-written' : last?.reads?.includes(i) ? 'was-read' : ''}"><span>R${i}</span><strong>${value}</strong><code>${binary(value)}</code><small>0x${hex(value)}${last?.writes?.includes(i) ? ' · written' : last?.reads?.includes(i) ? ' · read' : ''}</small></div>`).join('')}</div>
      <div class="proc-flags">${flagsHTML()}</div>
      <div class="proc-state-columns"><div class="proc-datapath-panel"><h3>What the last instruction used</h3><div class="proc-svg-scroll">${datapathHTML()}</div><p class="proc-execution-note">${esc(last?.description || 'Step an instruction to follow its data movement.')}</p><p class="proc-small">A functional datapath view. One step executes one instruction; it does not model individual clock cycles or a pipeline.</p></div>
      <div class="proc-memory-panel"><h3>Data memory <span>byte addresses 0–15</span></h3><div class="proc-memory">${cpu.memory.map((value, address) => `<div class="proc-byte ${last?.memoryWrite === address ? 'was-written' : last?.memoryRead === address ? 'was-read' : ''}"><span class="proc-memory-address">[${address}]</span><strong>${value}</strong><small>${esc(variables.get(address) || '—')}</small></div>`).join('')}</div><p class="proc-small">Variable values live here. Registers hold the operands and intermediate results.</p></div></div>
      <div class="proc-output"><div><h3>Program output</h3><p class="proc-small">OUT records a value. The LEDs show its eight bits.</p></div><div class="proc-output-value"><strong>${latest === null ? '—' : latest}</strong><code>${latest === null ? 'no output yet' : `0x${hex(latest)}`}</code></div><div class="proc-output-leds" role="img" aria-label="${latest === null ? 'No output yet' : `Latest output ${latest}, binary ${binary(latest)}`}">${[7,6,5,4,3,2,1,0].map(i => `<span><i class="${latest !== null && ((latest >> i) & 1) ? 'on' : ''}"></i><b>${latest === null ? '·' : (latest >> i) & 1}</b></span>`).join('')}</div><div class="proc-output-history"><span>Recent output</span><code>${cpu.output.length ? cpu.output.join(', ') : '—'}</code></div></div>
    </section>`;
  }
  function helpHTML() {
    return `<details class="proc-help"><summary>Language and instruction reference</summary><div class="proc-help-grid"><div><h3>Mini program</h3><p>This is a small teaching language, not full C. Declare variables at the top level with <code>let</code>, then assign, add, subtract, compare, repeat, or print.</p><pre>let n = 5;\nlet total = 0;\nwhile (n &gt; 0) {\n  total = total + n;\n  n = n - 1;\n}\nprint(total);</pre><p>Also supported: <code>if (...) { ... } else { ... }</code>, <code>== != &lt; &lt;= &gt; &gt;=</code>, parentheses, and <code>// comments</code>. Comparisons are unsigned. Values wrap to eight bits; literal values are 0–255. Up to 16 variables, 512 instructions, and 8 nested blocks. Split unusually complex expressions into assignments. Mini-program source is limited to 6,000 characters; assembly to 16,000.</p></div><div><h3>Tiny8 assembly</h3><p>A custom educational ISA: four eight-bit registers, 16 data bytes, and a PC that counts instructions. It is not RISC-V or Arm.</p><dl><dt>LDI R0, 5</dt><dd>Load an immediate value.</dd><dt>LOAD R0, [0] · STORE [0], R0</dt><dd>Read or write data memory.</dd><dt>MOV R0, R1</dt><dd>Copy a register.</dd><dt>ADD · SUB · AND · OR · XOR</dt><dd>Combine two registers; write the first.</dd><dt>CMP R0, R1</dt><dd>Update comparison flags without writing a register.</dd><dt>JMP · BEQ · BNE · BLT · BLE · BGT · BGE</dt><dd>Jump to a label. Conditional branches use the current flags and unsigned comparison.</dd><dt>OUT R0 · HALT</dt><dd>Record output or stop.</dd></dl><p>After SUB or CMP, C=1 means no unsigned borrow. N is the result’s top bit; it does not mean unsigned “less than.” Z is zero and V is signed overflow. LOAD, LDI, and MOV leave flags unchanged.</p></div></div></details>`;
  }
  function render() {
    if (!host) return;
    const focused = host.contains(document.activeElement) ? document.activeElement : null;
    const focusId = focused?.id;
    const textarea = focused?.tagName === 'TEXTAREA' ? { start: focused.selectionStart, end: focused.selectionEnd, scroll: focused.scrollTop } : null;
    const oldListingScroll = $('.proc-listing')?.scrollTop || 0;
    const enabled = canExecute();
    const line = currentLine();
    host.classList.add('processor-lab');
    host.innerHTML = `<div class="proc-introduction"><span class="proc-spec">TINY8 · 4 REGISTERS · 16 DATA BYTES</span><p>Bring the earlier ideas together: a program becomes instructions, and instructions move data through a processor. This experiment uses eight-bit values; the earlier benches use four bits.</p></div>
      <div class="proc-program-toolbar"><div class="segmented" aria-label="Processor input language"><button id="proc-mode-mini" data-proc="mode" data-value="mini" class="${state.inputMode === 'mini' ? 'selected' : ''}" aria-pressed="${state.inputMode === 'mini'}">Mini program</button><button id="proc-mode-assembly" data-proc="mode" data-value="assembly" class="${state.inputMode === 'assembly' ? 'selected' : ''}" aria-pressed="${state.inputMode === 'assembly'}">Assembly</button></div><div class="proc-example-picker"><label for="proc-example">Example</label><select id="proc-example" data-proc-control="example">${Object.entries(EXAMPLES).map(([key, example]) => `<option value="${key}" ${key === state.example ? 'selected' : ''}>${example.name}</option>`).join('')}</select><button class="secondary" id="proc-load-example" data-proc="load-example">Load example</button></div></div>
      <div class="proc-code-grid"><section class="proc-panel proc-editor-panel"><div class="proc-panel-title"><h2>${state.inputMode === 'mini' ? 'Write a small program' : 'Write assembly'}</h2><span class="proc-source-marker">${line ? `${state.cpu?.halted ? 'Last' : 'Next'} ${state.inputMode === 'mini' ? 'source' : 'assembly'} line ${line}` : state.dirty ? 'Edited · rebuild to run' : 'Your source'}</span></div><div class="proc-code-editor"><div class="proc-gutter" aria-hidden="true">${sourceGutter()}</div><textarea id="proc-source" data-proc-control="source" aria-label="${state.inputMode === 'mini' ? 'Mini program source' : 'Assembly source'}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="${state.inputMode === 'mini' ? 6000 : 16000}" wrap="off">${esc(state.drafts[state.inputMode])}</textarea></div><div class="proc-compile-row"><button id="proc-compile" class="primary" data-proc="compile">${state.inputMode === 'mini' ? 'Compile & load' : 'Assemble & load'}</button>${state.inputMode === 'assembly' && state.loadedMode === 'mini' && state.program ? '<button id="proc-copy-generated" class="secondary" data-proc="copy-generated">Use generated assembly</button>' : ''}<span class="proc-build-status">${state.dirty ? 'Rebuild required before execution.' : state.program ? `${state.program.instructions.length} instructions loaded` : 'No program loaded'}</span></div><p class="proc-example-hint">${esc(exampleHint())}</p></section>
      <section class="proc-panel proc-assembly-panel"><div class="proc-panel-title"><h2>Loaded instructions</h2><span class="proc-assembly-key"><i class="next"></i>Next <i class="last"></i>Last executed</span></div><div class="proc-listing ${state.dirty ? 'is-stale' : ''}" tabindex="0" aria-label="Loaded assembly instructions">${instructionsHTML()}</div><p class="proc-small proc-listing-note">${state.loadedMode === 'mini' ? 'Line references connect each instruction to its source statement. One source statement may need several instructions.' : 'Handwritten assembly has no high-level source mapping.'} PC points to the next instruction.</p></section></div>
      <div class="proc-alert ${state.error ? 'is-error' : state.dirty ? 'is-dirty' : ''}" ${state.error ? 'role="alert"' : ''}>${esc(state.error || (state.dirty ? 'The editor changed. Compile or assemble again before stepping or running.' : state.note || 'Ready. Step one instruction or run the program.'))}</div>
      <div class="proc-run-toolbar"><div class="button-row"><button id="proc-step" class="primary" data-proc="step" ${!enabled || interval !== null ? 'disabled' : ''}>Step instruction</button><button id="proc-run" class="secondary" data-proc="run" ${!enabled && interval === null ? 'disabled' : ''}>${interval !== null ? 'Pause' : 'Run'}</button><button id="proc-reset-cpu" class="secondary" data-proc="reset-cpu" ${!state.program ? 'disabled' : ''}>Reset CPU</button></div><div class="proc-speed"><label for="proc-speed">Run speed</label><select id="proc-speed" data-proc-control="speed">${[[500,'Slow'],[100,'Normal'],[20,'Fast']].map(([value,label]) => `<option value="${value}" ${state.speed === value ? 'selected' : ''}>${label} (${value} ms)</option>`).join('')}</select></div><span class="proc-step-note">One step = one complete instruction.</span></div>
      ${cpuHTML()}${helpHTML()}`;
    const listing = $('.proc-listing');
    if (listing) {
      listing.scrollTop = oldListingScroll;
      const next = listing.querySelector('.is-next');
      if (next) {
        const top = next.offsetTop - listing.offsetTop;
        if (top < listing.scrollTop || top + next.offsetHeight > listing.scrollTop + listing.clientHeight) listing.scrollTop = Math.max(0, top - listing.clientHeight / 3);
      }
    }
    if (focusId) {
      const replacement = document.getElementById(focusId);
      if (replacement && host.contains(replacement) && !replacement.disabled) {
        replacement.focus({ preventScroll: true });
        if (textarea && replacement.tagName === 'TEXTAREA') {
          replacement.setSelectionRange(textarea.start, textarea.end);
          replacement.scrollTop = textarea.scroll;
          $('.proc-gutter').scrollTop = textarea.scroll;
        }
      }
    }
  }
  function updateDirty() {
    // Preserve the live editor DOM/caret while typing, but stop execution immediately.
    stop();
    state.dirty = true;
    state.loadedExample = null;
    state.error = '';
    state.note = '';
    const hint = $('.proc-example-hint');
    if (hint) hint.textContent = exampleHint();
    const currentLabel = $('.proc-current-instruction>span');
    if (currentLabel) currentLabel.textContent = 'Loaded program is out of date';
    for (const item of host.querySelectorAll('.was-written, .was-read, .proc-node.is-active, .proc-path.is-active, .proc-output-node.is-active')) item.classList.remove('was-written', 'was-read', 'is-active');
    const status = $('.proc-build-status');
    if (status) status.textContent = 'Rebuild required before execution.';
    const marker = $('.proc-source-marker');
    if (marker) marker.textContent = 'Edited · rebuild to run';
    const alert = $('.proc-alert');
    if (alert) { alert.className = 'proc-alert is-dirty'; alert.removeAttribute('role'); alert.textContent = 'The editor changed. Compile or assemble again before stepping or running.'; }
    for (const button of host.querySelectorAll('[data-proc="step"], [data-proc="run"]')) button.disabled = true;
    const runButton = $('#proc-run');
    if (runButton) runButton.textContent = 'Run';
    const gutter = $('.proc-gutter');
    if (gutter) { gutter.innerHTML = sourceGutter(); gutter.scrollTop = $('#proc-source')?.scrollTop || 0; }
    $('.proc-listing')?.classList.add('is-stale');
    $('.proc-machine')?.classList.add('is-stale');
    for (const row of host.querySelectorAll('.proc-instruction')) { row.classList.remove('is-next', 'was-executed'); row.removeAttribute('aria-current'); const label = row.querySelector('.proc-row-state'); if (label) label.textContent = ''; }
    const pill = $('.proc-status-pill');
    if (pill) pill.textContent = 'Rebuild needed';
  }
  function onClick(event) {
    const button = event.target.closest('button[data-proc]');
    if (!button || !host.contains(button) || button.disabled) return;
    const action = button.dataset.proc;
    if (action === 'mode') {
      if (state.inputMode === button.dataset.value) return;
      stop();
      state.inputMode = button.dataset.value;
      state.dirty = true;
      state.error = '';
      state.note = '';
    } else if (action === 'load-example') {
      stop();
      state.drafts[state.inputMode] = EXAMPLES[state.example][state.inputMode];
      state.loadedExample = state.example;
      if (state.inputMode === 'assembly') state.assemblyEdited = true;
      compile();
    } else if (action === 'copy-generated') {
      stop();
      state.drafts.assembly = state.program.assembly;
      state.assemblyEdited = false;
      state.dirty = true;
      state.error = '';
    } else if (action === 'compile') {
      compile();
    } else if (action === 'step') {
      sessionSteps = 0;
      performStep(true);
    } else if (action === 'run') {
      run();
      return;
    } else if (action === 'reset-cpu') {
      stop();
      state.cpu = P.createState();
      state.error = '';
      state.note = state.dirty ? 'CPU reset. Rebuild the edited source before running.' : 'CPU reset. Registers, memory, output, and PC are cleared.';
      say(state.note);
    }
    render();
  }
  function onInput(event) {
    if (event.target.dataset.procControl !== 'source') return;
    state.drafts[state.inputMode] = event.target.value;
    if (state.inputMode === 'assembly') state.assemblyEdited = true;
    updateDirty();
  }
  function onChange(event) {
    const control = event.target.dataset.procControl;
    if (control === 'example') state.example = event.target.value;
    if (control === 'speed') {
      const wasRunning = interval !== null;
      stop();
      state.speed = Number(event.target.value);
      if (wasRunning) run();
    }
  }
  function onScroll(event) {
    if (event.target.id === 'proc-source' && $('.proc-gutter')) $('.proc-gutter').scrollTop = event.target.scrollTop;
  }
  function mount(element) {
    if (!element) return;
    if (!state.initialized) reset();
    if (host) {
      host.removeEventListener('click', onClick);
      host.removeEventListener('input', onInput);
      host.removeEventListener('change', onChange);
      host.removeEventListener('scroll', onScroll, true);
    }
    host = element;
    host.addEventListener('click', onClick);
    host.addEventListener('input', onInput);
    host.addEventListener('change', onChange);
    host.addEventListener('scroll', onScroll, true);
    render();
  }
  function check() {
    const ok = !state.dirty && !state.error && !!state.program && !!state.cpu?.halted && !state.cpu.error && state.cpu.last?.op === 'HALT' && state.cpu.output.at(-1) === 55;
    return {
      ok,
      text: ok ? 'Program halted with final output 55. Check the trace to explain how it computed the sum.' : state.dirty ? 'Compile or assemble the edited program, then run it to HALT before checking.' : 'Use the sum example, change n to 10, compile, and run to HALT. The final output should be 55.'
    };
  }
  window.ProcessorLab = Object.freeze({ mount, stop, reset, check });
})();
