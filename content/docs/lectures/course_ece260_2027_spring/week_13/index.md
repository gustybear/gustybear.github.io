---
draft: false
title: 'Week 13: Programmable processors, ISA and datapath/control'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 13 — Programmable processors, ISA and datapath/control.
tags:
- teaching
- ece260
- lecture notes
weight: 13
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Apr 5, 7, 9 | Theme:** An instruction is a programmable contract for an RTL machine.

**Outcomes:** Distinguish ISA, datapath and microarchitecture; trace arithmetic, load/store and branch; derive control signals; understand memory-mapped I/O and accelerator coordination. Core uses a teaching subset of RV32I, not a complete compatible machine.

## Monday Apr 5 — ISA as an abstraction


A hardwired controller computes one specific algorithm. A CPU fetches instructions and selects a new operation each instruction. ISA defines observable registers, operations, encoding, memory and exceptions; implementation may use single-cycle, multicycle, pipelined or OoO microarchitecture. RV32I has 32 32-bit integer registers x0–x31; x0 always zero, plus PC [9]. Regular instructions are 32 bits, PC advances by 4 bytes unless control flow changes. Use a minimal subset ADD, SUB, ADDI, LW, SW, BEQ, for learning. Full ISA includes more instructions, traps, etc.; no conformance claim.

R-type ADD x5,x1,x2: opcode and function fields identify operation, rs1/rs2 read, rd write. I-type ADDI has signed 12-bit immediate; LW address=rs1+sign-extended offset. S-type SW uses base+offset; source data rs2, no destination WB. BEQ uses PC plus encoded sign-extended branch offset if equal (target base is current instruction PC). Do not confuse byte addresses with word indices. Assume naturally aligned 32-bit word addresses in examples.

**Board trace:** x1=10, x2=3, memory word at address 100=40, x10=100.
| Instruction | Outcome |
|---|---|
| ADD x5,x1,x2 | x5=13 |
| SUB x6,x5,x2 | x6=10 |
| ADDI x7,x6,-2 | x7=8 |
| LW x8,0(x10) | x8=40 |
| SW x7,4(x10) | memory[104]=8 |
| BEQ x6,x1,target | taken |
Instruction-level simulation says what happens, not how many cycles.

## Wednesday Apr 7 — Single-cycle datapath and controller design

```text
PC → instruction memory → decode → register file read rs1/rs2
 ↓                               ↓                 ↓
PC+4        imm generator → ALU operand mux → ALU result → data memory
  \                      branch decision              \       /
   → next-PC mux ← PC+branch offset                    WB mux → rd
```
Register file reads two operands; writes rd on edge when RegWrite, except x0. Separate instruction/data ports (Harvard-like physical paths) avoid simultaneous access conflict in this teaching machine. Unified-programmer-visible memory can still use split caches/ports. 
Control table:
| Instr | ALUSrc | ALUOp | MemRead | MemWrite | RegWrite | Result | Branch |
|---|---:|---|---:|---:|---:|---|---:|
| ADD | 0 | ADD | 0 | 0 | 1 | ALU | 0 |
| SUB | 0 | SUB | 0 | 0 | 1 | ALU | 0 |
| ADDI | 1 | ADD | 0 | 0 | 1 | ALU | 0 |
| LW | 1 | ADD | 1 | 0 | 1 | MEM | 0 |
| SW | 1 | ADD | 0 | 1 | 0 | — | 0 |
| BEQ | 0 | EQ or SUB | 0 | 0 | 0 | — | 1 |
ALUSrc 1 means immediate. PCNext = (Branch && equal) ? PC+immB : PC+4. For illegal instructions in teaching core suppress writes and signal trap/error; don't silently execute as valid. For a real synchronous-read memory block a single-cycle architecture with combinational read may not map directly; use a multicycle FSM or pipeline stages.

**Board path:** illustrative delays PC C-Q .4 + IM 2 + decode/RF 1.5 + operand mux .3 + ALU 1.2 + DM 2.5 + WB mux .3 + setup .3 =8.5ns, f≈117.6MHz. Sum assumes serialized critical path and simplified delays, not actual STA. All instructions share that clock budget even if their own paths are shorter.

## Friday Apr 9 — Multicycle controller and accelerators as peripherals


Multicycle machine can reuse a single ALU for PC+4, effective address and arithmetic. Intermediate registers IR, A/B, ALUOut, MDR hold results as needed. Example LW: IF(fetch/latch IR, increment PC)→ID(read registers/imm)→EX(address)→MEM(read)→WB(update rd). Different instructions need different state paths (SW no WB). CPI varies; shorter clock may compensate extra cycles. Pipelining overlaps different instructions next week.

Memory-mapped I/O example (hypothetical interface): BASE+0 control start, +4 status busy/result-valid, +8..+0x24 operands, +0x28 result. CPU writes four pairs, writes start only if ready; accelerator latches operands, computes, raises valid; CPU reads result, acknowledges valid per spec. Define word alignment, write enables, reset, illegal addresses and read side effects. No particular bus standard is assumed. An accelerator has datapath+controller, like earlier FSMs; a CPU orchestrates it.

**AI exercise:** ask for a decode table for subset; independently verify each instruction with reference trace including negative immediate, BEQ untaken, x0 writes and SW should never modify register file. Construct counterexample to ambiguous decode. Use RISC-V spec [9] rather than accepting invented instruction encodings.
**Suggested practice:** block-level datapath/control trace or simulate a tiny provided teaching CPU; compare architectural state after each instruction against golden model. CPU full RTL project optional, not required.
**Extension:** pipeline, CSR/exceptions, interrupts, address translation and full RISC-V compliance belong mainly to ECE 361 or architecture courses.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
