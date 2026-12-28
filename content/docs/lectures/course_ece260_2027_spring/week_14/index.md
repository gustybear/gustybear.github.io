---
draft: false
title: 'Week 14: Pipelined RISC and hazards'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 14 — Pipelined RISC and hazards.
tags:
- teaching
- ece260
- lecture notes
weight: 14
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Apr 12, 14, 16 | Theme:** Overlap work without changing architectural behavior.

**Outcomes:** Draw a five-stage pipeline and cycle chart; distinguish structural/data/control hazards; design forwarding/stall/flush control; compute CPI and branch prediction costs.

## Monday Apr 12 — The five-stage pipeline


Split instruction into IF(fetch), ID(decode/register reads), EX(ALU/branch in model), MEM(data access), WB(register write). Pipeline registers IF/ID, ID/EX, EX/MEM, MEM/WB hold data, destination register, PC and relevant control/valid. Registers advance simultaneously at clock edges. Even SW and branch flow through a pipeline (many stages unused); valid bits and write controls prevent unintended updates.
```text
         1  2  3  4  5  6  7
ADD      IF ID EX ME WB
SUB         IF ID EX ME WB
AND            IF ID EX ME WB
```
For N independent instructions and K=5 stages ideal cycles N+4; steady CPI→1, not latency 1 cycle. If unpipelined clock is 10ns and balanced stages 2ns+0.4ns overhead, pipeline period 2.4ns, latency 12ns vs 10ns, throughput ~416.7M instructions/s vs 100M/s. For N=20, 24×2.4=57.6ns vs 200ns, speedup ~3.47. Different memory delays, branch/hazards change results. CPU execution time=instruction count×CPI×clock period; do not optimize one metric at expense of others blindly.

Structural hazards arise when simultaneous operations need a resource (single instruction/data memory port). Separate ports or caches, or stall arbitration. A pipelined multiply may have latency 3 cycles but II=1. Distinguish latency (waiting for a result) from capacity. 
**Board:** If data memory stalls 2 extra cycles on 10% of instructions without overlap, additional CPI=.2. Real caches and OoO overlap alter arithmetic.

## Wednesday Apr 14 — RAW hazards, bypass and stall logic


RAW (read-after-write) true dependence: ADD x5,x1,x2 then SUB x6,x5,x3. Without forwarding SUB's reg read may be old. Bypass from EX/MEM result to ALU input if destination matches rs and RegWrite=1 and rd≠0, or MEM/WB result; prioritize latest matching producer (EX/MEM) when valid and data available. Include store-data and branch operand cases in a real design. Forwarding doesn't change program order, just where value is obtained.
```text
ADD x5     IF ID EX ME WB
SUB x6,x5     IF ID EX ME WB
                       ↑ prior ADD result forwarded into SUB EX
```
Load produces data at end of MEM in conventional model; next EX needs it during same cycle, too soon. Insert bubble: freeze PC and IF/ID; inject invalid into ID/EX; older load proceeds. 
| Instr / cycle | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| LW x5,0(x1) | IF | ID | EX | MEM | WB | | |
| ADD x6,x5,x2 | | IF | ID | ID(stall) | EX | MEM | WB |
| Independent following | | | IF* | IF* | ID | EX | MEM |
| Injected bubble | | | | EX | MEM | WB | |
IF* indicates fetch/hold or retry in a simple fetch design, not multiple accepted copies. At cycle 5 forward LW data from MEM/WB to ADD EX. Detect loaduse = ID/EX.MemRead && ID/EX.rd≠0 && (source_used_rs1 && rd==IF/ID.rs1 OR source_used_rs2 && rd==IF/ID.rs2). Decode source usage; otherwise immediate bits resembling a source cause unnecessary stalls. Flush priority over stall must be specified for older redirect; hold instructions, clear side effects on bubbles.

**Exercise:** ADD x4,x1,x2; ADD x4,x4,x3; ADD x5,x4,x0. Last instruction needs most recent x4. If both EX/MEM and MEM/WB match, newer EX/MEM wins (unless result not available, requiring stall).
WAR and WAW name dependencies generally do not cause hazard in ordinary in-order five-stage with register reads in ID and writes in WB in order; introduced in Week 15 for varied completion/order.

## Friday Apr 16 — Control hazards, branch prediction and verification


Assume branch resolved in EX. If predict-not-taken but actual taken, younger IF/ID and ID/EX candidates on wrong path must be invalidated, target PC selected. Do not kill branch or older valid results; wrong-path stores must not write memory. Approx penalty two fetch slots in this simplified 5-stage; depends on design. Branch delay slot is an historical ISA technique, not an architectural delay slot in RV32I [9].

Predictor: static not-taken; 1-bit last outcome; 2-bit saturating counter states SN/WN/WT/ST predict N in first two, T in latter two; increment taken, decrement not-taken, saturate. Starting WT, actual T,T,N,T,N,N gives predictions T,T,T,T,T,T; states ST,ST,WT,ST,WT,WN. There are three correct predictions at positions 1,2,4 →3/6; position 3,5,6 mispredict. Loop branch behavior often benefits hysteresis; aliasing and recovery matter. Branch target buffer stores predicted target, separate from direction logic.

**Performance board:** branch fraction .20, misprediction .08, penalty 2 cycles, nonoverlapping extra CPI=.032; base 1→1.032. Add load-use stalls averaging .10/instruction →1.132 under additive no-overlap assumption. Distinguish branch accuracy from total CPI.
**AI verification:** give candidate forwarding logic and ask for tests. Humans independently trace dependencies including double match, x0, load-use where a source field is unused, branch flush while younger load/stall exists. Scoreboard compares architectural commits, not internal speculative values; ensure wrong-path store not applied.
**Suggested practice:** cycle diagrams and a hazard-controller truth table, optionally small provided RTL; score against reference program and report performance counters. 
**Extension:** deeper pipelines may increase branch penalty and clock/power overhead; superscalar and OoO seek instruction level parallelism.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
