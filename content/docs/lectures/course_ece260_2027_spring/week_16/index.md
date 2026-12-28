---
draft: false
title: 'Week 16: Out-of-order, multicore and AI accelerators'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Apr 26, 28, 30 | Theme:** Find parallel work, preserve correctness and reduce movement.

## Connection to the course

**Prerequisite:** Week 14 introduced pipeline hazards; Week 15 showed why memory latency and bandwidth vary. Review RAW dependencies, valid bits, FIFO head/tail state and cache valid/tag/dirty metadata.

**This week:** Allow ready work to proceed around delays, preserve architectural order, and distribute work across cores or arithmetic units.

**Next:** Week 17 integrates these ideas in EdgeDot-4, with explicit arithmetic widths, transaction timing, backpressure and independent verification. The architectural concepts here are part of the course flow; a complete commercial out-of-order processor is beyond the implementation examples.

### Learning goals

- Distinguish true dependencies from register-name dependencies and trace scheduling, renaming and retirement.
- Explain scoreboards, issue queues and reorder buffers using concrete instruction sequences.
- Compare multicore, SMT, SIMD/SIMT and accelerator dataflow, including coherence and synchronization.
- Derive systolic-array arithmetic and calculate compute, bandwidth and initiation-interval limits.

## Monday Apr 26 — From in-order issue to dynamic scheduling

### Start with a stalled load and independent work

A long-latency load can block an in-order pipeline while unrelated arithmetic is ready. Dynamic scheduling tries to use available functional units during that wait. It must preserve true dependencies and the program's architectural behavior.

Use these order definitions consistently:

| Event | Meaning in the teaching model |
|---|---|
| Fetch/decode/dispatch | Admit instructions to tracking structures in program order |
| Issue | Select a ready operation and available functional unit |
| Execute/complete | Produce a result; different operations may take different times |
| Retire/commit | Make the oldest completed instruction's effects architectural |

“Ready” means operands are available **and** the required resource can accept work. Completion and retirement are different events.

### True dependencies and register-name dependencies

RAW is a true producer-consumer dependence. WAR and WAW are name dependencies: instructions share an architectural register name even when they need different values. Fixed-order register reads and writes avoid WAR/WAW hazards in the simple five-stage pipeline; varying the order or latency can expose them.

| Instruction | Description |
|---|---|
| I1: LW x5,0(x1) | long latency |
| I2: ADD x6,x5,x2 | RAW on I1 |
| I3: ADD x7,x3,x4 | independent |
| I4: ADD x5,x8,x9 | WAW with I1; WAR vs I2's read |

I3 can execute while I2 waits for I1's loaded value. I4 creates WAW with I1 and WAR against I2's read. A scheduler cannot simply ignore those names without preserving which version of x5 each instruction uses.

### Compare scheduling mechanisms

| Model | Issue order | Completion order | Architectural retirement |
|---|---|---|---|
| In-order issue / in-order finish | In order | In order | In order |
| In-order issue / out-of-order finish | In order | May vary with latency | Design must preserve correct architectural results |
| Out-of-order issue / out-of-order finish | Ready instructions may bypass blocked older ones | May vary | Precise state requires an ordering mechanism |
| Out-of-order execution / in-order retire | Ready instructions issue | May vary | ROB retires program order |

A traditional scoreboard tracks functional-unit availability, each destination's producer, source readiness and whether older consumers have read a register. It can wait for a free unit and no WAW at issue, wait for RAW at operand read, and delay a write to prevent WAR.

Tomasulo-style reservation stations use source tags and readiness. Modern renamed machines allocate physical destinations to remove register-name dependencies. Implementations differ; the table separates the ordering properties rather than prescribing one circuit.

### Worked renaming trace

![Issue queue, register renaming and reorder buffer](fig_ooo.svg)

*Figure 1. Rename/dispatch allocates ROB slots in program order and physical destination registers; the issue queue selects ready operations. Execution writes physical results and marks ROB entries done. Retirement releases old mappings at the oldest completed entry.*

Use this illustrative sequence (initial physical mapping x5→P5):

| Instr | Source tags | New physical destination | Dependency |
|---|---|---|---|
| I1 LW x5,0(x1) | P1 | P20 | memory load |
| I2 ADD x6,x5,x2 | P20,P2 | P21 | RAW I1 |
| I3 ADD x7,x3,x4 | P3,P4 | P22 | independent |
| I4 ADD x5,x8,x9 | P8,P9 | P23 | WAW I1 / WAR I2 removed by renaming |

I2 keeps source tag P20 even after I4 changes the speculative x5 mapping to P23. Thus I4 may execute before I1 or I2 without changing the value I2 consumes. **RAW remains:** I2 must still wait for P20.

The issue queue stores operation, source tags/readiness and destination information. A completed producer writes its physical result and wakes matching consumers. Old physical registers are released only when retirement and recovery rules make reuse safe, not immediately on producer completion.

### Worked execution and retirement timeline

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

Assume completion at the end of a cycle and one retirement per cycle, eligible the following cycle. I1 issues in cycle 2 and finishes at the end of cycle 6. I3 and I4 finish earlier, but cannot retire ahead of I1 and I2. Completion order is I3,I4,I1,I2; retirement order remains I1,I2,I3,I4.

A reorder buffer (ROB) allocates at its tail in program order **before issue** and retires at its head. Completion marks the corresponding entry done. A design may hold results in physical registers and metadata in the ROB, or use a different arrangement. A fault at the head supports precise recovery before younger effects become architectural.

### RTL reference: ready-operation selection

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

This is the priority-encoder idea applied to eligible instructions. Its slots are assumed arranged in age order; a physical circular queue does not automatically put the oldest entry at the smallest index. Real age tracking, fairness, multiple issue ports, wakeup timing and resource allocation need additional design.

### Checkpoint: ROB wrap and recovery

For four ROB slots, let head=2 and tail=1, with occupied entries 2,3,0 in age order. Slots 3 and 0 are done, but slot 2 is unfinished. Nothing retires. After 2 completes, retire 2 at the next eligible edge, then 3, then 0. Wrap does not change age.

A redirect squashes younger entries and restores rename state using program-order tracking. Stores, exceptions, memory speculation and load/store ordering require more than register renaming; a load/store queue and controlled store commitment are part of the full mechanism. Compare with an independent sequential instruction trace at retirement.

## Wednesday Apr 28 — Multiplexing hardware, multicore and coherence

### Compare the forms of parallel work

![Compare CPU, multicore, SIMT and matrix hardware](fig_parallel.svg)

*Figure 3. Conceptual resources, not transistor-count comparisons. CPUs emphasize general control and low latency; GPUs emphasize many thread contexts and lanes; matrix engines emphasize multiply-accumulate dataflow and reuse.*

| Organization | Work that overlaps or shares resources |
|---|---|
| Pipeline | Different phases of different operations |
| Superscalar | Multiple instructions issued in a cycle |
| Hardware multithreading | Different threads share core resources |
| SMT | Operations from multiple threads may issue in the same cycle |
| Multicore | Multiple independent cores |
| SIMD | One operation applied across data lanes |
| SIMT | Threads grouped onto GPU execution hardware |
| Accelerator array | Specialized spatial/dataflow computation |

Threads can hide latency but contend for caches and execution units. SIMT divergence can mask lanes and reduce utilization. “Many-core” does not imply one fixed core count. More hardware helps only when the workload exposes sufficient independent work.

### Arm connection: ISA support does not choose the core

Return to the [Week 13 A64 comparison](../week_13/#arm-aarch64-comparison-the-same-task-a-different-isa). AArch64 identifies an execution state, not an issue width or cache size. Cortex-A and Neoverse identify processor/product families; consult the particular core's implementation details [18,19].

**Two-minute checkpoint:** Suppose two hypothetical cores support the same A64 subset, but one issues in order and another uses renaming and out-of-order execution. Must their register/memory results agree for the Week 13 single-thread trace? Yes. Must their cycles, cache-miss costs or energy agree? No. Apply the scheduling and memory reasoning already developed; the ISA name alone supplies no performance comparison.

### Worked Amdahl example

If 90% of runtime is parallelizable across eight equal cores, ideal speedup is:

**1/(0.10+0.90/8)=4.71.**

If synchronization adds 0.03 of the original runtime, speedup falls to **1/(0.10+0.1125+0.03)=4.12**. Serial work, communication and synchronization limit scaling.

Collective communication and barriers in distributed AI training wait for peer progress and consume bandwidth. This is system/protocol coordination, distinct from flip-flop metastability when an asynchronous signal crosses clock domains.

### Bridge from a private cache to shared copies

Week 15's cache held a valid tagged copy of a memory block, with a dirty bit for local changes. With several cores, multiple caches may hold the **same** block. A write now needs rules for which copies remain usable and where the latest value resides.

Coherence governs copies of a shared location. A memory-consistency model governs the allowed ordering of memory operations more generally. Neither automatically makes an incorrect concurrent program safe.

### Worked write-invalidate sequence

![MESI-style shared line write-invalidate sequence](fig_coherence.svg)

*Figure 4. Initially two caches hold Shared X=0. Core 0 obtains exclusive write ownership, invalidates core 1, then writes Modified X=1. A later core 1 read must obtain the current value according to the protocol.*

MESI names four line states: Modified (dirty and exclusive), Exclusive (clean and exclusive), Shared (clean and potentially copied), and Invalid. In this simplified sequence, both caches initially share X=0. Core 0 obtains write ownership, invalidates core 1's copy, and writes X=1. Core 1's later read must obtain the current value through the protocol. Exact transitions depend on the implementation.

Coherence works at line granularity. Two threads updating different variables in one line may repeatedly invalidate each other's copies: **false sharing**. This wastes traffic even though the variables differ.

### Checkpoint: coherence is not an atomic increment

Two threads read x=0, each computes x+1, and both store 1. Coherence may serialize their ownership changes, yet the result is still x=1 because both calculations used the old value. Atomic fetch-add or correct synchronization is needed to obtain x=2.

Explain why consistent copies do not replace atomics, locks or memory-order rules. NoC topology, chiplet packaging and HBM add further data-movement, power and thermal constraints to a parallel system.

## Friday Apr 30 — AI processors and matrix/dataflow accelerators

### Connect arithmetic throughput to data supply

Dense computation such as Y=XW uses dot products: y_j=Σ_i x_i×w_ij. CPU scalar units, SIMD lanes, GPU tensor/matrix units and systolic arrays implement these operations with different resource arrangements.

Before comparing designs, distinguish **latency** (acceptance to result availability), **initiation interval** (cycles between accepted operations under stated conditions), and **bandwidth** (bytes transferred per second). Peak arithmetic is useful only when operands arrive and results can leave. Precision, accumulation width, rounding, sparsity and model quality also affect useful performance.

### Worked 2×2 output-stationary systolic array

A flows east, B flows south, and each processing element (PE) accumulates its output locally. Stagger the injected streams so operands with the same k index meet. Each PE computes C_ij=A_i0×B_0j+A_i1×B_1j.

![Two-by-two systolic array and matrix values](fig_systolic.svg)

*Figure 5. Each PE stores a local partial sum. Skew input arrival so matching k values meet. For A=[[1,2],[3,4]], B=[[5,6],[7,8]], outputs are [[19,22],[43,50]].*

| Step | PE00 | PE01 | PE10 | PE11 |
|---:|---|---|---|---|
| t0 | 1×5=5 | — | — | — |
| t1 | +2×7=19 | 1×6=6 | 3×5=15 | — |
| t2 | — | +2×8=22 | +4×7=43 | 3×6=18 |
| t3 | — | — | — | +4×8=50 |

Assume a unit-cycle MAC and the shown skewed input arrival. Fill/drain and operand alignment determine this schedule; the array is not merely a combinational matrix of adders.

### RTL reference: one local MAC accumulator

```systemverilog
module mac_pe(input logic clk,rst,clear,valid,
    input logic signed [7:0] a,b,
    output logic signed [19:0] acc);
    logic signed [15:0] product;
    assign product=a*b;
    always_ff @(posedge clk) begin
        if(rst || clear) acc<=0;
        else if(valid) acc<=acc+$signed({{4{product[15]}},product});
    end
endmodule
```

This PE shows local accumulation. A complete array also forwards operands, valid, tile-boundary and identity signals. Clear has priority: do not assert valid for the first product on the same edge as clear.

The 20-bit accumulator is sufficient for a tile of sixteen full-range signed 8-bit products with margin. Larger dot lengths require a fresh range calculation or defined saturation. Sign-extend before summation; (−128)×(−128)=16384 already requires a signed 16-bit product.

### Worked compute and bandwidth bounds

A 64-PE array at 250 MHz with one MAC per PE per cycle peaks at **16 GMAC/s**, or **32 GOP/s** under the two-operations-per-MAC convention. Streaming two independent 8-bit operands for every MAC requires 32 GB/s, ignoring outputs. Reuse across four PEs reduces ideal operand traffic, but fill/drain, memory stalls, sparsity and workload shape reduce achieved throughput.

NVIDIA Blackwell's tensor-oriented operations and reduced-precision formats, including FP4 [12], are a vendor case study. The July 2026 Rubin description adds NVFP4 computation, HBM4 and higher-bandwidth scale-up interconnect [17]. Compare arithmetic, memory and synchronization together; peak TOPS is not end-to-end application performance.

### EdgeDot-4 design comparison

Accept four signed 8-bit operand pairs as one vector and return their exact signed 18-bit dot product. Compare one shared multiplier/accumulator against four multipliers and a balanced adder tree.

At 100 MHz and II=1, the parallel design can accept 100 million vectors/s, equivalent to 400 million MAC/s or 800 million operations/s by the stated convention. A serial design with II=5 and an output buffer can accept 20 million vectors/s, or 80 million MAC/s. A simpler HOLD-state design has II=6. Week 17 fixes the precise edge schedule for each implementation.

### Checkpoint and preparation for integration

Trace both architectures' arithmetic and acceptance/result edges. Prepare independent signed-reference tests, stalls, reset during an operation and continuous input traffic. Inspect inferred DSPs, sign extension and actual resource/timing reports. Keep unavailable PPA measurements as N/A rather than inventing them; AI-proposed RTL needs the same evidence.

Read [Google AlphaChip/TPU](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/) and [NVIDIA Rubin architecture](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/) as case studies. Published TPU, GPU Tensor Core and NPU systems combine low precision, wide accumulation, local storage and dataflow control. State precision and measurement conditions before making a speedup claim.

## References and further reading

- [18] Arm, [A64 Instruction Set Architecture Guide](https://documentation-service.arm.com/static/656f49c7130be919349bb533), section on simple sequential execution.
- [19] Arm, [A-profile architectures](https://www.arm.com/architecture/cpu/a-profile), including Cortex-A and Neoverse product context.
- [12] NVIDIA, [Blackwell architecture technical overview](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief?ncid=no-ncid); [Tensor Cores](https://www.nvidia.com/en-us/data-center/tensor-cores/). Use as a real product case study without requiring hardware or relying on unverified 2027 specifications.
- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.


*2026 teaching emphasis: Spring scoreboarding, reorder buffer, issue queue, register renaming, multicore/coherence, and concluding CPU/GPU lectures.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
