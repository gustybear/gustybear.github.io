/* One adder, three registers, and a controller: an unsigned sequential multiplier. */
(() => {
  'use strict';
  const M = window.SequentialArithmeticModel;
  let host = null;
  let timer = null;
  const s = { machine: M.createState(), a: '13', b: '11', dirty: false, error: '', speed: 600,
    note: 'Choose two unsigned eight-bit operands. Load & start captures them on the first rising edge.' };
  const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const bin = (value, width) => value.toString(2).padStart(width,'0');
  const hex = (value, width) => '0x' + value.toString(16).toUpperCase().padStart(width/4,'0');
  const $ = selector => host?.querySelector(selector);
  const changed = () => { if (typeof CustomEvent === 'function' && document.dispatchEvent) document.dispatchEvent(new CustomEvent('arithmetic-change')); };
  const say = text => { const live = document.getElementById('announcement'); if (live) live.textContent = text; };
  const busy = () => s.machine.phase === 'ADD' || s.machine.phase === 'SHIFT';
  const canAdvance = () => busy() && !s.dirty && !s.error;
  function validation() {
    return [s.a,s.b].every(x => /^\d{1,3}$/.test(x) && Number(x) <= 255)
      ? '' : 'Enter whole decimal numbers from 0 to 255 for both operands.';
  }
  function stop() {
    if (timer === null) return;
    clearInterval(timer); timer = null;
    s.note = 'Paused between clock edges. Registers keep their stored values.';
    const run = $('#sa-run'), step = $('#sa-step'), note = $('.sa-status');
    if (run) { run.textContent = 'Run'; run.disabled = !canAdvance(); }
    if (step) step.disabled = !canAdvance();
    if (note) note.textContent = s.note;
  }
  function reset() {
    stop();
    Object.assign(s, { machine: M.createState(), a:'13', b:'11', dirty:false, error:'',
      note:'Choose two unsigned eight-bit operands. Load & start captures them on the first rising edge.' });
    changed();
  }
  function load() {
    stop(); s.error = validation();
    if (s.error) { say(s.error); render(); return; }
    s.machine = M.start(Number(s.a),Number(s.b)); s.dirty = false;
    changed();
    s.note = `Edge 1 · LOAD: captured A = ${s.machine.a}, B = ${s.machine.b}. P = 0, M = A, Q = B. Next edge performs ADD / hold.`;
    say(s.note); render();
  }
  function edge() {
    if (!canAdvance()) return;
    s.machine = M.step(s.machine); changed();
    const last = s.machine.last;
    s.note = `Edge ${last.cycle} · ${last.phase}: ${last.description}`;
    if (s.machine.phase === 'DONE') {
      stop();
      s.note = `Done: ${s.machine.a} × ${s.machine.b} = ${s.machine.p}. 17 rising edges: 1 load + 16 compute. ${s.machine.additions} enabled additions.`;
      say(s.note);
    } else if (timer === null) say(s.note);
  }
  function startTimer() {
    timer = setInterval(() => {
      if (!host?.isConnected) { stop(); return; }
      edge(); render();
    }, s.speed);
  }
  function run() {
    if (timer !== null) { stop(); render(); return; }
    if (!canAdvance()) return;
    s.note = `Running one rising edge every ${s.speed} ms. ADD / hold and SHIFT use separate edges.`;
    startTimer(); render();
  }
  function nextDescription() {
    const m = s.machine;
    if (s.dirty) return 'Load the edited operands before continuing. The previous register snapshot is held.';
    if (m.phase === 'IDLE') return 'LOAD: capture A and B, clear P, and select ADD.';
    if (m.phase === 'DONE') return 'DONE: hold the product until another load or experiment reset.';
    if (m.phase === 'ADD') return (m.q & 1)
      ? `Q[0] = 1: P ← P + M = ${m.p} + ${m.m} = ${m.p+m.m}. Then select SHIFT.`
      : `Q[0] = 0: P holds ${m.p}. This edge still occurs. Then select SHIFT.`;
    return `M shifts left, Q shifts right, and the processed-bit count becomes ${m.bitIndex+1}.${m.bitIndex===7?' Then select DONE.':' Then return to ADD.'}`;
  }
  function controller() {
    const phase = s.machine.phase, last = s.machine.last?.phase;
    const xs = {IDLE:15,ADD:165,SHIFT:315,DONE:465};
    return `<svg class="sa-controller" viewBox="0 0 610 180" role="img" aria-label="Controller state ${phase}. Load selects ADD. ADD always selects SHIFT. SHIFT returns to ADD until eight bits are processed, then selects DONE.">
      <defs><marker id="sa-controller-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#8fa782"/></marker></defs>
      <path class="sa-arrow" d="M130 55 H160" marker-end="url(#sa-controller-arrow)"/>
      <path class="sa-arrow" d="M280 55 H310" marker-end="url(#sa-controller-arrow)"/>
      <path class="sa-arrow" d="M430 55 H460" marker-end="url(#sa-controller-arrow)"/>
      <path class="sa-arrow" d="M372 85 V142 H222 V85" marker-end="url(#sa-controller-arrow)"/>
      <text class="sa-path-label" x="146" y="30" text-anchor="middle">load</text><text class="sa-path-label" x="296" y="30" text-anchor="middle">edge</text><text class="sa-path-label" x="446" y="30" text-anchor="middle">8 bits</text>
      <text class="sa-path-label" x="297" y="166" text-anchor="middle">fewer than 8 bits: repeat</text>
      ${Object.entries(xs).map(([id,x])=>`<g class="sa-control-node ${id===phase?'is-current':''} ${id===last?'was-active':''}"><rect x="${x}" y="35" width="115" height="50" rx="8"/><text x="${x+57.5}" y="65" text-anchor="middle">${id}</text></g>`).join('')}
    </svg>`;
  }
  function datapath() {
    const m=s.machine, last=m.last, add=last?.phase==='ADD', shift=last?.phase==='SHIFT';
    const pWrite=last?.phase==='LOAD'||(add&&last.addPerformed), shiftWrite=last?.phase==='LOAD'||shift;
    return `<svg class="sa-datapath" viewBox="0 0 620 340" role="img" aria-label="One reused sixteen-bit adder reads P and M. Q bit zero controls whether P loads the sum. SHIFT shifts M left and Q right. Last operation ${last?.phase||'none'}.">
      <defs><marker id="sa-data-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#91aa84"/></marker></defs>
      <path class="sa-arrow ${add&&last.addPerformed?'was-used':''}" d="M95 100 V170 H230" marker-end="url(#sa-data-arrow)"/>
      <path class="sa-arrow ${add&&last.addPerformed?'was-used':''}" d="M520 100 V170 H390" marker-end="url(#sa-data-arrow)"/>
      <path class="sa-arrow ${add&&last.addPerformed?'was-used':''}" d="M310 205 V222 H555 V100" marker-end="url(#sa-data-arrow)"/>
      <text class="sa-path-label" x="449" y="216" text-anchor="middle">sum → P</text>
      <path class="sa-arrow sa-control-wire" d="M170 282 H230" marker-end="url(#sa-data-arrow)"/>
      <path class="sa-arrow sa-control-wire" d="M385 282 H610 V67 H595" marker-end="url(#sa-data-arrow)"/>
      <g class="sa-block ${shiftWrite?'was-used':''}"><rect x="20" y="35" width="150" height="65" rx="8"/><text x="95" y="59" text-anchor="middle">M · 16 bits</text><text class="sa-block-value" x="95" y="83" text-anchor="middle">${m.m}</text></g>
      <g class="sa-block ${pWrite?'was-used':''}"><rect x="445" y="35" width="150" height="65" rx="8"/><text x="520" y="59" text-anchor="middle">P · 16 bits</text><text class="sa-block-value" x="520" y="83" text-anchor="middle">${m.p}</text></g>
      <g class="sa-block ${add&&last.addPerformed?'was-used':''}"><rect x="235" y="140" width="150" height="65" rx="8"/><text x="310" y="164" text-anchor="middle">ONE ADDER</text><text class="sa-block-value" x="310" y="189" text-anchor="middle">P + M</text></g>
      <g class="sa-block ${shiftWrite?'was-used':''}"><rect x="20" y="250" width="150" height="65" rx="8"/><text x="95" y="274" text-anchor="middle">Q · 8 bits</text><text class="sa-block-value" x="95" y="299" text-anchor="middle">${m.q}</text></g>
      <g class="sa-block ${add?'was-used':''}"><rect x="235" y="250" width="150" height="65" rx="8"/><text x="310" y="274" text-anchor="middle">CONTROL</text><text class="sa-block-value" x="310" y="299" text-anchor="middle">Q[0] = ${m.q&1}</text></g>
      <text class="sa-path-label" x="95" y="20" text-anchor="middle">SHIFT: M ← M &lt;&lt; 1</text><text class="sa-path-label" x="95" y="335" text-anchor="middle">SHIFT: Q ← Q &gt;&gt; 1</text>
      <text class="sa-path-label" x="491" y="269" text-anchor="middle">ADD and Q[0] → P EN</text>
    </svg>`;
  }
  function register(name, title, value, width, written) {
    return `<div class="sa-register ${written?'was-written':''}"><div><b>${name}</b><span>${title} · ${width} bits</span></div><strong>${value}</strong><code>${bin(value,width).replace(/(.{4})(?=.)/g,'$1 ')}</code><small>${hex(value,width)}${written?' · written at last edge':''}</small></div>`;
  }
  function trace() {
    const rows=s.machine.history;
    if (!rows.length) return '<p class="sa-empty">No edges yet. Load & start captures the operands; compute edges follow.</p>';
    return `<div class="sa-table-scroll"><table class="sa-table"><caption>Values after each rising edge</caption><thead><tr><th scope="col">Edge</th><th scope="col">Action</th><th scope="col">Bit tested</th><th scope="col">P</th><th scope="col">M</th><th scope="col">Q</th><th scope="col">Next state</th></tr></thead><tbody>${rows.map((e,i)=>`<tr class="${i===rows.length-1?'is-latest':''}"><td>${e.cycle}</td><td>${e.phase==='ADD'?(e.addPerformed?'ADD P + M':'HOLD P (Q[0]=0)'):e.phase}</td><td>${e.phase==='ADD'?`b${e.bitIndex} = ${e.inputBit}`:'—'}</td><td>${e.after.p}</td><td>${e.after.m}</td><td>${e.after.q}</td><td>${e.nextPhase}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function render() {
    if (!host) return;
    const focus=document.activeElement?.id, start=document.activeElement?.selectionStart, end=document.activeElement?.selectionEnd;
    const m=s.machine, last=m.last, done=m.phase==='DONE', loaded=m.phase!=='IDLE';
    const pWritten=last?.phase==='LOAD'||(last?.phase==='ADD'&&last.addPerformed), shifted=last?.phase==='LOAD'||last?.phase==='SHIFT';
    host.innerHTML=`<div class="sa-lab">
      <p class="sa-intro">A multiplier can reuse <b>one adder</b> over many clock edges. Registers hold the partial product; an FSM decides when to add, hold, shift, and finish. This experiment multiplies two <b>unsigned 8-bit operands</b> into a full <b>16-bit product</b>.</p>
      <section class="sa-inputs" aria-label="Multiplier operands"><div class="sa-operand"><label for="sa-a">Operand A · multiplicand</label><input id="sa-a" data-sa-control="a" type="text" inputmode="numeric" autocomplete="off" maxlength="12" value="${esc(s.a)}"><small>0–255 unsigned</small></div><div class="sa-operand"><label for="sa-b">Operand B · multiplier</label><input id="sa-b" data-sa-control="b" type="text" inputmode="numeric" autocomplete="off" maxlength="12" value="${esc(s.b)}"><small>0–255 unsigned</small></div><button id="sa-load" class="primary" data-sa="load">Load &amp; start · 1 edge</button><div class="sa-presets"><span>Try</span>${[[13,11],[15,15],[255,255],[0,173]].map(([a,b])=>`<button class="secondary" data-sa="preset" data-a="${a}" data-b="${b}">${a} × ${b}</button>`).join('')}</div><p class="sa-input-note ${s.error?'sa-error':''}" role="status">${esc(s.error||(s.dirty?('Operands changed. Load them before stepping or running; the captured registers below have not changed.'+(loaded?' Captured operands: A = '+m.a+', B = '+m.b+'.':'')):loaded?`Captured operands: A = ${m.a}, B = ${m.b}. Editing these fields does not change the captured values.`:'Load captures both operands and clears the partial product.'))}</p></section>
      <div class="sa-toolbar"><button id="sa-step" class="primary" data-sa="step" ${!canAdvance()||timer!==null?'disabled':''}>Clock step</button><button id="sa-run" class="secondary" data-sa="run" ${!canAdvance()&&timer===null?'disabled':''}>${timer===null?'Run':'Pause'}</button><button class="secondary" data-sa="reset">Reset multiplier</button><label for="sa-speed">Run speed</label><select id="sa-speed" data-sa-control="speed">${[[600,'Slow (600 ms)'],[250,'Normal (250 ms)'],[80,'Fast (80 ms)']].map(([v,l])=>`<option value="${v}" ${v===s.speed?'selected':''}>${l}</option>`).join('')}</select></div>
      <div class="sa-status" role="status" aria-live="polite">${esc(s.note)}</div>
      <section class="sa-metrics ${s.dirty?'is-stale':''}" aria-label="Multiplier status"><div><span>Controller state</span><strong>${m.phase}</strong><small>${done?'Done · product held':busy()?'Busy · next operation':'Idle · not loaded'}</small></div><div><span>Bits processed</span><strong>${m.bitIndex} / 8</strong><small>ADD / hold + SHIFT for each bit</small></div><div><span>Rising edges</span><strong>${m.cycles} / 17</strong><small>1 load + 16 compute</small></div><div><span>Enabled additions</span><strong>${m.additions}</strong><small>Only when the tested bit is 1</small></div></section>
      <section class="sa-registers ${s.dirty?'is-stale':''}" aria-label="Multiplier registers">${register('P',done?'Final product':'Partial product',m.p,16,pWritten)}${register('M','Shifted multiplicand',m.m,16,shifted)}${register('Q','Remaining multiplier',m.q,8,shifted)}</section>
      <div class="sa-next"><b>At the next rising edge</b><p>${esc(nextDescription())}</p></div>
      <div class="sa-visuals"><section class="sa-panel"><div class="sa-panel-heading"><h2>Controller: repeat, then finish</h2></div><div class="sa-panel-body sa-figure-scroll">${controller()}<p class="sa-small">Green marks the current controller state (the operation for the next edge). Amber outlines mark the last operation executed. LOAD is a button event that starts a new operation from any state.</p></div></section><section class="sa-panel"><div class="sa-panel-heading"><h2>Datapath: reuse one adder</h2></div><div class="sa-panel-body sa-figure-scroll">${datapath()}<p class="sa-small">Register numbers show values stored after the last edge; amber marks the operation that just happened. Solid arrows carry data; the dashed control path enables the P register. ADD writes P only if Q[0] is 1; otherwise P holds. SHIFT updates M and Q on a separate edge.</p></div></section></div>
      <section class="sa-panel sa-trace-panel"><div class="sa-panel-heading"><h2>Clock-by-clock trace</h2><span>CAPTURE → ADD / HOLD → SHIFT</span></div><div class="sa-panel-body">${trace()}</div></section>
      <details class="sa-help"><summary>Why this is a sequential circuit</summary><p>The adder is combinational. The registers preserve P, M, Q, and the bit count between edges. The controller repeats two operations for each multiplier bit:</p><ol><li><b>ADD / hold:</b> if Q[0] is 1, store P + M in P; otherwise keep P.</li><li><b>SHIFT:</b> move M left and Q right, then count one processed bit.</li></ol><p>All eight bits are processed, including zeros. This design always takes 17 rising edges from load through completion. The number of enabled additions depends on the ones in B. More parallel hardware can reduce latency; this experiment shows how hardware is reused over time.</p><p>The 16-bit product holds every unsigned 8 × 8 result (maximum 255 × 255 = 65025). This is an ideal clocked model, not a propagation-delay or power simulation. Reset multiplier restarts the experiment immediately; Load &amp; start is the modeled load edge.</p></details>
    </div>`;
    if (focus) {
      const el=document.getElementById(focus);
      if (el&&host.contains(el)&&!el.disabled) { el.focus({preventScroll:true}); if(typeof start==='number'&&typeof el.setSelectionRange==='function')el.setSelectionRange(start,end); }
    }
  }
  function click(event) {
    const button=event.target.closest('button[data-sa]');
    if(!button||!host?.contains(button)||button.disabled)return;
    const action=button.dataset.sa;
    if(action==='run'){run();return;}
    if(action==='load'){load();return;}
    stop();
    if(action==='step')edge();
    if(action==='reset'){reset();say(s.note);}
    if(action==='preset'){s.a=button.dataset.a;s.b=button.dataset.b;s.dirty=true;s.error='';s.note='Preset selected. Load & start captures these operands on a new load edge.';changed();say(s.note);}
    render();
  }
  function input(event) {
    const key=event.target.dataset.saControl;
    if(key!=='a'&&key!=='b')return;
    stop();s[key]=event.target.value;s.dirty=true;s.error=validation();
    s.note='Operand edited. The multiplier is paused and its captured register values are held.';
    changed();render();
  }
  function change(event) {
    if(event.target.dataset.saControl!=='speed')return;
    const speed=Number(event.target.value);
    if(![600,250,80].includes(speed))return;
    const running=timer!==null;
    if(running)stop();s.speed=speed;
    if(running&&canAdvance()){s.note=`Running one rising edge every ${s.speed} ms.`;startTimer();}
    render();
  }
  function mount(element) {
    stop();
    if(host){host.removeEventListener('click',click);host.removeEventListener('input',input);host.removeEventListener('change',change);}
    host=element;if(!host)return;
    host.addEventListener('click',click);host.addEventListener('input',input);host.addEventListener('change',change);render();
  }
  window.SequentialArithmeticLab={mount,stop,reset,check:()=>s.dirty||s.error?{ok:false,text:'Load the edited operands, then complete all multiplier steps before checking.'}:M.check(s.machine)};
})();
