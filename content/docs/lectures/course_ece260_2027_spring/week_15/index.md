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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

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

## Friday Apr 23 — AMAT, miss categories, modern memory and AI workload


Compulsory (first touch), capacity (working set exceeds capacity even fully associative under reference model), conflict (mapping restricts placement compared to fully assoc), plus coherence misses in multiprocessor context. Classify using same line size and reference cache model, not solely observed miss count. AMAT = hit time + miss rate × extra miss penalty (simple serial model). L1 1ns, miss rate 5%, L2 hit 5ns, L2 local miss rate 10%, memory additional 80ns ⇒ L2 AMAT 13ns; overall 1+.05×13=1.65ns. Define extra penalty carefully; if 80 includes L2 time, formula changes. Nonblocking caches and OoO overlap accesses; AMAT alone not CPU throughput.

Modern accelerators use HBM (stacked DRAM with wide interface, packaging), on-chip SRAM buffers, caches or explicitly managed scratchpads, plus interconnect. HBM raises bandwidth, not zero latency or infinite capacity. A 2026 public industrial example: NVIDIA describes Rubin using HBM4 and gives a per-GPU maximum bandwidth of up to 22 TB/s and capacity of 288 GB [17]. These are vendor-reported peak specifications, not sustained application throughput or measured classroom results; the lesson is to calculate the gap between bandwidth, arithmetic intensity and useful throughput. Tiling/reuse reduces memory traffic. 
**Roofline example:** peak 100 GOP/s; attainable bandwidth 10GB/s. At operational intensity 2 op/B ceiling min(100,20)=20 GOP/s; at 20 op/B ceiling min(100,200)=100 GOP/s. Count operations consistently (one MAC often counted as 2 operations). Four INT8 pairs loaded from external memory (8B) plus one 18-bit result stored as 4B, 8 op/12B=.667 op/B (count 4 MACs including accumulation); with 10GB/s bandwidth ideal bound ~6.67 GOP/s. Reusing weights/samples may improve intensity. Real workload includes control and packing overhead. Connect to matrix multiplication and LLM inference memory capacity/bandwidth; no assumption all workloads are bandwidth-bound.

**AI exercise:** ask for cache simulator; manually verify direct/2-way address decomposition and small trace, test replacement/dirty/full and repeated values using hex addresses. Avoid accepting AI-generated performance numbers without running.
**Suggested practice:** spreadsheet/Python cache reference trace or provided simulator; compute impact of line size and associativity, contrast two workloads. 
**Extension:** prefetch, victim cache, MSHRs/nonblocking caches, DRAM banks, ECC and scratchpad DMA; coherence next week.

## References and further reading

- [17] NVIDIA, [Inside NVIDIA Rubin GPU Architecture, July 21, 2026](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/). Vendor-reported architecture and peak specifications.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
