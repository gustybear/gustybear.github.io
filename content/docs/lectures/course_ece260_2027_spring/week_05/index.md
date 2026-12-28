---
draft: false
title: 'Week 05: Combinational design and hierarchical systems'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 05 — Combinational design and hierarchical systems.
tags:
- teaching
- ece260
- lecture notes
weight: 5
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Feb 8, 10, 12 | Theme:** Build scalable functions from reusable, verified blocks.

**Outcomes:** Design encoders/decoders, MUX/DEMUX, comparators, LUT/ROM/PLA; use hierarchy and parameters; explain logic depth, fanout and validity; build test plans.

## Monday Feb 8 — Encoders, decoders, priority and arbitration


A decoder converts binary index into one-hot output (with enable). For 2→4, y0=E¬a¬b, y1=E¬ab, y2=Ea¬b, y3=Eab. Demux routes a data input through the selected output. An ordinary one-hot encoder assumes at most one asserted input. A priority encoder must define which input wins with multiple requests. A separate valid flag distinguishes “no input” from index 0.

**Board: 4→2 priority (D3 highest).**
| D3 D2 D1 D0 | valid | code |
|---|---:|---|
| 1--- | 1 | 11 |
| 01-- | 1 | 10 |
| 001- | 1 | 01 |
| 0001 | 1 | 00 |
| 0000 | 0 | 00 |
Here '-' means low-priority inputs do not affect the selected result. Build a 16→4 using 4 groups of 4. Each group produces valid and local index. Encode group valids→upper 2 bits; mux winning group's local index→lower 2. If D12 and D3 high, group3 wins, local code00, output 1100 (12). Balanced hierarchy enables parallel local encoders; group valid/selection and final mux add delay. Physical routing matters.

```systemverilog
module pri4(input logic [3:0] d, output logic [1:0] idx,
            output logic valid);
  always_comb begin
    valid = |d;
    idx = 2'b00;
    if (d[3]) idx = 2'd3;
    else if (d[2]) idx = 2'd2;
    else if (d[1]) idx = 2'd1;
  end
endmodule
```
Compare fixed priority with round-robin fairness: the latter requires state from past grants, so the arbitration policy may be sequential. Correct grant property: grant is one-hot or zero, request for granted bit asserted, higher priority never ignored.

## Wednesday Feb 10 — MUX trees, comparators and data routing


MUX is data selection, not arithmetic; y=(~s&a)|(s&b). A 16:1 binary tree needs 15 two-input muxes and 4 levels with select bits assigned on successive levels. 32:1 requires 31 and 5. Data width W replicates the logic per bit (sharing select). A one-hot select AND/OR tree can trade encoder overhead for different depth/area. Actual FPGA mapping may use LUTs and dedicated mux resources.

For unsigned one-bit comparator define g=a¬b, e=¬(a XOR b), l=¬ab. Combine upper and lower groups: EQ=e_hi·e_lo, GT=g_hi + e_hi·g_lo, LT=l_hi+e_hi·l_lo. Most significant unequal bit decides. For 4'b1001 vs 0111, uppermost difference makes GT=1 regardless of smaller bits. Signed ordering is different: 1001(−7)<0111(+7). Teach hardware interpretation explicitly.

**Design exercise:** A four-antenna RSSI sampler receives four signed 8-bit values; choose highest reading and index, tie→lowest index. Draw 2 pairwise comparators + muxes, then one final comparator + mux. Reference inputs [−10,−5,−5,−20]→−5,index1. Distinguish signed comparator from unsigned for a mix of positive and negative data. Add tests [−128,0,127,−1]→127,index2 and all equal→index0. Tie-breaking must be specified and propagated.

## Friday Feb 12 — Multi-output circuits and RTL implementation styles


Design two control outputs for a sensor: alarm = valid AND (hot OR wet); sample = valid AND NOT busy. Factor shared valid; draw gates. For 4-input ROM with 2 outputs, 16×2=32 bits; specify address [valid hot wet busy]. At 1010: valid1 hot0 wet1 busy0→alarm1/sample1. At 1111→1/0. At 0110→0/0. ROM all 16 addressed entries specify deterministic behavior. A PLA uses terms valid·hot, valid·wet, valid·¬busy. Different target trade-off in logic/BRAM/LUTs.

Model structural (instantiated gates/modules), dataflow (assign), behavioral combinational (always_comb with defaults plus if/case). All can infer equivalent hardware; language style does not guarantee mapping. Avoid incomplete assignments (latch inference), wildcard cases masking unknown inputs, and unspecified tie behavior. A self-checking TB stores expected numeric behavior independent of DUT.

**AI exercise:** ask for 16-input priority encoder and 16→1 mux candidate. Require explicit highest priority, no requests behavior, output widths, synthesizability and no inferred storage. Start directed test (all zero, all one, each one-hot, group-boundary requests), then all 65,536 encoder inputs if practical. Independent algorithm scans requests from lowest to highest, updating index (last set wins); do not copy candidate logic as reference. Compare tree vs flattened source after synthesis with same target/constraints.

**Suggested practice:** hierarchical priority encoder or maximum-selector; include tie-case contract, reference model, observed counterexample (or intentionally injected mutation), synthesized resources and logic levels.
**Extension:** content-addressable lookup and priority encoding appear in cache TLBs, packet lookup and issue-queue selection. Actual CAM uses more than an encoder.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
