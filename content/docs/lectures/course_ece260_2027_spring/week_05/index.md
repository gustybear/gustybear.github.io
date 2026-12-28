---
draft: false
title: 'Week 05: Combinational design and hierarchical systems'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Feb 8, 10, 12 | Theme:** Build scalable functions from reusable, verified blocks.

## Connection to the course

- **Bring forward:** Week 4 supplied Boolean expressions, complete truth tables and equivalence checks.
- **This week:** Compose small verified blocks into selection, arbitration and multi-output systems with explicit priority and validity.
- **Next connection:** [Week 6](../week_06/) adds arithmetic to these routing blocks; later state machines make arbitration and interfaces remember past events.

### Learning goals

- Design decoders, priority encoders, MUX trees and magnitude comparators with defined invalid and tie behavior.
- Build hierarchical, parameterized RTL and distinguish source-code structure from mapped hardware cost.
- Combine selection and qualification logic, then test the entire interface contract.

## Monday Feb 8 — Encoders, decoders, priority and arbitration

### Decoders and encoders have different input contracts

A decoder expands n input bits to 2^n distinct one-hot outputs. For a 2→4 decoder with enable E, d0=E~a~b, d1=E~ab, d2=Ea~b, d3=Eab. One input code selects exactly one line when enabled; this is how address decoding, register selection and instruction field decoding become hardware. An encoder performs the reverse mapping when inputs are one-hot. If multiple request lines can be asserted, the input contract changes: a priority encoder reports the highest-priority asserted line.

A demultiplexer routes one data input to the selected output; other outputs take their specified inactive level. A decoder can be viewed as this operation with an enable/data input. A plain encoder assumes at most one asserted input; a priority encoder handles simultaneous requests according to an explicit policy.

### Four-input priority encoder: specify priority and validity

| Requests r3 r2 r1 r0 | valid | 2-bit index |
|---|---:|---|
| 1xxx | 1 | 11 |
| 01xx | 1 | 10 |
| 001x | 1 | 01 |
| 0001 | 1 | 00 |
| 0000 | 0 | 00 (defined default) |

Here x in a table means either binary value, not an instruction to drive a simulation unknown. With a fixed highest-index priority, valid=OR of all r. Index bit1=r3+r2, index bit0=r3+~r2·r1. Notice that r3 wins when both r3 and r2 are high.

### Hierarchy: compose four local encoders

Build a 16→4 priority encoder from four 4→2 local encoders. Each group supplies a valid bit and local index. A second encoder chooses the winning group; a MUX selects that group’s local index. Concatenate group index and local index.

If request bits 12 and 3 are high, group 3 wins with local index 0, producing `1100` (12). If there are no requests, valid=0 distinguishes that case from a legitimate grant of index 0.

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

For 16'h2490, asserted bits include 13,10,7,4; group valid=1110, winning group=3 and local index=1, result 13. Compare the linear priority chain with hierarchical structure: parallel local encoders plus top selection may shorten depth but introduce routing. Fixed-priority arbitration can starve low-priority sources; round-robin needs the state-machine techniques introduced in Week 8.

### From a priority index to a grant and data path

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

Fixed priority can starve low-priority sources. Round-robin fairness needs state from past grants, so its policy is sequential. For this combinational example, check that grant is one-hot or zero, that a granted request is asserted, and that no higher-priority request was ignored.

## Wednesday Feb 10 — MUX trees, comparators and data routing

### MUX trees and logic depth

A MUX routes selected data; it does not perform arithmetic. For a 2→1 MUX, `y=(~s&a)|(s&b)`, equivalent to `y=s?b:a` for one-bit binary inputs.

Build a 4→1 MUX from three 2→1 blocks. The first level selects d0/d1 and d2/d3 with s0; the second selects a pair with s1. Every level uses a different select bit.

| Selection size | 2→1 cells per data bit | Logic levels |
|---|---:|---:|
| 4→1 | 3 | 2 |
| 16→1 | 15 | 4 |
| 32→1 | 31 | 5 |

For W-bit words, data logic scales with W while select signals are shared. A one-hot AND/OR selector trades encoding overhead for a different depth/area structure. FPGA tools may use LUTs and dedicated MUX resources; inspect the mapped result.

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

### Magnitude comparison starts at the most significant difference

For one unsigned bit, define g=a¬b, e=¬(a XOR b), and l=¬ab. Combine upper and lower groups as:

- EQ = e_hi·e_lo.
- GT = g_hi + e_hi·g_lo.
- LT = l_hi + e_hi·l_lo.

The most significant unequal bit decides. Unsigned `1001` > `0111`, but signed −7 < +7. Signed comparison checks opposite signs first, then uses unsigned comparison when the signs match.

For unsigned A,B, most significant unequal bit determines GT/LT. Let E_i=~(A_i XOR B_i), G_i=A_i & ~B_i. Then EQ=E3E2E1E0 and GT=G3+E3G2+E3E2G1+E3E2E1G0. LT=~(EQ+GT) for known binary inputs.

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

### Selection exercise: maximum RSSI with a tie rule

**Design exercise:** A four-antenna RSSI sampler receives four signed 8-bit values; choose highest reading and index, tie→lowest index. Draw 2 pairwise comparators + muxes, then one final comparator + mux. Reference inputs [−10,−5,−5,−20]→−5,index1. Distinguish signed comparator from unsigned for a mix of positive and negative data. Add tests [−128,0,127,−1]→127,index2 and all equal→index0. Tie-breaking must be specified and propagated.

## Friday Feb 12 — Multi-output circuits and RTL implementation styles

### One specification, several implementation styles

Design two control outputs for a sensor: alarm = valid AND (hot OR wet); sample = valid AND NOT busy. Factor shared valid; draw gates. For 4-input ROM with 2 outputs, 16×2=32 bits; specify address [valid hot wet busy]. At 1010: valid1 hot0 wet1 busy0→alarm1/sample1. At 1111→1/0. At 0110→0/0. ROM all 16 addressed entries specify deterministic behavior. A PLA uses terms valid·hot, valid·wet, valid·¬busy. Different target trade-off in logic/BRAM/LUTs.

Model structural (instantiated gates/modules), dataflow (assign), behavioral combinational (always_comb with defaults plus if/case). All can infer equivalent hardware; language style does not guarantee mapping. Avoid incomplete assignments (latch inference), wildcard cases masking unknown inputs, and unspecified tie behavior. A self-checking TB stores expected numeric behavior independent of DUT.

### Worked decoder: seven-segment display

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

### Integrated channel monitoring: state the alarm policy

![Channel qualification and shared data path](fig_channel.svg)

*Figure 3. An integrated design combines a request mask, priority encoder, data MUX, magnitude comparator and alert qualifying logic. Each output has a clear contract.*

Four eight-bit sensors each supply valid and data. Choose the highest-index valid source, compare its selected **unsigned** data with a threshold, and report the chosen source and strict greater-than alarm.

For req=0101, d2=200, d0=251 and T=220, source 2 wins and alert=0. This is different from “any valid channel exceeds the threshold.” The latter policy compares all sensors in parallel and reduces their qualified alarms. A counterexample makes the architectural difference visible.

**Self-checking test plan.** Test all 16 request masks, including no requests and every simultaneous-request combination. Test data=T−1, T, T+1, 0 and 255; define strict greater-than. For each granted source verify that the selected data corresponds to the encoder index and that grant is one-hot or zero. A good AI-generated design exercise is to ask for both policies, then find a counterexample showing the difference.

### Practice, independent checking and extensions

**AI exercise:** ask for 16-input priority encoder and 16→1 mux candidate. Require explicit highest priority, no requests behavior, output widths, synthesizability and no inferred storage. Start directed test (all zero, all one, each one-hot, group-boundary requests), then all 65,536 encoder inputs if practical. Independent algorithm scans requests from lowest to highest, updating index (last set wins); do not copy candidate logic as reference. Compare tree vs flattened source after synthesis with same target/constraints.

**Suggested practice:** hierarchical priority encoder or maximum-selector; include tie-case contract, reference model, observed counterexample (or intentionally injected mutation), synthesized resources and logic levels.

**Extension:** content-addressable lookup and priority encoding appear in cache TLBs, packet lookup and issue-queue selection. Actual CAM uses more than an encoder.

*2026 teaching emphasis: Encoders, priority encoders, MUX/DEMUX, comparators and integrated device-design practice.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
