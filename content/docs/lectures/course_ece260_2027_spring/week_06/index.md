---
draft: false
title: 'Week 06: Arithmetic circuits, ALU and Midterm I review'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Feb 17, 19 (Feb 15 holiday) | Theme:** Arithmetic is logic with a timing and width budget.

## Connection to the course

- **Bring forward:** Week 2 established arithmetic width and signedness; Week 5 built the selectors, comparators and hierarchy needed around an arithmetic unit.
- **This week:** Derive arithmetic structures, compare their dependencies, and assemble explicit ALU contracts before reviewing combinational design.
- **Next connection:** [Week 7](../week_07/) adds storage and clock constraints; the same adder and MUX structures will become registered datapaths and processors.

### Learning goals

- Derive ripple-carry, lookahead and carry-save behavior, preserving all required result bits.
- Explain multiplier/reduction structures and distinguish latency, throughput and resource cost.
- Build rotate and ALU functions with explicit operation, signedness and flag contracts; justify combinational designs for assessment.

## Wednesday Feb 17 — Adder families, multipliers and reductions

### Half adders, full adders and carry dependence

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

### Runnable reference: a ripple-carry adder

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

### Lookahead and prefix carry computation

Define generate `G[i] = a[i] AND b[i]` and propagate `P[i] = a[i] XOR b[i]`. The carry recurrence is `c[i+1] = G[i] OR (P[i] AND c[i])`. Expanding it gives:

- c1 = G0 + P0c0.
- c2 = G1 + P1G0 + P1P0c0.
- c3 = G2 + P2G1 + P2P1G0 + P2P1P0c0.

Continue the pattern for c4. Wider expressions trade fan-in and wiring for shorter carry dependence. Grouped lookahead and parallel-prefix networks can achieve ideal depth O(log N), compared with O(N) ripple dependence.

FPGA dedicated carry chains can make a ripple-style mapped addition very efficient. Carry-select computes alternative carry cases in parallel at an area cost; prefix designs may increase wiring and fanout. Compare actual target reports rather than abstract depth alone.

### Subtraction reuses addition

Use A+~B+1 for subtraction. XOR each B bit with SUB and set the initial carry to SUB. For four-bit 3−5, `0011 + 1010 + 1 = 1110`, representing signed −2 or unsigned residue 14.

For this unsigned subtract convention, borrow is the inverse of carry-out. Signed overflow remains a separate condition. Friday’s ALU uses this shared add/subtract structure.

### Carry-save compression preserves a two-word result

For three unsigned N-bit operands, compute each sum bit with XOR and each carry bit with a majority function:

`S = A XOR B XOR C`

`K = (A AND B) OR (A AND C) OR (B AND C)`

The exact value is zero-extended S plus K shifted left by one. No carry propagates across bit positions during compression. A final carry-propagating adder is still needed for an ordinary binary sum. Three four-bit operands can sum to 45, so keep five bits for shifted K and six for the final total.

| A | B | C | S | K | S + 2K |
|---:|---:|---:|---:|---:|---:|
| 9 (`1001`) | 7 (`0111`) | 5 (`0101`) | 11 (`1011`) | 5 (`0101`) | 21 |
| 11 (`1011`) | 6 (`0110`) | 5 (`0101`) | 8 (`1000`) | 7 (`0111`) | 22 |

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

### Balanced reduction: width, latency and throughput

![Balanced eight-input reduction tree](fig_tree.svg)

*Figure 2. Eight unsigned 16-bit inputs become four 17-bit pair sums, two 18-bit sums, and one 19-bit result. Seven adders, three dependency levels rather than seven in a serial chain.*

Eight unsigned 16-bit inputs have maximum sum 8×65535 = 524280, fitting in 19 bits. The balanced tree has seven adders and three dependency levels, with widths increasing through 17, 18 and 19 bits.

The tree can be combinational or pipelined. A fully pipelined tree may accept a new group of eight operands every cycle with several cycles of latency. A reused 19-bit accumulator accepts one operand per cycle and completes a group every eight input cycles, subject to its protocol. Do not confuse group throughput with individual-input throughput.

### Multiplication is shifted partial-product reduction

Multiplication is partial-product formation followed by shifted sums; unsigned 4×4 produces up to 225 (8 bits). A bit-level example 13×11 = 13 + (13<<1) + (13<<3)=143. Compressors and balanced reductions are important for multipliers, DSP and matrix products. RTL `*` may map to a DSP block; measure resources, not just operator count.

Signed multiplication requires sign handling. FPGA DSP blocks may implement fixed-width multipliers or MACs efficiently. Apply [Week 2’s EdgeDot-4 bound](../week_02/#edgedot-4-exact-width-for-four-signed-products): each signed eight-bit product needs 16 bits, and a four-product exact sum needs 18 bits.

## Friday Feb 19 — Barrel shifter, ALU design and assessment review

### A barrel shifter selects fixed shift stages

A barrel shifter applies selectable fixed shifts rather than shifting one bit on successive cycles. For a four-bit rotate-left, the stages choose rotate by one (sh[0]) and rotate by two (sh[1]), composing shifts of 0, 1, 2 or 3.

Logical shifts fill with zeros. Arithmetic right shift replicates the sign only for a signed operand. Rotation wraps bits around. A power-of-two width N uses log2(N) conceptual stages and roughly N bit MUXes per stage; other widths need a defined modulo or out-of-range policy.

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

### ALU contract A: eight-bit operations with signed SLT

First sketch arithmetic (+/−), bitwise logic, shifter, comparator and result selection as candidate ALU blocks. The opcode table decides which blocks are exposed. **Contract A** uses eight-bit operands/results and the operations below. Arithmetic results wrap modulo 256.

| Operation | Required result |
|---|---|
| ADD | A+B modulo 256 |
| SUB | A−B modulo 256 |
| AND_OP | A & B |
| OR_OP | A \| B |
| XOR_OP | A ^ B |
| SLT | 1 if signed(A) < signed(B), otherwise 0 |
| Other opcode | 0 with illegal=1 |

Define Z as Y==0. Carry is valid for ADD/SUB and must be cleared for other operations. Define each remaining status output explicitly. The fragment below illustrates four cases; OR_OP and XOR_OP must be added to complete this contract. The shift block remains separate unless an additional opcode is assigned.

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

### ALU contract B: a complete four-bit comparison variant

The runnable `alu4` reference below is a **different contract**, not an implementation of contract A. It uses four-bit operands, unsigned EQ/GT/LT and all eight three-bit opcodes. It has no signed-SLT, illegal-op or shift output. This smaller variant makes all 2,048 input/opcode combinations easy to test.

| Opcode | Operation | Result/flags |
|---:|---|---|
| 0 | ADD | Four-bit wrapped sum; carry and signed overflow |
| 1 | SUB | Four-bit wrapped difference; carry=not-borrow and signed overflow |
| 2 | AND | Bitwise AND; carry=overflow=0 |
| 3 | OR | Bitwise OR; carry=overflow=0 |
| 4 | XOR | Bitwise XOR; carry=overflow=0 |
| 5 | EQ | Bit 0 is unsigned equality; other bits 0 |
| 6 | GT | Bit 0 is unsigned greater-than; other bits 0 |
| 7 | LT | Bit 0 is unsigned less-than; other bits 0 |

For every operation, zero indicates y==0. Comparison operations also clear carry and overflow. All binary opcode values are defined; an invalid or unknown simulation input is a separate verification concern.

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

### Review stations and independent checks

**Review board stations, with expected answers:**

1. Interpret 8'hE2 signed -> −30, unsigned ->226. Signed overflow for 0x7F+1.
2. Minimize Σ(0,2,5,7) in A,B,C -> A XNOR C.
3. 32→5 priority encoder built from 4-input groups (eight groups plus group selector); all-zero valid=0.
4. 16:1 mux depth=4, cells=15.
5. Carry-save result for 3,6,7: S=2, K=7, 2+14=16.
6. Rotate x=1100 by 3 left → 0110; if it were logical shift, result truncates to 0000.

### Practice and preparation

Build an eight-bit parameterized implementation of **contract A**, including its complete opcode and flag table. Use a test matrix covering each operation and boundary case, with an independent integer oracle, explicit width masks and signed casts. Compare structural arithmetic with inferred operators under the same target and constraints.

For AI collaboration, request an alternative adder and verify both its equivalence and mapped cost. Reject changes to the signedness or overflow contract. Separate AI-enabled lab work from closed individual assessment rules. Week 12 returns to power and clock-cycle budgets.

### Midterm preparation — design reasoning

You should be able to draw gate networks, justify all widths, derive mux select equations, give a table with invalid cases, and write HDL plus a self-checking testbench. Practice deriving a 16-input encoder, a multi-output ROM, a balanced tree, a comparator and a shared add/subtract datapath without memorizing an implementation. In an exam, identify assumptions explicitly: unsigned or signed, wrap or saturate, priority policy, and whether an invalid input is ignored, blanked, or rejected.

*2026 teaching emphasis: Carry-save adders, reduction trees, barrel shifters, ALUs and design-oriented combinational review.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
