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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

### Encoders, decoders and priority networks

A decoder expands n input bits to 2^n distinct one-hot outputs. For a 2→4 decoder with enable E, d0=E~a~b, d1=E~ab, d2=Ea~b, d3=Eab. One input code selects exactly one line when enabled; this is how address decoding, register selection and instruction field decoding become hardware. An encoder performs the reverse mapping when inputs are one-hot. If multiple request lines can be asserted, the input contract changes: a priority encoder reports the highest-priority asserted line.

| Requests r3 r2 r1 r0 | valid | 2-bit index |
|---|---:|---|
| 1xxx | 1 | 11 |
| 01xx | 1 | 10 |
| 001x | 1 | 01 |
| 0001 | 1 | 00 |
| 0000 | 0 | 00 (defined default) |

Here x in a table means either binary value, not an instruction to drive a simulation unknown. With a fixed highest-index priority, valid=OR of all r. Index bit1=r3+r2, index bit0=r3+~r2·r1. Notice that r3 wins when both r3 and r2 are high.

```systemverilog
module pencode4(input logic [3:0] r,
    output logic valid, output logic [1:0] idx);
    always_comb begin
        valid=|r; idx=2'b00;
        if      (r[3]) idx=2'd3;
        else if (r[2]) idx=2'd2;
        else if (r[1]) idx=2'd1;
    end
endmodule

module pencode16(input logic [15:0] r,
    output logic valid, output logic [3:0] idx);
    logic [3:0] group_valid;
    logic [1:0] within_group [0:3];
    logic [1:0] group_index;
    for(genvar g=0;g<4;g++) begin: groups
        pencode4 p(.r(r[4*g+:4]),.valid(group_valid[g]),
                   .idx(within_group[g]));
    end
    pencode4 top(.r(group_valid),.valid(valid),.idx(group_index));
    assign idx = valid ? {group_index,within_group[group_index]} : 4'd0;
endmodule
```

![Hierarchical 16-input priority encoder](fig_encoder.svg)

*Figure 1. Four local encoders produce valid and local index, then the upper encoder finds the winning group. The select MUX retrieves the corresponding local index; group and local indices concatenate.*

For 16'h2490, asserted bits include 13,10,7,4; group valid=1110, winning group=3 and local index=1, result 13. Compare the linear priority chain with hierarchical structure: parallel local encoders plus top selection may shorten depth but introduce routing. Fixed-priority arbitration can starve low-priority sources; round-robin needs state and will return in Week 8.

### From priority index to an actual arbiter

Four devices produce data words d0…d3 and request bits r. Use a priority encoder, decoder to generate one-hot grants, and a four-input data MUX. Gate grants with downstream acceptance. Never grant two devices, and if there is no valid request, ensure no data is considered valid.

```systemverilog
module arbiter4(input logic [3:0] req,
    input logic [7:0] d0,d1,d2,d3,
    input logic ready,
    output logic [3:0] grant,
    output logic valid, output logic [7:0] data);
    logic [1:0] idx;
    pencode4 e(.r(req),.valid(valid),.idx(idx));
    always_comb begin
        grant='0; data='0;
        if(valid) begin
            case(idx)
                0:data=d0; 1:data=d1; 2:data=d2; 3:data=d3;
            endcase
            if(ready) grant[idx]=1'b1;
        end
    end
endmodule
```

This is a combinational arbitration demonstration, not a stall-stable streaming interface: if requests change while ready=0, data may change. To satisfy ready/valid's stability rule under backpressure, lock the winning request until accepted or use buffering. This distinction is part of real interface design.

## Wednesday Feb 10 — MUX trees, comparators and data routing


MUX is data selection, not arithmetic; y=(~s&a)|(s&b). A 16:1 binary tree needs 15 two-input muxes and 4 levels with select bits assigned on successive levels. 32:1 requires 31 and 5. Data width W replicates the logic per bit (sharing select). A one-hot select AND/OR tree can trade encoder overhead for different depth/area. Actual FPGA mapping may use LUTs and dedicated mux resources.

For unsigned one-bit comparator define g=a¬b, e=¬(a XOR b), l=¬ab. Combine upper and lower groups: EQ=e_hi·e_lo, GT=g_hi + e_hi·g_lo, LT=l_hi+e_hi·l_lo. Most significant unequal bit decides. For 4'b1001 vs 0111, uppermost difference makes GT=1 regardless of smaller bits. Signed ordering is different: 1001(−7)<0111(+7). Teach hardware interpretation explicitly.

**Design exercise:** A four-antenna RSSI sampler receives four signed 8-bit values; choose highest reading and index, tie→lowest index. Draw 2 pairwise comparators + muxes, then one final comparator + mux. Reference inputs [−10,−5,−5,−20]→−5,index1. Distinguish signed comparator from unsigned for a mix of positive and negative data. Add tests [−128,0,127,−1]→127,index2 and all equal→index0. Tie-breaking must be specified and propagated.

### Multiplexers and scalable selection trees

A MUX routes selected input to a single output; a demultiplexer routes a single input to one selected output (with other outputs forced inactive according to the interface). Build a 4-to-1 MUX using three 2-to-1 blocks. The first level chooses (d0,d1) and (d2,d3) based on s0; the second chooses the pair using s1. A 16→1 binary tree uses 15 2→1 cells and depth 4. For 32→1, depth 5 and 31 cells. For W-bit words, conceptual one-bit MUX count scales with W.

![Balanced eight-to-one multiplexer](fig_mux.svg)

*Figure 2. Each level uses a different select bit. Data from input d5 follows the pair MUX for d4/d5, then the upper group, then the final MUX (select 101).*

```systemverilog
module mux_tree #(parameter int N=16,W=8,
                  parameter int S=$clog2(N)) (
    input logic [N*W-1:0] din,
    input logic [S-1:0] sel,
    output logic [W-1:0] y
);
    // N>=2, power of two, S=$clog2(N).
    if(N==2) begin: base
        assign y=sel[0] ? din[W+:W] : din[0+:W];
    end else begin: recur
        logic [W-1:0] low,high;
        mux_tree #(.N(N/2),.W(W)) lo(
            .din(din[0+:(N/2)*W]),.sel(sel[S-2:0]),.y(low));
        mux_tree #(.N(N/2),.W(W)) hi(
            .din(din[(N/2)*W+:(N/2)*W]),.sel(sel[S-2:0]),.y(high));
        assign y=sel[S-1] ? high:low;
    end
endmodule
```

The recursion elaborates a finite circuit. There is no runtime recursion or dynamic allocation. A direct indexed part select `din[sel*W +: W]` may synthesize similarly; compare target reports.

#### Magnitude comparator and priority of significance

For unsigned A,B, most significant unequal bit determines GT/LT. Let E_i=~(A_i XOR B_i), G_i=A_i & ~B_i. Then EQ=E3E2E1E0 and GT=G3+E3G2+E3E2G1+E3E2E1G0. LT=~(EQ+GT) for known binary inputs. A signed comparison instead distinguishes opposite signs first, then applies unsigned comparison when signs match.

```systemverilog
module cmp4(input logic [3:0] a,b,output logic gt,eq,lt);
    logic [3:0] e,g;
    assign e=~(a^b);
    assign g=a&~b;
    assign eq=&e;
    assign gt=g[3]|(e[3]&g[2])|(e[3]&e[2]&g[1])
             |(e[3]&e[2]&e[1]&g[0]);
    assign lt=~(eq|gt);
endmodule
```

Example A=1011, B=1001: E3=E2=1 then bit1 decides A>B, despite bit0 matching. Test all 16×16 combinations against numeric comparison.

## Friday Feb 12 — Multi-output circuits and RTL implementation styles


Design two control outputs for a sensor: alarm = valid AND (hot OR wet); sample = valid AND NOT busy. Factor shared valid; draw gates. For 4-input ROM with 2 outputs, 16×2=32 bits; specify address [valid hot wet busy]. At 1010: valid1 hot0 wet1 busy0→alarm1/sample1. At 1111→1/0. At 0110→0/0. ROM all 16 addressed entries specify deterministic behavior. A PLA uses terms valid·hot, valid·wet, valid·¬busy. Different target trade-off in logic/BRAM/LUTs.

Model structural (instantiated gates/modules), dataflow (assign), behavioral combinational (always_comb with defaults plus if/case). All can infer equivalent hardware; language style does not guarantee mapping. Avoid incomplete assignments (latch inference), wildcard cases masking unknown inputs, and unspecified tie behavior. A self-checking TB stores expected numeric behavior independent of DUT.

**AI exercise:** ask for 16-input priority encoder and 16→1 mux candidate. Require explicit highest priority, no requests behavior, output widths, synthesizability and no inferred storage. Start directed test (all zero, all one, each one-hot, group-boundary requests), then all 65,536 encoder inputs if practical. Independent algorithm scans requests from lowest to highest, updating index (last set wins); do not copy candidate logic as reference. Compare tree vs flattened source after synthesis with same target/constraints.

**Suggested practice:** hierarchical priority encoder or maximum-selector; include tie-case contract, reference model, observed counterexample (or intentionally injected mutation), synthesized resources and logic levels.
**Extension:** content-addressable lookup and priority encoding appear in cache TLBs, packet lookup and issue-queue selection. Actual CAM uses more than an encoder.

### Multi-output systems: seven-segment display and channel monitoring

Define a seven-segment active-high pattern {a,b,c,d,e,f,g}, with a the top horizontal segment and g the middle. Valid BCD 0 displays all except g, i.e. 1111110. An invalid digit blanks the display. On common-anode boards invert these signals if board documentation specifies active-low outputs.

```systemverilog
module bcd7(input logic [3:0] d, output logic [6:0] seg);
    always_comb begin
        case(d)
          0:seg=7'b1111110; 1:seg=7'b0110000;
          2:seg=7'b1101101; 3:seg=7'b1111001;
          4:seg=7'b0110011; 5:seg=7'b1011011;
          6:seg=7'b1011111; 7:seg=7'b1110000;
          8:seg=7'b1111111; 9:seg=7'b1111011;
          default:seg='0;
        endcase
    end
endmodule
```

![Channel qualification and shared data path](fig_channel.svg)

*Figure 3. An integrated design combines a request mask, priority encoder, data MUX, magnitude comparator and alert qualifying logic. Each output has a clear contract.*

A practical design problem inspired by 2026's integrated-device review: four 8-bit sensors share a threshold alarm. Each provides valid and data. Choose the highest-index valid source, compare its selected unsigned data to a programmable threshold, and report both which source was chosen and whether it triggered. For req=0101 with d2=200, d0=251 and T=220, source 2 wins but alert=0; the required priority is not "any channel exceeds threshold." If the specification instead means the latter, compare all sensors in parallel and reduce the qualified alarm bits. These two architectures are not equivalent.

**Self-checking test plan.** Test all 16 request masks, including no requests and every simultaneous-request combination. Test data=T−1, T, T+1, 0 and 255; define strict greater-than. For each granted source verify that the selected data corresponds to the encoder index and that grant is one-hot or zero. A good AI-generated design exercise is to ask for both policies, then find a counterexample showing the difference.


*2026 teaching emphasis: Encoders, priority encoders, MUX/DEMUX, comparators and integrated device-design practice.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

