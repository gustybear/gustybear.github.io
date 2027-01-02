'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const P = require('../../static/ece260-lab/processor-model.js');
let checks = 0;
function eq(actual, expected, message) { assert.deepEqual(actual, expected, message); checks++; }
function rejects(fn, pattern) { assert.throws(fn, pattern); checks++; }
function run(program, state = P.createState(), limit = 5000) {
  while (!state.halted && state.steps < limit) state = P.step(state, program.instructions);
  return state;
}
function compiled(source, expected) {
  const program = P.compile(source), result = run(program);
  eq(result.error, null, 'compiled program has no runtime error');
  eq(result.halted, true, 'compiled program reaches HALT');
  eq(result.output, expected, 'program output');
  eq(program.sourceMap.length, program.instructions.length, 'one source map entry per instruction');
  assert.ok(program.sourceMap.every(n => Number.isInteger(n) && n >= 1 && n <= source.split('\n').length)); checks++;
  return { program, result };
}

// Every pair of byte operands: compare against unbounded mathematical arithmetic.
for (const op of ['ADD', 'SUB', 'CMP']) {
  const instruction = P.assemble(`${op} R0, R1\nHALT`).instructions;
  for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) {
    const before = P.createState(); before.registers[0] = a; before.registers[1] = b;
    const actual = P.step(before, instruction);
    const full = op === 'ADD' ? a + b : a - b;
    const encoded = (full + 256) % 256;
    const sa = (a ^ 128) - 128, sb = (b ^ 128) - 128;
    const sf = op === 'ADD' ? sa + sb : sa - sb;
    eq(actual.registers[0], op === 'CMP' ? a : encoded, `${op} result`);
    eq(actual.flags, { z: +(encoded === 0), c: op === 'ADD' ? +(full > 255) : +(full >= 0),
      n: +(encoded >= 128), v: +(sf < -128 || sf > 127) }, `${op} flags`);
    eq(actual.registers[1], b, 'second operand is preserved');
    eq(before.registers[0], a, 'input state is not mutated');
  }
}

// Logic and flags, including carry/overflow clearing.
for (const op of ['AND', 'OR', 'XOR']) {
  const instructions = P.assemble(`${op} R0, R1\nHALT`).instructions;
  for (const a of [0, 1, 15, 85, 127, 128, 170, 255]) for (const b of [0, 1, 15, 85, 127, 128, 170, 255]) {
    const state = P.createState(); state.registers[0] = a; state.registers[1] = b; state.flags.c = state.flags.v = 1;
    const next = P.step(state, instructions), expected = op === 'AND' ? a & b : op === 'OR' ? a | b : a ^ b;
    eq(next.registers[0], expected);
    eq(next.flags, { z: +(expected === 0), c: 0, n: +(expected >= 128), v: 0 });
  }
}

// Branch truth tables use unsigned comparison; exercise both paths at boundaries.
const comparisons = { BEQ:(a,b)=>a===b, BNE:(a,b)=>a!==b, BLT:(a,b)=>a<b,
  BLE:(a,b)=>a<=b, BGT:(a,b)=>a>b, BGE:(a,b)=>a>=b };
for (const [op, compare] of Object.entries(comparisons)) {
  const program = P.assemble(`CMP R0, R1\n${op} yes\nLDI R2, 0\nHALT\nyes: LDI R2, 1\nHALT`);
  for (const a of [0, 1, 127, 128, 254, 255]) for (const b of [0, 1, 127, 128, 254, 255]) {
    const initial = P.createState(); initial.registers[0] = a; initial.registers[1] = b;
    const afterCMP = P.step(initial, program.instructions), afterBranch = P.step(afterCMP, program.instructions);
    eq(afterBranch.last.branchTaken, compare(a,b), op + ' branch trace');
    eq(run(program, initial).registers[2], +compare(a,b), op + ' output');
  }
}
const memory = P.assemble('LDI R3, 0xff\nSTORE [15], R3\nLOAD R2, [15]\nMOV R1, R2\nOUT R1\nHALT');
let state = P.createState();
state.flags = {z:1,c:1,n:1,v:1};
for (let i = 0; i < 4; i++) {
  const before = state;
  state = P.step(state, memory.instructions);
  eq(state.flags, {z:1,c:1,n:1,v:1}, 'data moves preserve flags');
  if (i === 1) { eq(state.last.memoryWrite, 15); eq(before.memory[15], 0); }
  if (i === 2) { eq(state.last.memoryRead, 15); eq(state.last.writes, [2]); }
}
state = run(memory, state);
eq(state.output, [255]); eq(state.memory[15],255); eq(state.steps,6); eq(state.halted,true);
const stopped = P.step(state, memory.instructions); eq(stopped.steps,6); eq(stopped.pc,state.pc);
stopped.registers[0]=99; stopped.memory[0]=99; stopped.output[0]=99; stopped.flags.z=0;
eq(state.registers[0],0); eq(state.memory[0],0); eq(state.output,[255]); eq(state.flags.z,1);
let invalid = P.step(P.createState(), []); eq(invalid.halted,true); assert.match(invalid.error,/outside the program/); checks++;
invalid = P.step(P.createState(), [{op:'LOAD',args:[0,16],text:'LOAD R0, [16]'}]); eq(invalid.halted,true); assert.match(invalid.error,/outside 0–15/); checks++;
const fallthrough=P.assemble('LDI R0, 1'); invalid=run(fallthrough); assert.match(invalid.error,/Add HALT/); checks++;
const infinite=P.assemble('again: OUT R0\nJMP again'); state=run(infinite,P.createState(),100); eq(state.steps,100); eq(state.halted,false); eq(state.output.length,32);

// Real compilation: loops, branches, precedence and eight-bit wrapping.
const sum=compiled('let n = 5;\nlet sum = 0;\nwhile (n > 0) {\n  sum = sum + n;\n  n = n - 1;\n}\nprint(sum);',[15]);
eq(sum.program.variables,[{name:'n',address:0},{name:'sum',address:1}]); eq(sum.result.memory.slice(0,2),[0,15]);
eq(sum.result.steps,76); eq(sum.program.sourceMap.slice(0,4),[1,1,2,2]);
compiled('let n=3; while(n>0){print(n);n=n-1;}print(n);',[3,2,1,0]);
compiled('let value=250;value=value+10;print(value);',[4]);
compiled('let value=0;value=value-1;print(value);',[255]);
compiled('let x=10;let y=3;let z=1;print(x-(y+z));print((x-y)-(z+2));',[6,4]);
compiled('let x=0x80; if(x>127){print(1);}else{print(2);} if(x<127){print(3);}else{print(4);}',[1,4]);
compiled('let i=0;let j=0;while(i<2){j=0;while(j<2){print(i+j);j=j+1;}i=i+1;}',[0,1,1,2]);
compiled('// comment\nlet x=1; // comment\nprint(x+2-1);',[2]);
compiled('print(5);',[5]);
for (const op of ['==','!=','<','<=','>','>=']) for (const [a,b] of [[0,0],[0,1],[255,128],[128,255]]) {
  const compare={'==':(a,b)=>a===b,'!=':(a,b)=>a!==b,'<':(a,b)=>a<b,'<=':(a,b)=>a<=b,'>':(a,b)=>a>b,'>=':(a,b)=>a>=b}[op];
  compiled(`if(${a}${op}${b}){print(1);}else{print(0);}`,[+compare(a,b)]);
}
function balanced(depth) { return depth ? `(${balanced(depth-1)}+${balanced(depth-1)})` : '1'; }
compiled(`print(${balanced(3)});`,[8]);
rejects(()=>P.compile(`print(${balanced(4)});`),/temporary registers/);

// User mistakes fail predictably and identify a line rather than executing JS.
rejects(()=>P.compile('let x=1;\ny=2;'),/Line 2:.*not been declared/);
rejects(()=>P.compile('let x=x+1;'),/not been declared/);
rejects(()=>P.compile('let x=1;let x=2;'),/already declared/);
rejects(()=>P.compile('while(1>0){let x=1;}'),/top level/);
rejects(()=>P.compile('let x=256;'),/between 0 and 255/);
rejects(()=>P.compile('let x=-1;'),/Expected a value/);
rejects(()=>P.compile('print(2*3);'),/Unsupported character/);
rejects(()=>P.compile('print(1)'),/Expected ';'/);
rejects(()=>P.compile('if(1){print(2);}'),/Use a comparison/);
rejects(()=>P.compile('if(1==1){print(2);'),/Expected '}'/);
rejects(()=>P.compile('let while=1;'),/variable name/);
rejects(()=>P.compile(''),/small program/);
rejects(()=>P.compile('x'.repeat(6001)),/too long/);
rejects(()=>P.compile(Array.from({length:17},(_,i)=>`let a${i}=0;`).join('')),/at most 16 variables/);
const sixteen = compiled(Array.from({length:16},(_,i)=>`let a${i}=${i};`).join('')+'print(a15);',[15]);
eq(sixteen.program.variables.length,16);
rejects(()=>P.compile('if(1==1){'.repeat(9)+'print(1);'+'}'.repeat(9)),/nested at most 8/);
rejects(()=>P.compile('print('+'('.repeat(9)+'1'+')'.repeat(9)+');'),/nested at most 8/);
rejects(()=>P.compile('print(1);'.repeat(256)),/more than 512 instructions/);
rejects(()=>P.assemble('LDI R4, 0'),/R0 through R3/);
rejects(()=>P.assemble('LOAD R0, [16]'),/between 0 and 15/);
rejects(()=>P.assemble('LDI R0, 256'),/between 0 and 255/);
rejects(()=>P.assemble('JMP missing\nHALT'),/Unknown label/);
rejects(()=>P.assemble('JMP end\nHALT\nend:'),/not past the program/);
rejects(()=>P.assemble('start: HALT\nSTART: HALT'),/Duplicate label/);
rejects(()=>P.assemble('ADD R0 R1'),/needs 2 operands/);
rejects(()=>P.assemble('OUT R0, R1'),/needs 1 operand/);
rejects(()=>P.assemble('HALT R0'),/needs 0 operands/);
rejects(()=>P.assemble('CALL window.alert'),/Unknown instruction/);
rejects(()=>P.assemble('HALT\n'.repeat(513)),/at most 512 instructions/);
rejects(()=>P.assemble(' '.repeat(16001)),/at most 16000 characters/);
const longCompiled=P.compile('print('+Array(250).fill('1').join('+')+');');
assert.ok(longCompiled.assembly.length>6000); checks++;
const roundTrip=P.assemble(longCompiled.assembly);
eq(roundTrip.instructions.length,longCompiled.instructions.length);
eq(run(roundTrip).output,run(longCompiled).output);
eq(run(roundTrip).output,[250]);
const labelCase=P.assemble('jmp END ; comment\nldi r0, 5\nend: HALT');eq(labelCase.instructions[0].args,[2]); eq(run(labelCase).registers[0],0);
eq(P.assemble('HALT').sourceMap,[]);

const browser={}; vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../static/ece260-lab/processor-model.js'),'utf8'),browser);
eq(typeof browser.ProcessorModel.compile,'function'); eq(typeof browser.ProcessorModel.step,'function');
console.log(`PASS: ${checks.toLocaleString('en-US')} Tiny8 checks; all 196,608 arithmetic/CMP operand pairs, branches, compiler programs/errors, source maps, memory isolation, and browser exports.`);
