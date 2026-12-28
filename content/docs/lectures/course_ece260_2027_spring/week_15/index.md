---
draft: false
title: 'Week 15: Memory technologies, caches and the memory wall'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 15 — Memory technologies, caches and the memory wall.
tags:
- teaching
- ece260
- lecture notes
weight: 15
---

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Apr 19, 21, 23 | Theme:** Useful computing depends on how rapidly data can reach the operators.

## Connection to the course

**Prerequisite:** Registers and RAM store state; the Week 14 pipeline assumed a fixed memory-access time. Review byte addresses, powers of two, muxes and latency versus throughput.

**This week:** Explain why real memory has different sizes, delays and bandwidths, then derive how caches bridge those differences.

**Next:** Week 16 uses this foundation to explain long-latency loads, shared-cache coherence and how parallel processors obtain their data.

### Learning goals

- Explain memory technologies, hierarchy and temporal/spatial locality.
- Derive cache address fields and compare mapping, replacement and write policies.
- Classify misses and calculate average memory access time (AMAT).
- Relate bandwidth, arithmetic intensity and data reuse to accelerator throughput.

## Monday Apr 19 — Why memories differ physically

### Memory cells and implementation choices

![SRAM cell and DRAM cell schematic comparison](fig_memcell.svg)

*Figure 1. Conceptual SRAM bit uses cross-coupled inverters and two access devices (6T); DRAM stores charge on a capacitor through an access transistor (1T1C) and needs sensing and refresh.*

Registers built from flip-flops make state directly available to logic but are costly per bit. A register file may use flip-flops or custom SRAM structures; extra read/write ports add area and complexity. A typical six-transistor SRAM cell is bistable while powered and does not need periodic refresh. SRAM commonly implements on-chip caches.

A DRAM cell typically stores charge on a capacitor through one access transistor. Its density is high, but it needs sensing, read/restore and refresh. Flash retains data without power and has erase/program granularity and endurance constraints. HBM is stacked **DRAM** with wide interfaces, not SRAM or zero-latency memory.

FPGA BRAM is a dedicated memory block, not an arbitrary bank of flip-flops. Read latency, port count, read-during-write behavior and access granularity must match the RTL contract.

### Hierarchy and locality

![Memory hierarchy from registers to storage](fig_hierarchy.svg)

*Figure 2. Smaller, nearer storage exploits locality; larger levels have greater capacity but generally longer access latency. Transfers occur in blocks at cache boundaries.*

Smaller, nearer storage is generally faster; larger levels provide capacity at higher access latency. The hierarchy runs from registers through L1 and L2/last-level SRAM caches to main DRAM and storage. Caches hold copies and transfer blocks called cache lines.

**Temporal locality** means reusing the same data or instruction over time. **Spatial locality** means accessing nearby addresses. Row-major traversal of a row-major array often uses adjacent bytes; column-strided traversal can waste fetched lines and bandwidth.

### Worked example: useful bytes per line

A 64-byte line holds sixteen 4-byte integers. Reading 64 consecutive aligned integers from a cold cache needs four line fills. A non-line-aligned start may require five. Reading 128 aligned integers needs eight fills, followed by 120 hits at the remaining element accesses, assuming no other evictions.

A 64-byte stride accesses one integer per line, so a cold traversal may miss every time and use only 4/64 of each fetched line. Prefetching and the actual memory architecture can change observed behavior; the example isolates locality.

### Bandwidth is different from latency

Latency is the time to obtain one access's result. Bandwidth is the transfer rate after accounting for the interface and access pattern. A memory with 100 ns latency may still pipeline many requests and sustain high bandwidth.

For a 128-bit interface at 400 million transfers/s, theoretical bandwidth is 16 bytes×400 million = **6.4 GB/s**, using decimal units. Commands, refresh, congestion and access patterns reduce effective bandwidth. DDR transfer rate is not necessarily the same as clock frequency.

### Checkpoint

Explain why a higher-bandwidth interface does not guarantee lower first-access latency. Compare contiguous and strided traversals by counting useful bytes per fetched line, then identify the RTL assumptions needed to replace a flip-flop array with BRAM.

## Wednesday Apr 21 — Cache mapping, replacement and write policies

### Derive fields from capacity and associativity

For address width A bits, data capacity C bytes, line size B bytes and associativity W:

- Number of sets: S=C/(B×W).
- For powers of two, offset bits=log2(B) and index bits=log2(S).
- Tag bits=A−index−offset.

The index selects a set; valid and matching tag identify the resident block; the offset selects bytes within the line. Direct mapped means W=1. Fully associative means S=1, so there are no index bits.

![Direct-mapped, two-way set-associative and fully associative cache](fig_cache.svg)

*Figure 3. Direct mapped compares one selected tag; 2-way compares tags within selected set and chooses matching way; fully associative compares every valid tag. Same data capacity does not mean the same metadata or comparison cost.*

### Worked example: 1 KiB cache with 16-byte lines

Use 32-bit byte addresses and 64 total lines.

| Mapping | Sets | Ways | Offset bits | Index bits | Tag bits | Selected tag comparisons |
|---|---:|---:|---:|---:|---:|---:|
| Direct mapped | 64 | 1 | 4 | 6 | 22 | 1 |
| Two-way | 32 | 2 | 4 | 5 | 23 | 2 |
| Fully associative | 1 | 64 | 4 | 0 | 28 | 64 |

Equal data capacity does not imply equal metadata or lookup cost. Ignoring dirty bits, a direct-mapped cache uses 64×(22 tag+1 valid)=1472 metadata bits. A two-way cache with one replacement bit per set uses 64×(23+1)+32=1568 bits.

### Worked trace: conflict and placement

Address 0x00000410 has line number 0x41=65 and offset zero. In the direct-mapped cache it selects index 1, tag 1. Address 0x10 selects index 1, tag 0. Both map to set 1 in the two-way cache and can coexist there.

![Cache miss trace and memory service](fig_miss.svg)

*Figure 4. With equal total capacity and A/B mapping to one set, direct-mapped ping-pong alternates misses while 2-way retains both after cold fills.*

For the shorter trace [0x10,0x410,0x10,0x410], direct mapped gives M M M M and two-way gives M M H H. A fully associative cache can also retain both blocks. Compute index from the **block address**, not byte address modulo the number of lines.

On a miss, choose a victim and refill its data/tag/valid state. Exact LRU is simple for two ways; higher associativities often use approximations. Valid bits prevent false hits before a line is filled.

### Separate write propagation from write-miss allocation

| Policy dimension | Choice | Behavior |
|---|---|---|
| Write propagation | Write-through | Update the cache and propagate the write toward the next level, often through a buffer |
| Write propagation | Write-back | Update the cached copy, set dirty, and write it back on eviction or a coherence request |
| Write miss | Write-allocate | Fetch/allocate a line, then apply the store |
| Write miss | No-write-allocate | Forward the store without allocating a line |

These are separate decisions; common pairings are not mandatory. Tag identifies the block, valid identifies usable contents, and dirty identifies data changed relative to the next level.

For a full two-way write-back set whose LRU victim is dirty, reconstruct the **victim's original block address**, write back that data, then fill the requested block. Order data and metadata updates so no request sees a false hit or loses dirty contents.

### RTL reference: read-only lookup datapath

```systemverilog
module cache_lookup #(parameter int AW=32)(
    input logic [AW-1:0] addr,
    input logic valid0,valid1,
    input logic [AW-10:0] tag0,tag1,
    input logic [127:0] line0,line1,
    output logic hit,way,
    output logic [31:0] rdata);
    // 1 KiB, two ways, 16-byte blocks: index addr[8:4].
    // Caller selects the two ways belonging to that index.
    logic [AW-10:0] tag;
    logic h0,h1;
    logic [127:0] selected;
    assign tag=addr[AW-1:9];
    assign h0=valid0 && tag0==tag;
    assign h1=valid1 && tag1==tag;
    assign hit=h0|h1; assign way=h1 && !h0;
    assign selected=way?line1:line0;
    assign rdata=hit ? selected[32*addr[3:2]+:32] : 32'b0;
endmodule
```

Assume aligned word loads, little-endian packing with offset zero in the low 32 bits, and no duplicate valid tags in a set. The caller supplies the two lines from the selected set. This module performs only tag comparison and word selection; it is not a full cache controller.

An implemented cache additionally needs arrays with defined read timing, a miss/refill FSM, reset of valid bits, replacement state and store policies. Trace the address fields and both match signals before tracing the selected data.

### Checkpoint

For a 4 KiB cache with 32-byte lines, four ways and 32-bit byte addresses, derive **32 sets, 5 offset bits, 5 index bits and 22 tag bits**. Then explain what extra state is needed for write-back and replacement.

## Friday Apr 23 — AMAT, miss categories, modern memory and AI workload

### Classify misses with a defined reference model

Compulsory misses occur on first reference to a block. Capacity misses remain when comparing with a fully associative cache of the same capacity and line size under the stated replacement model. Conflict misses arise from more restrictive placement. Coherence invalidations can cause additional misses in shared systems.

| Access trace | Cache | Miss classification under ordinary cold-start LRU comparison |
|---|---|---|
| A B A B (same direct-mapped index; room for ≥2 blocks) | direct mapped | compulsory A/B; later conflict |
| A B C A (3 distinct lines; capacity 2) | fully associative LRU | compulsory A/B/C; final A capacity |
| A A A | sufficient cache, no evictions | one compulsory, then hits |

Do not classify a miss solely from the observed count. Use the same line size, capacity, cold-start assumptions and comparison policy.

### Worked AMAT example

For a simple serial hierarchy:

**AMAT = L1 hit time + L1 miss rate × (L2 access time + L2 local miss rate × additional memory penalty).**

Let L1 take 1 ns with 5% misses; L2 take 5 ns with 10% local misses; and DRAM add 80 ns after the L2 access. L2 AMAT is 5+0.10×80=13 ns. Overall AMAT is **1+0.05×13=1.65 ns**.

“Additional penalty” matters. If a quoted memory time already includes L2 access, do not count that access twice. L2 **local** miss rate counts only accesses that reach L2; global miss fraction counts misses relative to all original accesses.

### Checkpoint: change the assumptions

Now use L2 access time 8 ns and local miss rate 20%, keeping L1 and the additional DRAM penalty unchanged. AMAT becomes **1+0.05×(8+0.20×80)=2.2 ns**. The L2 global miss fraction is 0.05×0.20=1%.

These are two configurations, not contradictory answers. Nonblocking caches and out-of-order processors can overlap accesses, so AMAT alone does not determine CPU throughput.

### From memory bandwidth to arithmetic intensity

Accelerators combine arithmetic with on-chip SRAM buffers, caches or explicitly managed scratchpads, DRAM/HBM and interconnect. Tiling and reuse reduce traffic. Quantization can reduce bytes and increase arithmetic density, but traffic also includes activations, indices, cache state, weights and communication.

A cache automatically manages tagged copies of backing-memory blocks. A scratchpad exposes storage whose contents and transfers are scheduled explicitly by software, DMA or a controller. HBM names a DRAM technology/interface, not a cache policy; an accelerator can use HBM alongside either caches or scratchpads.

Arithmetic intensity is useful operations per byte transferred at a specified memory boundary. The simple roofline ceiling is:

**attainable throughput ≤ min(compute peak, attainable bandwidth × arithmetic intensity).**

For a 100 GOP/s compute peak and 10 GB/s bandwidth, intensity 2 op/byte gives a 20 GOP/s bandwidth ceiling. At 20 op/byte the bandwidth ceiling is 200 GOP/s, so compute limits throughput to 100 GOP/s. These are ideal bounds, not measured performance predictions.

### Worked EdgeDot-4 traffic estimate

Four INT8 operand pairs require eight input bytes. If the exact 18-bit result occupies a four-byte output word, traffic is twelve bytes/vector. Under the convention of four MACs at two operations/MAC, intensity is 8/12≈0.667 op/byte. At 10 GB/s, the ideal bandwidth bound is about **6.67 GOP/s**.

State the operation-count and packing conventions. Reusing weights or samples can increase intensity; alignment, control and packing overhead can decrease useful bandwidth. Different AI layers and inference phases need not share the same bottleneck.

### Case study and comparison exercise

A layer performing one billion operations while moving 100 MB has intensity 10 op/byte. At a hypothetical 500 GB/s, its bandwidth ceiling is 5 TOP/s even if compute peak is 20 TOP/s. If reuse raises intensity to 50 op/byte, the bandwidth ceiling becomes 25 TOP/s and compute peak limits it to 20 TOP/s.

NVIDIA's July 2026 Rubin description reports up to **288 GB HBM4 and 22 TB/s peak bandwidth per GPU** [17]. Treat these as vendor peak specifications, not sustained application results. The case illustrates why compute, memory capacity, bandwidth and interconnect must be considered together.

### Verification and transition to shared memory

Build or inspect a small cache reference trace in a spreadsheet, Python or a simulator. Independently check address decomposition, replacement, repeated values and dirty evictions. AI-generated simulators and performance claims require the same manual test cases.

Prefetching may help sequential access but waste bandwidth on sparse unpredictable streams. Victim caches, MSHRs/nonblocking caches, DRAM banks, ECC and scratchpad DMA provide further mechanisms for managing data. Next week adds shared-copy coherence and parallel execution, building directly on valid/tag/dirty state and memory latency.

## References and further reading

- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.


*2026 teaching emphasis: Spring memory and cache lectures, miss classes, cache organization, newer memory technologies.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
