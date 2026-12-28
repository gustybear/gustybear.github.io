---
draft: false
title: 'Week 17: Capstone integration and cumulative review'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 17 — Capstone integration and cumulative review.
tags:
- teaching
- ece260
- lecture notes
weight: 17
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**May 3, 5 (last day of instruction May 5) | Theme:** From Boolean equations to a validated computing machine.

**Outcomes:** Defend design contracts and quantitative tradeoffs; integrate combinational logic, state, timing and memory; rehearse cumulative exam problem solving; explain what AI can and cannot establish.

## Monday May 3 — EdgeDot-4: specification-to-silicon design review


Freeze the contract: all signals same clock domain; synchronous active-high reset discards any unfinished transaction and deasserts out_valid. Producer presents four signed INT8 pairs with input valid; acceptance on input valid && input ready. Output represents exact integer dot product (18 signed bits). On out_valid && !out_ready held output must stay valid/stable until accepted. Results appear in accepted-input order, one per accepted vector, no wrap/saturation. No assumption of accepting each cycle when stalled; define architecture-specific II with always-ready consumer. 
```text
input valid/ready → operand regs → MAC/tree → output reg → output valid/ready
                         ↑             ↑
                         └── controller (or pipeline-valid logic)
```
Reference Python:
```python
def dot4(a, b):
    assert len(a) == len(b) == 4
    assert all(-128 <= x <= 127 for x in a + b)
    return sum(x*y for x, y in zip(a, b))
```
Lists assumed. Example directed tests:
| a | b | result |
|---|---|---:|
| [0,0,0,0] | [127,-128,1,0] | 0 |
| [-128,-128,-128,-128] | same | 65536 |
| [-128,-128,-128,-128] | [127,127,127,127] | -65024 |
| [2,-4,1,3] | [-3,5,1,2] | -19 |
| [1,2,3,4] | [1,1,1,1] | 10 |

Serial schedule assume no downstream stall: E0 input accepted, operands captured and accumulator reset. E1/E2/E3 accumulate products 0/1/2. E4 compute final sum, write result reg, assert out_valid. E5 accepts output; a simple implementation returning to IDLE after E5 accepts next input E6 (II=6). An optimized implementation with separate output buffer may accept new tuple at E5 (II=5, as illustrative Week 15 model). Always label architecture and convention. Example 100MHz with basic II=6→16.67M vectors/s; E0 to output available after E4=40ns; transfer at E5 if ready. In stall, result must be held. Parallel tree computes signed products and sign-extends before sum, possibly registers product and partial levels; valid pipeline must either stall coherently or use elastic buffering.

For a one-stage parallel elastic implementation (illustrative complete module):
```systemverilog
module edgedot4(
  input logic clk, rst, in_valid, out_ready,
  input logic signed [7:0] a0,a1,a2,a3,b0,b1,b2,b3,
  output logic in_ready, out_valid,
  output logic signed [17:0] y
);
  logic signed [15:0] p0,p1,p2,p3;
  logic signed [17:0] s0,s1,s2,s3;
  assign p0=a0*b0; assign p1=a1*b1;
  assign p2=a2*b2; assign p3=a3*b3;
  assign s0={{2{p0[15]}},p0}; assign s1={{2{p1[15]}},p1};
  assign s2={{2{p2[15]}},p2}; assign s3={{2{p3[15]}},p3};
  assign in_ready = !out_valid || out_ready;
  always_ff @(posedge clk) begin
    if (rst) begin out_valid <= 1'b0; y <= '0; end
    else if (in_ready) begin
      out_valid <= in_valid;
      if (in_valid) y <= (s0+s1)+(s2+s3);
    end
  end
endmodule
```
On a ready edge with in_valid low, previous output (if any) is consumed and valid clears. If downstream stalls and output valid, in_ready low and register holds. If result consumed and new input accepted on same edge, replace result; II=1 when ready. Contract defines reset as canceling transfers at reset edge; drivers can gate acceptance with !rst. Products and children declared signed, and widths explicit. This baseline has long multiply-plus-adder critical path; pipeline or DSP mapping may improve. Logic-only simulation cannot certify timing. 

**Design review:** For each candidate ask: How wide is each product/partial/result? When is input actually accepted? What happens on stall for five cycles? Can reset during busy leak a stale response? Is claimed Fmax derived from correctly constrained post-route timing? What if the input is a continuous stream? Show one actual waveform, one independent test trace, one resource/timing report. A comparison table with N/A is preferable to invention. MLPerf illustrates why workload, accuracy, latency and power measurement protocols matter [13]; our small exercise is not an MLPerf submission.

**Optional design exercise:** RTL + testbench/reference, block diagram, cycle schedule, reset protocol, directed/random results, actual implementation report, concise AI audit log, 3-minute explanation. Optional open-PDK instructor demo of tiny design; not a requirement to fabricate.

## Wednesday May 5 — Final cumulative synthesis


Board review problems (new examples, not an actual exam):
1. **Bits and arithmetic:** interpret 8'h9C as unsigned 156 and signed −100. For unsigned 8-bit x+y, output needs 9 bits for exact result. Signed 8-bit −128×−128=16384; four such products exceed 17-bit signed max →18 signed bits.
2. **Logic/device:** F=Σm(1,3,5,7) over A,B,C reduces to C. NAND2 CMOS has series NMOS, parallel PMOS. NAND-only NOT ties inputs together. High-Z means driver disconnected, not logic high. 16:1 MUX balanced tree 15 cells, 4 levels.
3. **Timing:** C-Q max .6ns, comb+wire max 5.4ns, setup .5ns→T≥6.5ns, max≈153.85MHz. At 100MHz setup slack3.5ns. Min path .1+.1=.2ns, hold=.3ns→−.1ns; lowering clock won't solve hold in ideal same-edge model.
4. **FSM/RTL:** overlapping 101 over 10101 produces two hits. If in_valid gaps occur, state advances only on accepted inputs, pulse clears otherwise. FIFO full/empty require count or other unambiguous pointer scheme. Draw an enabled register as mux(q,d)→D FF.
5. **CPU:** LW x1,0(x2); ADD x3,x1,x4 adjacent → one load-use stall under five-stage model; then bypass. If BEQ taken with not-taken prediction, invalidate only younger wrong-path instructions, prevent writes. Ideal N=10 five-stage cycles14; 1 bubble+2 wrong-path slots →17 under simplified no-overlap assumption.
6. **Cache:** 1KiB, 16B line, 2-way, 32-bit byte address→5 index bits, 4 offset, 23 tag. Trace alternating 0x10,0x410 conflicts in direct and fits 2-way. AMAT 1ns+.05×20ns=2ns if 20ns is additional miss penalty.
7. **Modern architecture:** RAW true; renaming addresses WAR/WAW names. ROB retires oldest completed instruction in program order, not first execution completion. GPU tensor MACs are not fundamentally different Boolean logic but arranged to improve arithmetic reuse; bandwidth matters. 
8. **Design challenge:** choose between clocked serial and parallel implementations. A shared operator II=4 at 120MHz→30M transactions/s; parallel II=1 at 80MHz→80M/s. Requirement 40M/s favors parallel under those capacities (assuming input and output sustain it); timing, area, energy and contract still need evidence.

Final framing: the classical Boolean model allows reasoning; CMOS/timing makes it physically realizable; sequential state coordinates time; architecture organizes reusable computation; AI may propose designs or search configurations, but evidence remains the engineer's responsibility. Students should be ready to explain a diagram and derive small circuits without relying on a generator.

**Exam period reminder:** UH study period May 6–7; final examination period May 10–14 [1]. The course page lists the ECE 260 final exam on Friday, May 14, 9:45–11:45 a.m. HST (room TBD); refer to the course page for updates and to the instructor’s announcements for permitted materials and scope. No new required topic during study period.

## References and further reading

- [1] UH Mānoa Registrar, [Spring 2027 Academic Calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/).
- [13] MLCommons, [MLPerf Inference: Edge](https://mlcommons.org/benchmarks/inference-edge/). Compare metrics only within appropriate workload, accuracy and measurement conditions.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
