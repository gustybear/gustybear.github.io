---
draft: false
title: 'Week 16: Out-of-order, multicore and AI accelerators'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 16 — Out-of-order, multicore and AI accelerators.
tags:
- teaching
- ece260
- lecture notes
weight: 16
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Apr 26, 28, 30 | Theme:** Find parallel work, preserve correctness and reduce movement.

**Outcomes:** Identify RAW/WAR/WAW; explain issue queue, scoreboard, physical register renaming and ROB; distinguish issue/execute/retire order; compare multicore/SIMD/SIMT/tensor dataflow; calculate compute and bandwidth limits. Detailed OoO design is extension/preview for ECE 361 rather than required complete implementation.

## Monday Apr 26 — From in-order issue to dynamic scheduling


Use explicit order definitions: fetch/decode/dispatch places instructions into tracking structures in program order in this teaching model. Issue selects ready operands and free functional units. Execution/completion can have unequal latency. Retire (commit) updates architectural state in program order to support precise exceptions. Distinguish instruction dependency from functional unit/resource hazard. A basic in-order machine may wait behind a load even while independent instructions could run. Scoreboard tracks functional-unit availability and producer/operand readiness; traditional scoreboard may delay reads/writes to prevent WAR/WAW.
| Instruction | Description |
|---|---|
| I1: LW x5,0(x1) | long latency |
| I2: ADD x6,x5,x2 | RAW on I1 |
| I3: ADD x7,x3,x4 | independent |
| I4: ADD x5,x8,x9 | WAW with I1; WAR vs I2's read |
A scheduler may issue I3 while I2 waits. WAW/WAR are name dependencies; renaming allocates new physical destination. Assume initial x5=P5, new I1 dst=P20; I2 uses P20; I3 dst=P22; I4 allocates P23 and subsequent readers use P23. I4 may execute before I1/I2; I2 still gets P20. RAW persists because it is the actual required value.

```text
dispatch/rename → ROB (program order tags, completed bits, exceptions)
               → issue queue (op, source tags/ready, dst)
               → ALU / load-store / multiply → writeback + wakeup
head done? → retire oldest → next; flush younger on redirect/exception
```
ROB circular queue allocates at tail before issue, retires at head in order; completion marks corresponding entry. It does not identify oldest by instruction opcode or arbitrary completion order. Physical register file may hold results; ROB holds metadata (other designs store results in ROB). Rename map and recovery state must restore correct mapping on misprediction. Old physical destination freed at safe retirement, not simply when a producer writes back. Memory ordering requires load/store queue and careful store commitment; not just register renaming.

**Board timing simplified:** dispatch I1–I4 by cycles 1–4. I1 issues c2, completes end c6; I3 issues c4, completes c4; I4 issues c5, completes c5; I2 issues c7, completes c7. Assume one retirement per cycle starting after completion: retire I1 c7, I2 c8, I3 c9, I4 c10. Completion order I3,I4,I1,I2; retirement in original order. True dependence and retire head can bottleneck.
 
## Wednesday Apr 28 — Multiplexing hardware, multicore and coherence


Compare pipelining (different phases simultaneously), superscalar (multiple instructions per cycle), hardware multithreading/SMT (different threads share core resources), multicore (multiple cores), SIMD (same operation across data lanes), SIMT (threads grouped on GPU execution hardware; divergence can reduce active lanes) and accelerators (specialized dataflow). Many-core doesn't necessarily mean a particular number. Threads can hide latency but contend for resources; parallelizing requires enough independent work.

Amdahl example: fraction .9 parallelizable, 8 equal cores ideal speedup=1/(.1+.9/8)=4.71, ignoring overhead. Synchronization and communication reduce achievable speedup. Consider synchronization in distributed AI training: collective communication and barriers wait for peer progress and consume interconnect bandwidth; unlike same-clock FF metastability, this is protocol/system scheduling.

Cache coherence ensures consistent discipline for copies of a shared location; consistency model defines ordering of observed memory operations more generally. Simplified write-invalidate protocol: both cores hold shared clean X=0; core0 requests exclusive write ownership, core1's copy invalidated; core0 writes X=1; later core1 reads, fetches updated data via coherence protocol. MESI names Modified, Exclusive, Shared, Invalid; transitions depend on protocol implementation. False sharing occurs when different variables in same line repeatedly trigger coherence traffic. Cache coherence does not remove data races; locks/atomics and memory-order rules still matter.
**Board:** core0 and core1 increment shared x=0 without atomic read-modify-write. Both read0, both write1 → lost update even if cache coherent. Atomic operation or correct synchronization needed.
**Extension:** NoC topology, chiplet packaging and HBM demand system-level data movement and thermal/power constraints.

## Friday Apr 30 — AI processors and matrix/dataflow accelerators


Dense layer Y=XW; y_j=sum_i x_i·w_ij. One MAC multiplies and accumulates. CPU scalar ALU, SIMD/vector lanes, GPU tensor/matrix units and specialized systolic dataflows implement arithmetic at different scales. NVIDIA Blackwell provides tensor-oriented matrix operations and reduced-precision formats including FP4 [12]; vendor case, not assumption of any specific 2027 product. The July 2026 Rubin technical description continues the trend with tensor-oriented NVFP4, HBM4 and higher-bandwidth scale-up interconnect [17]; discuss arithmetic, memory and synchronization as an interdependent system rather than treating peak TOPS as end-to-end performance. Precision, accumulation width, rounding, sparsity and model quality determine useful result.
```text
            B col0   B col1
               ↓        ↓
A row0 →     PE00  →  PE01
               ↓        ↓
A row1 →     PE10  →  PE11
A flows east; B flows south; each PE accumulates locally.
```
For conceptual 2×2 output-stationary systolic array, A elements propagate east, B south with staggered injection. Each PE accumulates c_ij=A_i0*B_0j + A_i1*B_1j. If A=[[1,2],[3,4]], B=[[5,6],[7,8]], C=[[19,22],[43,50]]. Time chart: t0 PE00 k0, t1 PE00 k1 and PE01/PE10 k0, t2 PE01/PE10 k1 and PE11 k0, t3 PE11 k1 (ideal unit-cycle MAC and skewed streams). Fill/drain matter; each PE needs correct alignment and local accumulation. Not the same as simply wiring a 2×2 combinational adder matrix.

**Capstone EdgeDot-4:** input 4 signed 8-bit pairs accepted together, output signed exact 18-bit dot. Serial option 1 multiplier/accumulator with capture plus four steps; parallel 4 multipliers + balanced tree. For ideal II=1 at 100MHz, parallel completes 100M vectors/s and 400M MAC/s (=800M ops/s under 2 ops/MAC convention). Serial with II=5 (assuming a separate output buffer and next acceptance at E5) completes 20M vectors/s at same clock, 80M MAC/s. A simpler controller may have II=6; Week 16 makes the exact edge schedule explicit. If interface bandwidth limits acceptance, realized throughput lower. Evaluate actual tool reports, not invented PPA; include queue stall and data transfer.
**AI design activity:** collaborate on one candidate RTL, run independent signed-reference tests and backpressure/latency tests; inspect inferred DSPs and signed extension. No claim that an assistant can generate signoff-ready accelerators unattended.
**Suggested practice:** prepare serial or parallel EdgeDot-4 plus test/report for week 16. 

## References and further reading

- [12] NVIDIA, [Blackwell architecture technical overview](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief?ncid=no-ncid); [Tensor Cores](https://www.nvidia.com/en-us/data-center/tensor-cores/). Use as a real product case study without requiring hardware or relying on unverified 2027 specifications.
- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
