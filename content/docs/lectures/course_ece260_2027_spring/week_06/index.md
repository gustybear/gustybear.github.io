---
draft: false
title: 'Week 06: Arithmetic circuits, ALU and Midterm I review'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 06 — Arithmetic circuits, ALU and Midterm I review.
tags:
- teaching
- ece260
- lecture notes
weight: 6
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Feb 17, 19 (Feb 15 holiday) | Theme:** Arithmetic is logic with a timing and width budget.

**Outcomes:** Derive adder/full-adder equations, explain ripple vs parallel carry and carry-save; build add/sub, barrel shifter and ALU; compare throughput/area/latency; prepare for combinational assessment.

## Wednesday Feb 17 — Adder families, multipliers and reductions


Half adder S=a XOR b, C=ab. Full adder S=a XOR b XOR c_in, c_out=ab+(a XOR b)c_in. Define G_i=a_i b_i and P_i=a_i XOR b_i. c_(i+1)=G_i+P_i c_i. Expand c2=G1+P1G0+P1P0c0; c3 and c4 grow in fan-in. Carry-lookahead groups or parallel-prefix networks compute group generate/propagate; ideally depth O(log N), versus O(N) carry dependency in ripple. FPGA dedicated carry chains can make ripple-like mapped adders highly efficient; compare target reports, not abstract depth alone.

Subtraction uses a+~b+1; XOR each B bit with SUB, set initial carry=SUB. For 4-bit 3−5: 0011+1010+1=1110 (−2 signed; modulo unsigned 14). Borrow interpretation for unsigned subtract is commonly NOT carry-out. Signed overflow formula distinct from carry. Three-to-two carry-save adds three inputs without carry propagation across columns:
S=A XOR B XOR C, K=(AB)+(AC)+(BC); mathematical sum = unsigned S + (unsigned K shifted left by 1). For 4-bit A=9 (1001), B=7 (0111), C=5 (0101): S=1011 (11), K=0101 (5), result=11+10=21. Keep the shifted carry at 5 bits and final sum at 6 bits (3×15=45). Carry-save is not the completed binary sum; final carry-propagate adder required.

**Board:** Eight unsigned 16-bit numbers. A balanced ordinary adder tree has 3 levels, seven adders, stages 17,18,19-bit results. Maximum 8×65535=524280 (<2^19). A serial 19-bit accumulator takes eight input cycles (depending on protocol); a tree may be combinational or register-pipelined. Compare total latency versus throughput: fully pipelined tree can accept eight operands per cycle, with multiple stages latency; serial accumulator accepts one per cycle but completes a group every eight cycles.

Multiplier concept: unsigned partial products are ANDs at offsets; add columns/tree. Signed multiplication needs sign handling. FPGA DSP blocks may implement fixed-width multipliers or MACs efficiently. Use Week 2's EdgeDot-4 exact-width bound.

## Friday Feb 19 — Barrel shifter, ALU design and assessment review


Shift by k vs shift one bit repeatedly; barrel shifter for 4-bit rotate-left has two mux levels: optional rotate 1 (k0) then optional rotate 2 (k1). For x=1001, k=0→1001, 1→0011, 2→0110, 3→1100. For N power of two, log2(N) levels and roughly N muxes per level; non-power widths need defined modulo/out-of-range behavior. Logical shifts fill zeros; arithmetic right shifting replicates sign when operand is signed. Rotations wrap.

Sketch ALU input A,B, arithmetic block (+/−), bitwise block, shifter, comparator, result mux. Specify op codes in a table and define status outputs per op. Example: ALU ADD/SUB/AND/OR/XOR/SLT; SLT signed, outputs a word with bit0=1 iff signed(A)<signed(B). Default op returns zero and illegal=1. Z flag y==0. Carry only valid for add/sub; explicitly clear for other op codes. 
```systemverilog
// Fragment: A,B,Y are 8-bit; Y wraps modulo 256.
always_comb begin
  Y = '0; illegal = 1'b0;
  case (op)
    ADD: Y = A + B;
    SUB: Y = A - B;
    AND_OP: Y = A & B;
    SLT: Y = {7'b0, ($signed(A) < $signed(B))};
    default: illegal = 1'b1;
  endcase
end
```
Contrast two independent arithmetic units vs shared XOR+adder, compare actual synth. Do not assume the synthesizer merges expensive operations unless reports confirm.

**Review board stations, with expected answers:**
1. Interpret 8'hE2 signed -> −30, unsigned ->226. Signed overflow for 0x7F+1.
2. Minimize Σ(0,2,5,7) in A,B,C -> A XNOR C.
3. 32→5 priority encoder built from 4-input groups (eight groups plus group selector); all-zero valid=0.
4. 16:1 mux depth=4, cells=15.
5. Carry-save result for 3,6,7: S=2, K=7, 2+14=16.
6. Rotate x=1100 by 3 left → 0110; if it were logical shift, result truncates to 0000.  

**Suggested practice:** deliver 8-bit parameterized ALU with test matrix for every op and edge case; use a human arithmetic oracle with width masks, signed cast; optional compare structural arithmetic to inferred operators. 
**AI collaboration:** request alternative adder and check equivalence plus cost under same constraints. Reject if signed/overflow contracts differ. For closed individual assessment, separate AI-enabled lab work from exam rules.
**Extension:** carry-select parallel candidate sums cost more area; prefix adders may increase wiring/fanout. Study power and clock-cycle budget in Week 11.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
