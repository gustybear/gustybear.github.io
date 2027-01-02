'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../static/ece260-lab/embed.js'), 'utf8');
function harness(embed, framed) {
  const sent = [], events = {}, classes = [];
  let height = 900, resize;
  const parent = { postMessage: (data, origin) => sent.push({ data, origin }) };
  const window = { parent, addEventListener: (type, fn) => { events[type] = fn; } };
  if (!framed) window.parent = window;
  const context = {
    URLSearchParams,
    location: { search: embed ? '?embed=1' : '', origin: 'https://gustybear.github.io' },
    window,
    document: {
      documentElement: { classList: { add: c => classes.push(c) } },
      body: { classList: { add: c => classes.push(c) }, getBoundingClientRect: () => ({ height }) },
      addEventListener() {}
    },
    requestAnimationFrame: fn => fn(),
    ResizeObserver: class { constructor(fn) { resize = fn; } observe() {} }
  };
  vm.runInNewContext(src, context);
  return { sent, events, parent, classes, resize: () => resize?.(), setHeight: v => { height = v; } };
}
assert.equal(harness(false, true).sent.length, 0);
assert.equal(harness(true, false).sent.length, 0);
const h = harness(true, true);
assert.equal(h.sent[0].data.height, 900);
assert.equal(h.sent[0].origin, 'https://gustybear.github.io');
h.resize();
assert.equal(h.sent.length, 1);
h.setHeight(650); h.resize();
assert.equal(h.sent[1].data.height, 650, 'reports content shrinking as well as growing');
h.events.message({source:{},origin:'https://gustybear.github.io',data:{type:'ece260-lab-measure'}});
assert.equal(h.sent.length, 2);
h.events.message({source:h.parent,origin:'https://unrelated.example',data:{type:'ece260-lab-measure'}});
assert.equal(h.sent.length, 2);
h.events.message({source:h.parent,origin:'https://gustybear.github.io',data:{type:'ece260-lab-measure'}});
assert.equal(h.sent.length, 3);
console.log('PASS: embed activation, content growth/shrink, deduplication, and parent-origin handshake.');
