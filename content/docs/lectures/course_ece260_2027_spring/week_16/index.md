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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

### Dependencies, scheduling models and the scoreboard

A data hazard is a timing/resource problem induced by dependencies in the chosen pipeline. RAW (read after write) is a true producer-consumer dependence. WAR (write after read) and WAW (write after write) are name dependencies that can appear when instructions read/write out of order; in a simple five-stage in-order pipeline reads and writes occur in fixed order so WAR/WAW do not generally manifest. With variable latencies and out-of-order completion they can.

Use these four scheduling models with explicit definitions, rather than relying on potentially ambiguous shorthand from the 2026 board notation:

| Model | Issue order | Completion order | Architectural retirement |
|---|---|---|---|
| In-order issue / in-order finish | In order | In order | In order |
| In-order issue / out-of-order finish | In order | May vary with latency | Design must preserve correct architectural results |
| Out-of-order issue / out-of-order finish | Ready instructions may bypass blocked older ones | May vary | Precise state requires an ordering mechanism |
| Out-of-order execution / in-order retire | Ready instructions issue | May vary | ROB retires program order |

Traditional scoreboard: tracks resource busy status, destination register producer, readiness of source operands, and whether an older consumer has read a register. An instruction waits for a free unit and absence of WAW at issue, waits for RAW at operand read, and may wait to write if older instructions still need that architectural name (WAR). Tomasulo-style distributed reservation stations use tags and operand readiness; modern renamed machines can remove register-name hazards by allocating physical destinations. Actual implementations vary.

![Issue queue, register renaming and reorder buffer](fig_ooo.svg)

*Figure 1. Rename/dispatch allocates ROB slots in program order and physical destination registers; the issue queue selects ready operations. Execution writes physical results and marks ROB entries done. Retirement releases old mappings at the oldest completed entry.*

Use this illustrative sequence (initial physical mapping x5→P5):

| Instr | Source tags | New physical destination | Dependency |
|---|---|---|---|
| I1 LW x5,0(x1) | P1 | P20 | memory load |
| I2 ADD x6,x5,x2 | P20,P2 | P21 | RAW I1 |
| I3 ADD x7,x3,x4 | P3,P4 | P22 | independent |
| I4 ADD x5,x8,x9 | P8,P9 | P23 | WAW I1 / WAR I2 removed by renaming |

I2's source tag stays P20 even after I4 changes the speculative mapping of x5 to P23. The issue queue wakes source operands when producers broadcast tag and data/ready. A physical register should not be reused merely because the producing instruction finished; old mapping release is coordinated with safe retirement and recovery.

![Execution and retirement order timeline](fig_ooo_timing.svg)

*Figure 2. Illustrative variable-latency load blocks retirement, while younger independent ADDs finish. I2 waits for its true dependency. The ROB commits in-order once head completes.*

| Cycle | Dispatch or execution | ROB head retirement |
|---:|---|---|
| 1 | dispatch I1 | — |
| 2 | dispatch I2, issue I1 | — |
| 3 | dispatch I3 | — |
| 4 | dispatch I4, execute/finish I3 | — |
| 5 | execute/finish I4 | — |
| 6 | finish I1 | — |
| 7 | execute/finish I2 | I1 |
| 8 | — | I2 |
| 9 | — | I3 |
| 10 | — | I4 |

Assume completion at end of cycle and one commit per cycle, eligible the following cycle. I3 and I4 are done but cannot retire ahead of I1 and I2. ROB is a circular FIFO allocated at tail *before issue*; oldest means current head, not smallest physical register or completion tag. A head fault can trigger precise recovery before younger effects become architectural. Stores, memory speculation, load-store ordering, branch recovery and exceptions require more machinery than this register-only example.

```systemverilog
// Simplified ready-select excerpt: lowest slot index wins.
// Slots are assumed arranged in age order for this teaching example.
always_comb begin
    issue_valid=0; issue_slot='0;
    for(int i=0;i<QSIZE;i++) begin
        if(!issue_valid && slot_valid[i] &&
            src1_ready[i] && src2_ready[i] && fu_ready[i]) begin
            issue_valid=1; issue_slot=i;
        end
    end
end
```

This is a priority encoder applied to instruction eligibility. A physical circular queue does not automatically order indices by age; real age tracking, selection fairness, multiple ports, wakeup timing and resource allocation are separate design problems.

### ROB board exercise

Four slots head=2, tail=1, three occupied entries at 2,3,0 in age order. Slot 3 and 0 are done, slot 2 unfinished. No retirement. Once 2 finishes, retire 2 next eligible edge, advance head to 3; next retire 3, then 0. Wrap does not change age. Squash younger entries on redirect according to program-order tags, restore rename state. Verify against a sequential reference instruction trace only at retirement.

## Wednesday Apr 28 — Multiplexing hardware, multicore and coherence


Compare pipelining (different phases simultaneously), superscalar (multiple instructions per cycle), hardware multithreading/SMT (different threads share core resources), multicore (multiple cores), SIMD (same operation across data lanes), SIMT (threads grouped on GPU execution hardware; divergence can reduce active lanes) and accelerators (specialized dataflow). Many-core doesn't necessarily mean a particular number. Threads can hide latency but contend for resources; parallelizing requires enough independent work.

Amdahl example: fraction .9 parallelizable, 8 equal cores ideal speedup=1/(.1+.9/8)=4.71, ignoring overhead. Synchronization and communication reduce achievable speedup. Consider synchronization in distributed AI training: collective communication and barriers wait for peer progress and consume interconnect bandwidth; unlike same-clock FF metastability, this is protocol/system scheduling.

Cache coherence ensures consistent discipline for copies of a shared location; consistency model defines ordering of observed memory operations more generally. Simplified write-invalidate protocol: both cores hold shared clean X=0; core0 requests exclusive write ownership, core1's copy invalidated; core0 writes X=1; later core1 reads, fetches updated data via coherence protocol. MESI names Modified, Exclusive, Shared, Invalid; transitions depend on protocol implementation. False sharing occurs when different variables in same line repeatedly trigger coherence traffic. Cache coherence does not remove data races; locks/atomics and memory-order rules still matter.
**Board:** core0 and core1 increment shared x=0 without atomic read-modify-write. Both read0, both write1 → lost update even if cache coherent. Atomic operation or correct synchronization needed.
**Extension:** NoC topology, chiplet packaging and HBM demand system-level data movement and thermal/power constraints.

### Hardware multiplexing, multicore and cache coherence

Parallelism can be temporal (pipeline), instruction-level (superscalar), thread-level (SMT or multiple cores), data-level (SIMD/SIMT) or spatial (dedicated accelerator PE array). Hardware multithreading can schedule a different thread when one waits, multiplexing execution units. An SMT core may issue multiple threads' operations in the same cycle, but shared caches and execution ports limit gains. Multicore creates more independent hardware but incurs synchronization/communication. A GPU uses many execution lanes organized into groups; if threads diverge on different branches, execution may mask lanes and reduce effective utilization.

![Compare CPU, multicore, SIMT and matrix hardware](fig_parallel.svg)

*Figure 3. Conceptual resources, not transistor-count comparisons. CPUs emphasize general control and low latency; GPUs emphasize many thread contexts and lanes; matrix engines emphasize multiply-accumulate dataflow and reuse.*

For p=90% parallelizable and N=8, Amdahl speedup 1/(.1+.9/8)=4.71, ignoring overhead. If synchronization adds .03 of original runtime, speedup drops to 1/(.1+.1125+.03)=4.12. The serial part and coordination limit scale.

![MESI-style shared line write-invalidate sequence](fig_coherence.svg)

*Figure 4. Initially two caches hold Shared X=0. Core 0 obtains exclusive write ownership, invalidates core 1, then writes Modified X=1. A later core 1 read must obtain the current value according to the protocol.*

MESI describes line states M (modified, dirty exclusive), E (clean exclusive), S (shared clean), I (invalid). Protocol is line-granular; if two threads update different words in same cache line, false sharing may create unnecessary invalidation traffic. Coherence governs one location's copies; memory consistency governs allowed global ordering of accesses; atomics/locks prevent lost updates and races. Hardware alone cannot fix a logically incorrect concurrent program.

Trace: two threads each read x=0, increment then store x=1. Coherence may serialize ownership changes, but final x=1 (lost update) because both computations used old value. Atomic fetch-add would produce x=2. This is analogous to the completion controller requiring a well-defined transfer, not automatically safe merely because clocks or caches exist.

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

**Capstone EdgeDot-4:** input 4 signed 8-bit pairs accepted together, output signed exact 18-bit dot. Serial option 1 multiplier/accumulator with capture plus four steps; parallel 4 multipliers + balanced tree. For ideal II=1 at 100MHz, parallel completes 100M vectors/s and 400M MAC/s (=800M ops/s under 2 ops/MAC convention). Serial with II=5 (assuming a separate output buffer and next acceptance at E5) completes 20M vectors/s at same clock, 80M MAC/s. A simpler controller may have II=6; Week 17 makes the exact edge schedule explicit. If interface bandwidth limits acceptance, realized throughput lower. Evaluate actual tool reports, not invented PPA; include queue stall and data transfer.
**AI design activity:** collaborate on one candidate RTL, run independent signed-reference tests and backpressure/latency tests; inspect inferred DSPs and signed extension. No claim that an assistant can generate signoff-ready accelerators unattended.
**Suggested practice:** prepare serial or parallel EdgeDot-4 plus test/report for Week 17.

### AI accelerator arithmetic and dataflow in detail

A neural matrix multiply computes C_ij=Σ_k A_ik·B_kj. MAC hardware combines multiplication and accumulation. A systolic array streams operands between processing elements (PEs), minimizing repeated transfers from external memory. A conceptual 2×2 output-stationary array accumulates each output locally while A flows right and B flows down with staggered injection.

![Two-by-two systolic array and matrix values](fig_systolic.svg)

*Figure 5. Each PE stores a local partial sum. Skew input arrival so matching k values meet. For A=[[1,2],[3,4]], B=[[5,6],[7,8]], outputs are [[19,22],[43,50]].*

| Step | PE00 | PE01 | PE10 | PE11 |
|---:|---|---|---|---|
| t0 | 1×5=5 | — | — | — |
| t1 | +2×7=19 | 1×6=6 | 3×5=15 | — |
| t2 | — | +2×8=22 | +4×7=43 | 3×6=18 |
| t3 | — | — | — | +4×8=50 |

```systemverilog
module mac_pe(input logic clk,rst,clear,valid,
    input logic signed [7:0] a,b,
    output logic signed [19:0] acc);
    logic signed [15:0] product;
    assign product=a*b;
    always_ff @(posedge clk) begin
        if(rst || clear) acc<=0;
        else if(valid) acc<=acc+{{4{product[15]}},product};
    end
endmodule
```

This PE demonstrates local accumulation only; a real array also forwards operands, valid, tile-boundary and identity signals. The chosen accumulator supports up to 16 full-range signed 8-bit products without overflow; larger dot lengths need re-sizing or saturation. Sign-extension must occur before summation. Clear has priority, so do not assert valid for the first product simultaneously with clear in this interface. A product result of (−128)×(−128)=16384 requires signed 16 bits.

A 64-PE accelerator at 250 MHz performing one MAC per PE per cycle peaks at 16 GMAC/s or 32 GOP/s with 2 operations per MAC. If each MAC streams two independent 8-bit operands from off chip, demand=32 GB/s ignoring outputs; reuse each operand across four PEs reduces ideal operand traffic, but real tiling/bandwidth constraints matter. Performance under fill/drain, sparsity, memory stalls and workload shape is below or equal to the ideal bound.

Published TPU, GPU Tensor Core and NPU designs combine low precision, wide accumulation, SRAM/HBM and dataflow/control. Read [Google AlphaChip/TPU](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/) and [NVIDIA Rubin architecture](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/) as vendor case studies; do not infer a guaranteed speedup or use a reported peak without its precision and conditions.

## References and further reading

- [12] NVIDIA, [Blackwell architecture technical overview](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief?ncid=no-ncid); [Tensor Cores](https://www.nvidia.com/en-us/data-center/tensor-cores/). Use as a real product case study without requiring hardware or relying on unverified 2027 specifications.
- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.


*2026 teaching emphasis: Spring scoreboarding, reorder buffer, issue queue, register renaming, multicore/coherence, and concluding CPU/GPU lectures.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

