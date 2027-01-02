/* Tiny8: an instruction-level teaching CPU and a deliberately small compiler.
 * Four 8-bit registers, sixteen data bytes, unsigned comparisons, separate code.
 * This is a custom teaching ISA, not a RISC-V or Arm implementation.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ProcessorModel = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LIMITS = Object.freeze({ source: 6000, assemblySource: 16000, instructions: 512, variables: 16, nesting: 8 });
  const OPS = Object.freeze({ LDI: 2, LOAD: 2, STORE: 2, MOV: 2, ADD: 2, SUB: 2,
    AND: 2, OR: 2, XOR: 2, CMP: 2, JMP: 1, BEQ: 1, BNE: 1,
    BLT: 1, BLE: 1, BGT: 1, BGE: 1, OUT: 1, HALT: 0 });
  const branches = new Set(['JMP', 'BEQ', 'BNE', 'BLT', 'BLE', 'BGT', 'BGE']);
  const fail = (line, message) => { throw new Error(`Line ${line}: ${message}`); };
  const signed = n => n >= 128 ? n - 256 : n;
  const byte = n => ((n % 256) + 256) % 256;

  function checkedSource(source, maximum = LIMITS.source) {
    if (typeof source !== 'string') throw new TypeError('Program must be text.');
    if (source.length > maximum) fail(1, `Program is too long; use at most ${maximum} characters.`);
    return source.replace(/\r\n?/g, '\n');
  }
  function numberToken(token, line, maximum, what) {
    if (!/^(?:0x[0-9a-f]+|[0-9]+)$/i.test(token)) fail(line, `Expected ${what}.`);
    const value = Number(token);
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum)
      fail(line, `${what} must be between 0 and ${maximum}.`);
    return value;
  }
  function reg(token, line) {
    const m = /^R([0-3])$/i.exec(token);
    if (!m) fail(line, 'Use a register from R0 through R3.');
    return Number(m[1]);
  }
  function address(token, line) {
    const m = /^\[\s*(0x[0-9a-f]+|[0-9]+)\s*\]$/i.exec(token);
    if (!m) fail(line, 'A memory address must use brackets, for example [3].');
    return numberToken(m[1], line, 15, 'Memory address');
  }

  function parseAssembly(source) {
    const labels = new Map(), pending = [];
    source.split('\n').forEach((raw, index) => {
      const line = index + 1;
      let text = raw.replace(/(?:;|\/\/).*$/, '').trim();
      if (!text) return;
      // Labels are case-insensitive, just like instruction mnemonics.
      while (/^[A-Za-z_][A-Za-z0-9_]*\s*:/.test(text)) {
        const match = /^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*/.exec(text);
        const name = match[1].toUpperCase();
        if (labels.has(name)) fail(line, `Duplicate label '${match[1]}'.`);
        labels.set(name, pending.length);
        text = text.slice(match[0].length);
      }
      if (!text) return;
      const m = /^([A-Za-z]+)(?:\s+(.*))?$/.exec(text);
      if (!m) fail(line, 'Expected an instruction, optionally preceded by a label.');
      const op = m[1].toUpperCase();
      if (!Object.hasOwn(OPS, op)) fail(line, `Unknown instruction '${m[1]}'.`);
      const args = m[2] === undefined ? [] : m[2].split(',').map(x => x.trim());
      if (args.length !== OPS[op] || args.some(x => !x))
        fail(line, `${op} needs ${OPS[op]} operand${OPS[op] === 1 ? '' : 's'}, separated by commas.`);
      pending.push({ op, args, line, text: op + (args.length ? ' ' + args.join(', ') : '') });
      if (pending.length > LIMITS.instructions) fail(line, `Use at most ${LIMITS.instructions} instructions.`);
    });
    if (!pending.length) fail(1, 'Write at least one instruction. Try HALT.');
    const instructions = pending.map(ins => {
      const { op, args, line } = ins;
      let values;
      if (op === 'HALT') values = [];
      else if (op === 'OUT') values = [reg(args[0], line)];
      else if (branches.has(op)) {
        const name = args[0].toUpperCase();
        let target;
        if (labels.has(name)) target = labels.get(name);
        else if (/^(?:0x[0-9a-f]+|[0-9]+)$/i.test(args[0]))
          target = numberToken(args[0], line, LIMITS.instructions - 1, 'Instruction address');
        else fail(line, `Unknown label '${args[0]}'.`);
        if (target >= pending.length) fail(line, 'Branch target must point to an instruction, not past the program.');
        values = [target];
      } else if (op === 'LDI') values = [reg(args[0], line), numberToken(args[1], line, 255, 'Immediate value')];
      else if (op === 'LOAD') values = [reg(args[0], line), address(args[1], line)];
      else if (op === 'STORE') values = [address(args[0], line), reg(args[1], line)];
      else values = [reg(args[0], line), reg(args[1], line)];
      return { ...ins, args: values };
    });
    return { assembly: source, instructions, variables: [], sourceMap: [] };
  }

  function assemble(source) { return parseAssembly(checkedSource(source, LIMITS.assemblySource)); }

  function createState() {
    return { pc: 0, registers: [0, 0, 0, 0], memory: Array(16).fill(0),
      flags: { z: 0, c: 0, n: 0, v: 0 }, output: [], halted: false,
      steps: 0, last: null, error: null };
  }
  function copyState(state) {
    return { ...state, registers: [...state.registers], memory: [...state.memory],
      flags: { ...state.flags }, output: [...state.output], last: state.last ? {
        ...state.last, reads: [...state.last.reads], writes: [...state.last.writes]
      } : null };
  }
  function aluFlags(a, b, op, result) {
    if (op === 'ADD') {
      const full = signed(a) + signed(b);
      return { z: +(result === 0), c: +(a + b > 255), n: +(result >= 128), v: +(full < -128 || full > 127) };
    }
    if (op === 'SUB' || op === 'CMP') {
      const full = signed(a) - signed(b);
      return { z: +(result === 0), c: +(a >= b), n: +(result >= 128), v: +(full < -128 || full > 127) };
    }
    return { z: +(result === 0), c: 0, n: +(result >= 128), v: 0 };
  }
  function step(state, instructions) {
    const next = copyState(state);
    if (next.halted) return next;
    if (!Array.isArray(instructions) || !Number.isInteger(next.pc) || next.pc < 0 || next.pc >= instructions.length) {
      next.error = `PC ${next.pc} is outside the program. Add HALT or fix the branch target.`;
      next.halted = true;
      return next;
    }
    const ins = instructions[next.pc];
    const last = { pc: next.pc, op: ins.op, text: ins.text, reads: [], writes: [],
      memoryRead: null, memoryWrite: null, branchTaken: null, description: '' };
    const [x, y] = ins.args;
    const read = r => {
      if (!Number.isInteger(r) || r < 0 || r > 3) throw new Error('Register index is outside R0–R3.');
      if (!last.reads.includes(r)) last.reads.push(r);
      return next.registers[r];
    };
    const write = (r, value) => {
      if (!Number.isInteger(r) || r < 0 || r > 3) throw new Error('Register index is outside R0–R3.');
      last.writes.push(r);
      next.registers[r] = byte(value);
    };
    const memoryAddress = a => {
      if (!Number.isInteger(a) || a < 0 || a > 15) throw new Error('Memory address is outside 0–15.');
      return a;
    };
    try {
      next.pc += 1;
      if (ins.op === 'LDI') {
        if (!Number.isInteger(y) || y < 0 || y > 255) throw new Error('Immediate value is outside 0–255.');
        write(x, y); last.description = `Load constant ${y} into R${x}.`;
      } else if (ins.op === 'LOAD') {
        memoryAddress(y); write(x, next.memory[y]); last.memoryRead = y;
        last.description = `Read memory[${y}] = ${next.memory[y]} into R${x}.`;
      } else if (ins.op === 'STORE') {
        memoryAddress(x); const value = read(y); next.memory[x] = value; last.memoryWrite = x;
        last.description = `Write R${y} = ${value} into memory[${x}].`;
      } else if (ins.op === 'MOV') {
        const value = read(y); write(x, value); last.description = `Copy R${y} = ${value} into R${x}.`;
      } else if (['ADD', 'SUB', 'AND', 'OR', 'XOR', 'CMP'].includes(ins.op)) {
        const a = read(x), b = read(y), op = ins.op;
        const full = op === 'ADD' ? a + b : op === 'SUB' || op === 'CMP' ? a - b :
          op === 'AND' ? a & b : op === 'OR' ? a | b : a ^ b;
        const result = byte(full);
        next.flags = aluFlags(a, b, op, result);
        if (op !== 'CMP') write(x, result);
        last.description = op === 'CMP' ? `Compare unsigned ${a} with ${b}; update flags without changing registers.` :
          `${op}: ${a} and ${b} produce ${result} in R${x}${full !== result ? ' after eight-bit wraparound' : ''}.`;
      } else if (branches.has(ins.op)) {
        const f = next.flags;
        const take = ins.op === 'JMP' || (ins.op === 'BEQ' && f.z === 1) ||
          (ins.op === 'BNE' && f.z === 0) || (ins.op === 'BLT' && f.c === 0) ||
          (ins.op === 'BLE' && (f.c === 0 || f.z === 1)) ||
          (ins.op === 'BGT' && f.c === 1 && f.z === 0) || (ins.op === 'BGE' && f.c === 1);
        if (!Number.isInteger(x) || x < 0 || x >= instructions.length) throw new Error('Branch target is outside the program.');
        last.branchTaken = take;
        if (take) next.pc = x;
        last.description = `${ins.op} ${take ? 'taken' : 'not taken'}; next PC is ${next.pc}.`;
      } else if (ins.op === 'OUT') {
        const value = read(x); next.output.push(value); next.output = next.output.slice(-32);
        last.description = `Send R${x} = ${value} to the output display.`;
      } else if (ins.op === 'HALT') {
        next.halted = true;
        last.description = 'HALT stops execution. Restart to run the program again.';
      } else throw new Error(`Unknown instruction '${ins.op}'.`);
      next.steps += 1;
      next.last = last;
      next.error = null;
    } catch (error) {
      next.pc = last.pc;
      next.error = `Instruction ${last.pc}: ${error.message}`;
      next.halted = true;
      next.last = { ...last, description: next.error };
    }
    return next;
  }

  function tokenize(source) {
    const tokens = [];
    let pos = 0, line = 1;
    while (pos < source.length) {
      const c = source[pos];
      if (c === '\n') { line += 1; pos += 1; continue; }
      if (/\s/.test(c)) { pos += 1; continue; }
      if (source.slice(pos, pos + 2) === '//') {
        while (pos < source.length && source[pos] !== '\n') pos += 1;
        continue;
      }
      const rest = source.slice(pos);
      const num = /^(?:0x[0-9a-f]+|[0-9]+)/i.exec(rest);
      if (num) { tokens.push({ kind: 'number', value: num[0], line }); pos += num[0].length; continue; }
      const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
      if (id) { tokens.push({ kind: 'id', value: id[0], line }); pos += id[0].length; continue; }
      const pair = rest.slice(0, 2);
      if (['==', '!=', '<=', '>='].includes(pair)) { tokens.push({ kind: 'symbol', value: pair, line }); pos += 2; continue; }
      if ('=+-();{}<>'.includes(c)) { tokens.push({ kind: 'symbol', value: c, line }); pos += 1; continue; }
      fail(line, `Unsupported character '${c}'. Use variables, +, −, comparisons, and statements from the guide.`);
    }
    tokens.push({ kind: 'eof', value: '', line });
    return tokens;
  }

  function compile(source) {
    source = checkedSource(source);
    const tokens = tokenize(source), variables = [], symbols = new Map();
    const reserved = new Set(['let', 'while', 'if', 'else', 'print']);
    let position = 0;
    const peek = () => tokens[position];
    const accept = value => { if (peek().value === value) { position += 1; return true; } return false; };
    const expect = value => { const t = peek(); if (!accept(value)) fail(t.line, `Expected '${value}'${t.kind === 'eof' ? ' before the end of the program' : `, found '${t.value}'`}.`); return t; };
    const identifier = () => {
      const t = peek();
      if (t.kind !== 'id' || reserved.has(t.value)) fail(t.line, 'Expected a variable name.');
      position += 1; return t;
    };
    function primary(depth) {
      if (depth > LIMITS.nesting) fail(peek().line, `Parentheses may be nested at most ${LIMITS.nesting} levels.`);
      const t = peek();
      if (accept('(')) { const e = expression(depth + 1); expect(')'); return e; }
      if (t.kind === 'number') { position += 1; return { kind: 'number', value: numberToken(t.value, t.line, 255, 'Literal'), line: t.line }; }
      if (t.kind === 'id' && !reserved.has(t.value)) {
        position += 1;
        if (!symbols.has(t.value)) fail(t.line, `Variable '${t.value}' has not been declared. Use let first.`);
        return { kind: 'variable', name: t.value, address: symbols.get(t.value), line: t.line };
      }
      fail(t.line, 'Expected a value, a declared variable, or a parenthesized expression.');
    }
    function expression(depth = 0) {
      let left = primary(depth), operators = 0;
      while (peek().value === '+' || peek().value === '-') {
        const op = tokens[position++];
        if (++operators > 255) fail(op.line, 'This expression is too long. Split it into smaller assignments.');
        left = { kind: 'binary', op: op.value, left, right: primary(depth), line: op.line };
      }
      return left;
    }
    function condition() {
      expect('('); const left = expression(), op = peek();
      if (!['==', '!=', '<', '<=', '>', '>='].includes(op.value)) fail(op.line, 'Use a comparison: ==, !=, <, <=, >, or >=.');
      position += 1; const right = expression(); expect(')');
      return { left, right, op: op.value, line: op.line };
    }
    function block(depth) {
      if (depth > LIMITS.nesting) fail(peek().line, `Blocks may be nested at most ${LIMITS.nesting} levels.`);
      expect('{'); const statements = [];
      while (peek().value !== '}') {
        if (peek().kind === 'eof') fail(peek().line, "Expected '}' before the end of the program.");
        statements.push(statement(depth));
      }
      expect('}'); return statements;
    }
    function statement(depth) {
      const t = peek();
      if (accept('let')) {
        if (depth !== 0) fail(t.line, 'Declare variables with let at the top level, outside if and while blocks.');
        const name = identifier();
        if (symbols.has(name.value)) fail(name.line, `Variable '${name.value}' is already declared.`);
        if (variables.length >= LIMITS.variables) fail(name.line, 'Tiny8 has space for at most 16 variables.');
        expect('='); const value = expression(); expect(';');
        const address = variables.length;
        symbols.set(name.value, address); variables.push({ name: name.value, address });
        return { kind: 'assignment', address, value, line: t.line };
      }
      if (accept('while')) { const test = condition(); return { kind: 'while', test, body: block(depth + 1), line: t.line }; }
      if (accept('if')) {
        const test = condition(), yes = block(depth + 1), no = accept('else') ? block(depth + 1) : [];
        return { kind: 'if', test, yes, no, line: t.line };
      }
      if (accept('print')) { expect('('); const value = expression(); expect(')'); expect(';'); return { kind: 'print', value, line: t.line }; }
      const name = identifier();
      if (!symbols.has(name.value)) fail(name.line, `Variable '${name.value}' has not been declared. Use let first.`);
      expect('='); const value = expression(); expect(';');
      return { kind: 'assignment', address: symbols.get(name.value), value, line: t.line };
    }
    const statements = [];
    while (peek().kind !== 'eof') statements.push(statement(0));
    if (!statements.length) fail(1, 'Write a small program first. Try print(5);');
    const lines = [], sourceMap = [];
    let labelCounter = 0;
    const label = () => `L${labelCounter++}`;
    const mark = name => lines.push(name + ':');
    const emit = (text, line) => {
      lines.push('  ' + text); sourceMap.push(line);
      if (sourceMap.length > LIMITS.instructions) fail(line, 'This program compiles to more than 512 instructions. Shorten it.');
    };
    // Sethi-Ullman ordering keeps simple expressions in four real registers.
    function need(node) {
      if (node.kind !== 'binary') return 1;
      const l = need(node.left), r = need(node.right);
      return l === r ? l + 1 : Math.max(l, r);
    }
    function emitExpression(node, available) {
      if (need(node) > available.length)
        fail(node.line, 'This expression needs too many temporary registers. Split it into smaller assignments.');
      const dst = available[0];
      if (node.kind === 'number') { emit(`LDI R${dst}, ${node.value}`, node.line); return dst; }
      if (node.kind === 'variable') { emit(`LOAD R${dst}, [${node.address}]`, node.line); return dst; }
      const leftFirst = need(node.left) >= need(node.right);
      const first = leftFirst ? node.left : node.right;
      const second = leftFirst ? node.right : node.left;
      const a = emitExpression(first, available);
      const b = emitExpression(second, available.slice(1));
      if (leftFirst) emit(`${node.op === '+' ? 'ADD' : 'SUB'} R${a}, R${b}`, node.line);
      else {
        emit(`${node.op === '+' ? 'ADD' : 'SUB'} R${b}, R${a}`, node.line);
        emit(`MOV R${a}, R${b}`, node.line);
      }
      return a;
    }
    function branchIfFalse(test, target) {
      // Choose evaluation order without changing the meaning of subtraction/CMP.
      const leftFirst = need(test.left) >= need(test.right);
      const first = emitExpression(leftFirst ? test.left : test.right, [0, 1, 2, 3]);
      const second = emitExpression(leftFirst ? test.right : test.left, [1, 2, 3]);
      emit(`CMP R${leftFirst ? first : second}, R${leftFirst ? second : first}`, test.line);
      const opposite = { '==': 'BNE', '!=': 'BEQ', '<': 'BGE', '<=': 'BGT', '>': 'BLE', '>=': 'BLT' };
      emit(`${opposite[test.op]} ${target}`, test.line);
    }
    function emitStatements(list) {
      list.forEach(node => {
        if (node.kind === 'assignment') {
          const r = emitExpression(node.value, [0, 1, 2, 3]);
          emit(`STORE [${node.address}], R${r}`, node.line);
        } else if (node.kind === 'print') {
          const r = emitExpression(node.value, [0, 1, 2, 3]); emit(`OUT R${r}`, node.line);
        } else if (node.kind === 'while') {
          const begin = label(), end = label(); mark(begin); branchIfFalse(node.test, end);
          emitStatements(node.body); emit(`JMP ${begin}`, node.line); mark(end);
        } else {
          const otherwise = label(), end = label(); branchIfFalse(node.test, otherwise);
          emitStatements(node.yes);
          if (node.no.length) { emit(`JMP ${end}`, node.line); mark(otherwise); emitStatements(node.no); mark(end); }
          else mark(otherwise);
        }
      });
    }
    emitStatements(statements);
    emit('HALT', tokens[tokens.length - 1].line);
    const assembly = lines.join('\n');
    const output = parseAssembly(assembly);
    return { assembly, instructions: output.instructions, variables, sourceMap };
  }

  return Object.freeze({ LIMITS, compile, assemble, createState, step });
}));
