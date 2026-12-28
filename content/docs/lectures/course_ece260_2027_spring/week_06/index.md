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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Feb 17, 19 (Feb 15 holiday) | Theme:** Arithmetic is logic with a timing and width budget.

**Outcomes:** Derive adder/full-adder equations, explain ripple vs parallel carry and carry-save; build add/sub, barrel shifter and ALU; compare throughput/area/latency; prepare for combinational assessment.

## Wednesday Feb 17 — Adder families, multipliers and reductions


Half adder S=a XOR b, C=ab. Full adder S=a XOR b XOR c_in, c_out=ab+(a XOR b)c_in. Define G_i=a_i b_i and P_i=a_i XOR b_i. c_(i+1)=G_i+P_i c_i. Expand c2=G1+P1G0+P1P0c0; c3 and c4 grow in fan-in. Carry-lookahead groups or parallel-prefix networks compute group generate/propagate; ideally depth O(log N), versus O(N) carry dependency in ripple. FPGA dedicated carry chains can make ripple-like mapped adders highly efficient; compare target reports, not abstract depth alone.

Subtraction uses a+~b+1; XOR each B bit with SUB, set initial carry=SUB. For 4-bit 3−5: 0011+1010+1=1110 (−2 signed; modulo unsigned 14). Borrow interpretation for unsigned subtract is commonly NOT carry-out. Signed overflow formula distinct from carry. Three-to-two carry-save adds three inputs without carry propagation across columns:
S=A XOR B XOR C, K=(AB)+(AC)+(BC); mathematical sum = unsigned S + (unsigned K shifted left by 1). For 4-bit A=9 (1001), B=7 (0111), C=5 (0101): S=1011 (11), K=0101 (5), result=11+10=21. Keep the shifted carry at 5 bits and final sum at 6 bits (3×15=45). Carry-save is not the completed binary sum; final carry-propagate adder required.

**Board:** Eight unsigned 16-bit numbers. A balanced ordinary adder tree has 3 levels, seven adders, stages 17,18,19-bit results. Maximum 8×65535=524280 (<2^19). A serial 19-bit accumulator takes eight input cycles (depending on protocol); a tree may be combinational or register-pipelined. Compare total latency versus throughput: fully pipelined tree can accept eight operands per cycle, with multiple stages latency; serial accumulator accepts one per cycle but completes a group every eight cycles.

Multiplier concept: unsigned partial products are ANDs at offsets; add columns/tree. Signed multiplication needs sign handling. FPGA DSP blocks may implement fixed-width multipliers or MACs efficiently. Use Week 2's EdgeDot-4 exact-width bound.

### Arithmetic hardware: the carry is a dependency

A half adder produces s=a XOR b and c=ab. A full adder also accepts carry-in. Sum = a XOR b XOR cin; carry-out = ab + a·cin + b·cin = g + p·cin, where g=ab and p=a XOR b.

| a | b | cin | sum | cout |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |

![Ripple-carry adder and carry lookahead](fig_adder.svg)

*Figure 1. In ripple carry, each cell waits for the previous carry. Expanding the generate/propagate recurrence allows several carries to be computed from input terms in parallel.*

For four bits c1=g0+p0c0; c2=g1+p1g0+p1p0c0; c3=g2+p2g1+p2p1g0+p2p1p0c0; c4 similarly extends the pattern. A carry-lookahead block trades wider logic and wiring for shorter dependency depth; large designs group generate/propagate signals into prefix networks. Dedicated FPGA carry chains may make a ripple-style RTL addition fast, so the best architecture depends on technology.

```systemverilog
module ripple_add #(parameter int N=8)(input logic [N-1:0] a,b,
    input logic cin,output logic [N-1:0] s,output logic cout);
    logic [N:0] c;
    assign c[0]=cin;
    for(genvar i=0;i<N;i++) begin: bitadd
        assign s[i]=a[i]^b[i]^c[i];
        assign c[i+1]=(a[i]&b[i])|((a[i]^b[i])&c[i]);
    end
    assign cout=c[N];
endmodule
```

This is the explicit version of the vector full-adder/carry example used in 2026. In production a simple `{cout,sum}=...+...` often lets synthesis use the dedicated architecture.

### Carry save and balanced reduction

For three unsigned N-bit operands, produce a sum word S with each bit equal to a XOR b XOR c, and carry word C with each majority bit moved one position left. A+B+C = zero-extended S + shifted C. No carry propagates across bit positions in the compression stage; a final carry-propagating adder still converts the representation. Preserve all output bits: three 4-bit unsigned operands have maximum 45, needing 6 bits.

```systemverilog
module csa3 #(parameter int N=4)(
    input logic [N-1:0] a,b,c,
    output logic [N-1:0] s,
    output logic [N:0] carry_shifted,
    output logic [N+1:0] total);
    logic [N-1:0] majority;
    assign s=a^b^c;
    assign majority=(a&b)|(a&c)|(b&c);
    assign carry_shifted={majority,1'b0};
    assign total={2'b00,s}+{1'b0,carry_shifted};
endmodule
```

Worked A=1011(11), B=0110(6), C=0101(5): S=1000(8); majority=0111(7), shifted=01110(14); total 22. Verify by decimal calculation.

![Balanced eight-input reduction tree](fig_tree.svg)

*Figure 2. Eight unsigned 16-bit inputs become four 17-bit pair sums, two 18-bit sums, and one 19-bit result. Seven adders, three dependency levels rather than seven in a serial chain.*

Multiplication is partial-product formation followed by shifted sums; unsigned 4×4 produces up to 225 (8 bits). A bit-level example 13×11 = 13 + (13<<1) + (13<<3)=143. Compressors and balanced reductions are important for multipliers, DSP and matrix products. RTL `*` may map to a DSP block; measure resources, not just operator count.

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
**Extension:** carry-select parallel candidate sums cost more area; prefix adders may increase wiring/fanout. Study power and clock-cycle budget in Week 12.

### Build a selectable ALU and barrel shifter

A shared adder/subtractor uses B'=B XOR {N{sub}}, cin=sub, so A+B'+sub gives A+B when sub=0 and A−B when sub=1. Flags are derived from result, carry and signs; define flag validity for non-arithmetic operations. A barrel shifter performs multiple selectable stages of fixed shifts. For 4-bit rotate-left, stages select rotate by 1 and 2; the composition rotates by 0,1,2,3. Wraparound is crucial; a logical left shift fills with zeros instead.

![Four-bit rotate-left network](fig_rotate.svg)

*Figure 3. First stage selects unchanged or rotate by one; second selects unchanged or rotate by two. A rotation by three activates both.*

| Input | select 00 | select 01 | select 10 | select 11 |
|---|---|---|---|---|
| 1001 | 1001 | 0011 | 0110 | 1100 |
| 1100 | 1100 | 1001 | 0011 | 0110 |

```systemverilog
module rotate4(input logic [3:0] x, input logic [1:0] sh,
               output logic [3:0] y);
    logic [3:0] t;
    assign t=sh[0] ? {x[2:0],x[3]}:x;
    assign y=sh[1] ? {t[1:0],t[3:2]}:t;
endmodule
```

```systemverilog
module alu4(input logic [3:0] a,b,input logic [2:0] op,
    output logic [3:0] y,output logic carry,overflow,zero);
    logic sub;
    logic [3:0] bx;
    logic [4:0] full_sum;
    assign sub=(op==3'd1);
    assign bx=b^{4{sub}};
    assign full_sum={1'b0,a}+{1'b0,bx}+{4'b0,sub};
    always_comb begin
        y='0; carry=0; overflow=0;
        case(op)
          0,1: begin
            y=full_sum[3:0]; carry=full_sum[4];
            overflow=~(a[3]^bx[3])&(a[3]^y[3]);
          end
          2:y=a&b;
          3:y=a|b;
          4:y=a^b;
          5:y={3'b0,(a==b)};
          6:y={3'b0,(a>b)};
          7:y={3'b0,(a<b)};
        endcase
        zero=(y==0);
    end
endmodule
```

Example A=7,B=1, ADD produces binary 1000, carry 0, overflow 1. SUB A=2,B=4 produces 1110, carry 0 (borrow), signed overflow 0. Comparisons in this example are unsigned; do not infer signed behavior from a bit pattern. Complete exhaustive test for 4-bit ALU needs 16×16×8 = 2048 combinations. Derive each expected result using an integer calculation or independent truth specification.

### Midterm preparation — design reasoning

You should be able to draw gate networks, justify all widths, derive mux select equations, give a table with invalid cases, and write HDL plus a self-checking testbench. Practice deriving a 16-input encoder, a multi-output ROM, a balanced tree, a comparator and a shared add/subtract datapath without memorizing an implementation. In an exam, identify assumptions explicitly: unsigned or signed, wrap or saturate, priority policy, and whether an invalid input is ignored, blanked, or rejected.


*2026 teaching emphasis: Carry-save adders, reduction trees, barrel shifters, ALUs and design-oriented combinational review.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

