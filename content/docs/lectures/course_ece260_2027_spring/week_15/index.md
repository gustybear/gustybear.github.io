---
draft: false
title: 'Week 15: Memory technologies, caches and the memory wall'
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

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Apr 19, 21, 23 | Theme:** Useful computing depends on how rapidly data can reach the operators.

**Outcomes:** Explain SRAM, DRAM, nonvolatile memory, hierarchy and locality; decompose addresses; compare mapping/replacement/write policies; calculate misses, AMAT and bandwidth; distinguish cache from scratchpad/HBM.

## Monday Apr 19 — Why memories differ physically


Registers/FFs store state easily accessed in logic but costly per bit. A typical six-transistor SRAM bit cell uses cross-coupled inverters and access devices; static retains state with power, no periodic refresh under normal operation. A DRAM cell typically stores charge on capacitor accessed by transistor; high density, needs refresh and sense/restore. Flash retains data without power; erase/program constraints and endurance differ. FPGA BRAM is a built-in memory block, not the same as arbitrary flip-flops. Read ports, latency, read-during-write semantics and granularity matter to RTL.
```text
near core: registers → L1 → L2/L3 (often SRAM) → DRAM → storage
                 smaller/faster generally ↔ larger/higher latency generally
```
Temporal locality reuses data over time; spatial locality accesses nearby addresses. Cache fetches lines, not just one byte. Example loop sequentially reads 64 integers (4 bytes each), 64B line contains 16 integers. Cold line fetches ideally 4, ignoring alignment and other traffic; if array starts at non-line boundary may need 5. Strided access with stride64B could touch a different line each time. Latency vs throughput distinction: 100ns memory could pipeline many requests and deliver high bandwidth despite long single-request latency.

**Board:** If interface width 128 bits, rate 400M transfers/s, theoretical BW=16B×400M=6.4GB/s (decimal); effective BW lower due to commands, refresh, congestion and access patterns. DDR rate specified in transfers, not necessarily equal to clock.

### Memory cells and memory hierarchy

![SRAM cell and DRAM cell schematic comparison](fig_memcell.svg)

*Figure 1. Conceptual SRAM bit uses cross-coupled inverters and two access devices (6T); DRAM stores charge on a capacitor through an access transistor (1T1C) and needs sensing and refresh.*

A register file often uses multiple read/write ports with flip-flops or custom SRAM structures; ports add area/complexity. An SRAM bit is bistable while powered, does not require periodic refresh, and typically provides fast on-chip cache. DRAM cells need refresh and read/restore mechanisms. Larger capacity at lower cost per bit usually comes with higher latency and a separate controller. Flash is nonvolatile but block erase/program characteristics differ from ordinary RAM. HBM is high-bandwidth DRAM using stacked packaging and wide interfaces; it is not SRAM or instantaneous memory.

![Memory hierarchy from registers to storage](fig_hierarchy.svg)

*Figure 2. Smaller, nearer storage exploits locality; larger levels have greater capacity but generally longer access latency. Transfers occur in blocks at cache boundaries.*

**Temporal locality**: reuse the same loop instruction/array element. **Spatial locality**: nearby addresses likely accessed soon, so pulling a cache line helps. Row-major traversal of a row-major array tends to use adjacent bytes; column-stride can waste lines and bandwidth. Caches hold copies, and stores need a write policy. Distinguish bandwidth (bytes/sec) from latency (time per access).

Example: 64-byte line with 4-byte elements holds 16 elements. Reading 128 consecutive aligned elements cold consumes 8 fills (assuming no other evictions), 120 hits after the 8 first touches. A stride of 64 bytes accesses one element per line, so cold misses nearly every time and only 4/64 bytes of each fetched line used. Real prefetch and memory behavior depend on architecture.

## Wednesday Apr 21 — Cache mapping, replacement and write policies


For byte-addressed 32-bit address, 1KiB cache, 16B line: 64 lines. Direct index bits log2(64)=6; offset4; tag22. 2-way: 32 sets, index5, tag23, two tags/valids (dirty if write-back) per set and replacement metadata. Fully associative: 1 set, no index, tag28; compare all 64 tags (or organized associative structures). Same data capacity, differing hit hardware and conflict behavior.
| Mapping | Candidate positions | Lookup |
|---|---|---|
| direct | one set/one way | one tag comparison |
| 2-way | one set/two ways | two tags; select hit way |
| fully associative | any line | associative lookup |
Address 0x00000410: line number 65 (0x41), offset0, direct index1, tag1. Address 0x10 line1,index1,tag0 → conflict alternating in cold 64-line direct cache. 2-way maps both to set1, retains both after two cold misses (assuming no other traffic). Trace [0x10,0x410,0x10,0x410]: direct M M M M; 2-way M M H H. Replacement LRU exact simpler for 2-way; higher associations often approximations.

Write-through propagates each write toward next level (may buffer); write-back modifies cache line, dirty data written on eviction. Write-allocate fetches/allocates on write miss, no-write-allocate bypasses allocation. Pairings common but not mandatory. Valid prevents false hits at reset; dirty identifies changed data; tag identifies which block. 
**Board:** 2-way write-back set, both ways valid and LRU way0 dirty. New miss evicts way0, write back to its reconstructed original block address, then fill. Data and metadata updates must be ordered.

### Cache organization: derive fields and hardware

For address width A bits, capacity C bytes data, block B bytes and associativity W, sets S=C/(B·W). If powers of two: offset=log2 B; index=log2 S; tag=A−index−offset. Direct mapped W=1; fully associative S=1 (no index); W-way selects a set and compares W tags in parallel. Valid and tag bits must match. On hit use offset to select bytes/word. On miss choose victim according to policy, refill line and update tag/valid. Write-back also tracks dirty state.

![Direct-mapped, two-way set-associative and fully associative cache](fig_cache.svg)

*Figure 3. Direct mapped compares one selected tag; 2-way compares tags within selected set and chooses matching way; fully associative compares every valid tag. Same data capacity does not mean the same metadata or comparison cost.*

Example 32-bit address, 1 KiB data, 16-byte blocks, direct mapped: 64 lines, 4 offset bits, 6 index bits, 22 tag bits. For 2-way, 32 sets, 4 offset, 5 index, 23 tag. For fully associative, 64 ways in one set, 4 offset, 0 index, 28 tag. Ignoring dirty/replacement metadata, direct-mapped tag+valid overhead 64×23=1472 bits. A 2-way cache with one replacement bit per set uses 64×24+32=1568 bits.

Addresses 0x10 and 0x410 map to the same direct-mapped index=1, tags 0 and 1. Alternate A,B,A,B,A,B with cold cache: every direct-mapped access misses, while 2-way set associative has first two misses then four hits (with these two competing blocks alone). Fully associative can hold both as well. Index is based on block address not byte address modulo number of lines.

### Small pedagogical read-only lookup module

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

Assume aligned word loads, little-endian packing convention with word offset zero in low 32 bits, no duplicate valid tags in a set. The module is only tag comparison/data mux, not a cache controller or refill machine. To implement actual arrays, include read timing and address-selected way outputs, miss FSM, refill, reset of valid bits and store policies.

Write-through writes both cache and lower memory on hit (often buffered); write-back writes cache, marks dirty, and updates lower memory on eviction/coherence request. Write allocate loads missed line before update; no-write-allocate can forward store without filling. Do not equate write-back with write-allocate; these are separate policy dimensions.

## Friday Apr 23 — AMAT, miss categories, modern memory and AI workload


Compulsory (first touch), capacity (working set exceeds capacity even fully associative under reference model), conflict (mapping restricts placement compared to fully assoc), plus coherence misses in multiprocessor context. Classify using same line size and reference cache model, not solely observed miss count. AMAT = hit time + miss rate × extra miss penalty (simple serial model). L1 1ns, miss rate 5%, L2 hit 5ns, L2 local miss rate 10%, memory additional 80ns ⇒ L2 AMAT 13ns; overall 1+.05×13=1.65ns. Define extra penalty carefully; if 80 includes L2 time, formula changes. Nonblocking caches and OoO overlap accesses; AMAT alone not CPU throughput.

Modern accelerators use HBM (stacked DRAM with wide interface, packaging), on-chip SRAM buffers, caches or explicitly managed scratchpads, plus interconnect. HBM raises bandwidth, not zero latency or infinite capacity. A 2026 public industrial example: NVIDIA describes Rubin using HBM4 and gives a per-GPU maximum bandwidth of up to 22 TB/s and capacity of 288 GB [17]. These are vendor-reported peak specifications, not sustained application throughput or measured classroom results; the lesson is to calculate the gap between bandwidth, arithmetic intensity and useful throughput. Tiling/reuse reduces memory traffic. 
**Roofline example:** peak 100 GOP/s; attainable bandwidth 10GB/s. At operational intensity 2 op/B ceiling min(100,20)=20 GOP/s; at 20 op/B ceiling min(100,200)=100 GOP/s. Count operations consistently (one MAC often counted as 2 operations). Four INT8 pairs loaded from external memory (8B) plus one 18-bit result stored as 4B, 8 op/12B=.667 op/B (count 4 MACs including accumulation); with 10GB/s bandwidth ideal bound ~6.67 GOP/s. Reusing weights/samples may improve intensity. Real workload includes control and packing overhead. Connect to matrix multiplication and LLM inference memory capacity/bandwidth; no assumption all workloads are bandwidth-bound.

**AI exercise:** ask for cache simulator; manually verify direct/2-way address decomposition and small trace, test replacement/dirty/full and repeated values using hex addresses. Avoid accepting AI-generated performance numbers without running.
**Suggested practice:** spreadsheet/Python cache reference trace or provided simulator; compute impact of line size and associativity, contrast two workloads. 
**Extension:** prefetch, victim cache, MSHRs/nonblocking caches, DRAM banks, ECC and scratchpad DMA; coherence next week.

### Three classes of cache misses, AMAT and AI memory bottlenecks

The 3C taxonomy classifies compulsory (first reference), capacity (working set exceeds cache even with fully associative organization), and conflict (limited placement causes extra misses relative to fully associative cache of same capacity under the chosen comparison policy). Coherence-related invalidations may cause further misses in shared systems.

| Access trace | Cache | Miss classification under ordinary cold-start LRU comparison |
|---|---|---|
| A B A B (same direct-mapped index; room for ≥2 blocks) | direct mapped | compulsory A/B; later conflict |
| A B C A (3 distinct lines; capacity 2) | fully associative LRU | compulsory A/B/C; final A capacity |
| A A A | sufficient cache, no evictions | one compulsory, then hits |

Average memory access time for simple serial two-level hierarchy: AMAT=T_L1 + miss_rate_L1×(T_L2+miss_rate_L2_local×penalty_memory). Example L1 hit time 1 ns, miss rate 5%; L2 access 8 ns, local miss rate 20%; DRAM additional 80 ns. AMAT=1+.05(8+.2×80)=2.2 ns. L2 global miss fraction=.05×.20=1%. Do not add full memory latency to every request; distinguish local and global miss rates.

![Cache miss trace and memory service](fig_miss.svg)

*Figure 4. With equal total capacity and A/B mapping to one set, direct-mapped ping-pong alternates misses while 2-way retains both after cold fills.*

Data movement often limits modern AI processors. A layer with 1 billion operations that reads/writes 100 MB from off-chip memory has arithmetic intensity 10 operations/byte. At hypothetical 500 GB/s, bandwidth bound=5 tera-ops/s; peak arithmetic at 20 tera-ops/s cannot overcome that data bottleneck. If reuse raises intensity to 50 ops/byte, bandwidth ceiling=25 tera-ops/s and compute bound=20 tera-ops/s. Roofline estimates are ideal bounds, not performance predictions.

Quantization reduces bytes and may improve compute density, but memory includes activations, cache state, indices, weights, and communication. HBM and advanced packaging increase bandwidth capacity; tiling, scratchpad reuse and cache policy determine whether useful operations actually reach the compute engines. NVIDIA's [Rubin architecture technical overview](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/) is a vendor case study of tensor computation, HBM4, and interconnect co-design; compare stated assumptions rather than treat peak numbers as application throughput.

**Exercise:** for a 4 KiB cache, 32-byte block, 4 ways, 32-bit addresses: 32 sets, 5 offset, 5 index, 22 tag. Explain how a prefetch could help sequential accesses but waste bandwidth on a sparse unpredictable stream.

## References and further reading

- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.


*2026 teaching emphasis: Spring memory and cache lectures, miss classes, cache organization, newer memory technologies.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

