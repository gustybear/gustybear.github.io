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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

Serial schedule assume no downstream stall: E0 input accepted, operands captured and accumulator reset. E1/E2/E3 accumulate products 0/1/2. E4 compute final sum, write result reg, assert out_valid. E5 accepts output; a simple implementation returning to IDLE after E5 accepts next input E6 (II=6). An optimized implementation with separate output buffer may accept new tuple at E5 (II=5, as illustrative Week 16 model). Always label architecture and convention. Example 100MHz with basic II=6→16.67M vectors/s; E0 to output available after E4=40ns; transfer at E5 if ready. In stall, result must be held. Parallel tree computes signed products and sign-extends before sum, possibly registers product and partial levels; valid pipeline must either stall coherently or use elastic buffering.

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

### Capstone: connect ISA, memory and accelerator using RTL

Consider an edge inference or RF-sensor processing accelerator that computes four signed 8-bit products and their exact sum. Require signed 18-bit result, reset behavior, input acceptance on ready&valid, output stable until out_ready, and ordered completion. This is an original teaching interface rather than a particular commercial IP block. Compare serial one-MAC scheduling, parallel four multipliers/adder tree, and optional pipeline. The user-facing architecture can remain unchanged as microarchitecture changes, provided agreed latency/throughput constraints are satisfied.

![EdgeDot-4 serial and parallel alternatives](fig_dot.svg)

*Figure 1. Serial microarchitecture captures operands and selects one pair per cycle. Parallel alternative uses four multipliers and a balanced widened sum; its result can be pipelined. Controller and interface define when values are accepted.*

### Complete serial reference implementation

A simple one-MAC design with an explicit HOLD state has initiation interval six when the consumer is ready. The operand arrays are captured at E0; ACCUM executes four cycles. The last product is included in next_acc rather than using the previous register value.

```systemverilog
module edgedot_serial(
    input logic clk,rst,in_valid,out_ready,
    input logic signed [7:0] a[0:3],b[0:3],
    output logic in_ready,out_valid,
    output logic signed [17:0] result
);
    typedef enum logic [1:0] {IDLE,ACCUM,HOLD} state_t;
    state_t state;
    logic signed [7:0] aq[0:3],bq[0:3];
    logic [1:0] idx;
    logic signed [15:0] product;
    logic signed [17:0] acc,next_acc;
    assign in_ready=(state==IDLE);
    assign out_valid=(state==HOLD);
    assign product=aq[idx]*bq[idx];
    assign next_acc=acc+$signed({{2{product[15]}},product});
    always_ff @(posedge clk) begin
        if(rst) begin state<=IDLE; acc<=0; idx<=0; result<=0; end
        else case(state)
            IDLE: if(in_valid) begin
                for(int i=0;i<4;i++) begin aq[i]<=a[i]; bq[i]<=b[i]; end
                idx<=0; acc<=0; state<=ACCUM;
            end
            ACCUM: begin
                acc<=next_acc;
                if(idx==3) begin result<=next_acc; state<=HOLD; end
                else idx<=idx+1'b1;
            end
            HOLD: if(out_ready) state<=IDLE;
            default: state<=IDLE;
        endcase
    end
endmodule
```

The output is stable during HOLD, and reset discards in-flight data. Check all four products exactly once, including a frame with only the fourth pair nonzero. The parallel and serial interfaces have the same transaction semantics, but the acceptance cycles differ.

A parallel combinational datapath should explicitly widen each product before sum. To use ready/valid with a one-entry result register, allow acceptance when empty or simultaneously consuming previous result. Throughput one vector per cycle when consumer ready. In a target with insufficient timing, additional stages or DSP registers can be added but must obey backpressure.

```systemverilog
module edgedot_parallel(
    input logic clk,rst,in_valid,out_ready,
    input logic signed [7:0] a[0:3],b[0:3],
    output logic in_ready,out_valid,
    output logic signed [17:0] result
);
    logic signed [15:0] p[0:3];
    logic signed [16:0] pair0,pair1;
    logic signed [17:0] total;
    for(genvar i=0;i<4;i++) begin: mult
        assign p[i]=a[i]*b[i];
    end
    assign pair0=$signed({p[0][15],p[0]})+$signed({p[1][15],p[1]});
    assign pair1=$signed({p[2][15],p[2]})+$signed({p[3][15],p[3]});
    assign total=$signed({pair0[16],pair0})+$signed({pair1[16],pair1});
    assign in_ready=!out_valid || out_ready;
    always_ff @(posedge clk) begin
        if(rst) begin out_valid<=0; result<=0; end
        else if(in_ready) begin
            out_valid<=in_valid;
            if(in_valid) result<=total;
        end
    end
endmodule
```

This uses SystemVerilog unpacked array ports; some flows require flattening them or separate files. A signed product sum maximum 4×16384=65536, and minimum 4×(−128×127)=−65024. Signed 17 bits have range −65536…65535, so max cannot fit; 18 bits is correct. A serial accumulator captured at E0, four MACs at E1…E4, output at E4 requires explicit next-state inclusion of product4. Depending on HOLD protocol, next acceptance could occur E5 or E6. At 100 MHz and II=5, throughput 20 M vectors/s; at II=6, 16.67 M vectors/s. Parallel design II=1 can accept 100 M vectors/s; timing and bandwidth may reduce these numbers.

### Reference checking: independent transaction scoreboard

```systemverilog
// Testbench-only monitor, assumes reset synchronous to clk.
// Input/output sampled before edge; monitor after applying stable stimulus.
longint signed expected[$];
longint signed refsum, got;
always @(posedge clk) begin
    if(rst) expected.delete();
    else begin
        if(out_valid && out_ready) begin
            if(expected.size()==0) $fatal(1,"spurious result");
            got=expected.pop_front();
            if($signed(result)!==got) $fatal(1,"unexpected dot result");
        end
        if(in_valid && in_ready) begin
            refsum=0;
            for(int i=0;i<4;i++)
                refsum += longint'(a[i])*longint'(b[i]);
            expected.push_back(refsum);
        end
    end
end
```

Directed test vectors: all zeros; four pairs all (−128,−128)→65,536; four (−128,127)→−65,024; mixed signs (a=[1,−2,3,−4], b=[5,6,−7,−8])→4; independent random pairs; continuous requests; bubbles and reset mid-operation; prolonged output stalls. Check signed comparison, data stability, no duplication/drop and response ordering. The reference does wide signed software-style arithmetic rather than mimicking a particular hardware reduction tree.

**Integration:** map input/output registers to MMIO, or send vectors over FIFO DMA streams. Processor initializes and controls accelerator; memory layout/stride and cache coherency determine data movement. At 100M vectors/s, eight input bytes/vector and three packed output bytes would need at least 1.1 GB/s of data transfer (ignoring alignment and overhead). A compute accelerator is only useful when its system can feed and consume it. Document the actual interface packing/alignment, not an assumed three-byte bus write.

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

### Detailed cumulative practice: follow design through all levels

The 2026 final-review lectures emphasized RTL design rather than only gate equations. Use these new practice problems (not past actual exam items or a prediction of the 2027 test).

**1. Number/logic.** Given 8-bit a=0x90 and b=0xB0, unsigned a+b=320 (0x140), 8-bit result 0x40 carry=1. Signed −112 + −80 = −192 cannot be represented, overflow=1. State signedness explicitly. For a three-bit majority gate derive AB+AC+BC; implement using NANDs by NANDing each pair and NANDing product complements (using a three-input NAND). Compare mapped area to original.

**2. MUX/comparator.** Design 8-word 16-bit selection and alert above unsigned threshold. MUX tree has 7 word-level 2:1 muxes, 3 stages. Comparator GT can derive from highest unequal bit or use synthesizable comparison with declared unsigned inputs. Define output when selection invalid (all 3-bit selections valid for 8 entries). If valid separate, mask the alert.

**3. Sequential timing.** Given launch max .5 ns, path max 6 ns, setup .8 ns, uncertainty .2 ns, capture skew +.3 ns, min clock period=7.2 ns, max≈138.9 MHz. Given launch min .12 ns, path min .08 ns, hold .20 ns, hold uncertainty .05, same skew +.3, hold slack=.20−.55=−.35 ns. Faster/slower clock doesn't repair same-edge hold; analyze and fix min delay or skew.

**4. RTL control.** For a frame of 32 unsigned 10-bit samples, max sum=32736 (15 bits). Implement IDLE→RUN→HOLD with count 0…31 and output mean=next_sum[14:5] on final accepted input. If final sample arrives after a long bubble, count only accepts; while HOLD keep mean stable. Draw enables and write an assertion for out_valid && !out_ready implies stable data and valid on next cycle. Reset flushes in-flight frames according to contract.

**5. FIFO and memory.** In a depth-8 FIFO occupancy is 0…8 requiring 4 bits; address pointers 3 bits. If count=8, rd=wr, conservative design cannot push until next cycle after a pop; if count=0 similarly cannot pop while first push occurs. Explain why reset count/pointers not every memory word. Architect synchronous RAM version with output register or prefetch and explicit show-ahead semantics.

**6. Processor and pipeline.** Trace load x4,0(x8); add x5,x4,x9; store x5,4(x8). If memory=40, x9=2, x8=128, final x5=42, Mem32[132]=42. Five-stage forwarding pipeline needs immediate load-use stall (unless memory timing differs), forwards WB loaded data to ADD and ALU value to store forwarding path. If taken branch resolves in EX with two younger instructions, flush their valid bits. No wrong-path store may write memory.

**7. Cache.** Capacity 2KiB, 32 B blocks, 2-way → 32 sets, 5 offset and 5 index, 22 tag bits for 32-bit address. Addresses 0x20 and 0x420 choose same set, distinct tags. Cache with both ways free has misses on first touches then hits under simple repetition. Three blocks mapping same set may conflict with LRU. Distinguish capacity, compulsory, conflict correctly.

**8. OoO and parallel design.** A long load writes architectural x3, a consumer reads x3, a younger independent add overwrites x3. Rename load to P20, consumer uses P20, younger add to P21. WAW/WAR no longer bind the execution order, RAW consumer still waits. ROB dispatch order must retire load, consumer, then younger add. A GPU or systolic accelerator is not "just a faster single CPU"; explain compute/resource layout, traffic, reuse and synchronization.

![Cumulative system overview](fig_review.svg)

*Figure 2. Gates form datapaths, registers and FSMs provide temporal behavior, memories queue and locate data, and processors/accelerators orchestrate computations. Every stage needs reference checks, interface contracts and timing.*

### Final design checklist

- Specification: inputs, outputs, bit widths/sign, invalid input, reset and clock domain.
- Logic: truth table, Boolean equations, combinational paths, hierarchy and alternative architecture.
- Sequential: states, next-state equations, register enable, simultaneous updates, latency and initiation interval.
- Verification: independent reference, boundary cases, ordering, stall/reset, assertions, counterexamples.
- Implementation: constraints, setup and hold, utilization, approximate versus measured results, technology-specific assumptions.
- System: memory traffic, instruction semantics, cache behavior, control hazards, parallelism and precision.

The aim is not memorization of slides: given a new specification, be able to derive a reproducible, verifiable design from first principles. Review the weekly worked examples, draw your own diagrams and run the examples in the course's simulation workflow. Check the course website for official assessment scope and instructions.

## References and further reading

- [1] UH Mānoa Registrar, [Spring 2027 Academic Calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/).
- [13] MLCommons, [MLPerf Inference: Edge](https://mlcommons.org/benchmarks/inference-edge/). Compare metrics only within appropriate workload, accuracy and measurement conditions.


*2026 teaching emphasis: Cumulative review and RTL-centered assessment outcomes. All practice problems here are instructional, not the actual 2027 exam.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

