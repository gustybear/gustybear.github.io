---
draft: false
title: 'Week 17: Capstone integration and cumulative review'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**May 3, 5 (last day of instruction May 5) | Theme:** From Boolean equations to a validated computing machine.

## Connection to the course

**Prerequisite:** Signed arithmetic, registers/FSMs, ready/valid transfers, timing analysis, processor control and memory bandwidth all appear in this design. Week 16 supplied the serial-versus-parallel architectural comparison.

**This week:** Follow one specification through a block diagram, edge schedule, executable reference RTL and independent checks. The class trace and complete reference listings describe the same designs.

**After the final lecture:** Use the cumulative checkpoints to identify gaps and revisit the relevant weekly worked examples. The study period introduces no new required topic; consult the course page for assessment instructions.

### Learning goals

- Derive and compare complete serial and parallel RTL implementations under one transaction contract.
- Verify signed widths, acceptance, latency, backpressure, reset and ordered completion.
- Connect accelerator compute rates to memory traffic and implementation evidence.
- Solve cumulative problems across logic, state, timing, processors, caches and parallel execution.

## Monday May 3 — EdgeDot-4: specification-to-silicon design review

### Freeze one contract before comparing architectures

All signals use one clock domain. A synchronous active-high reset cancels unfinished transactions and clears output validity. Acceptance occurs at a rising edge when **!rst && in_valid && in_ready**. The accepted vector contains four signed INT8 operand pairs. One ordered signed 18-bit result must be produced per accepted vector, with no wrap or saturation.

When out_valid is high and out_ready is low, valid and data remain stable until an acceptance edge or reset. Output transfer occurs at **!rst && out_valid && out_ready**. Define latency from input acceptance to output becoming valid; a stalled consumer may accept the result later. State initiation interval with an always-ready consumer rather than assuming acceptance every cycle.

### Derive arithmetic widths and an independent reference

Each signed 8×8 product needs sixteen bits. Four maximum products give 4×16384=65536; the minimum sum is 4×(−128×127)=−65024. Signed seventeen bits cover −65536…65535 and therefore cannot represent the positive maximum. **Eighteen signed result bits are required.**

```python
def dot4(a, b):
    assert len(a) == len(b) == 4
    assert all(-128 <= x <= 127 for x in a + b)
    return sum(x*y for x, y in zip(a, b))
```

The Python function assumes lists. It calculates the mathematical result independently of the hardware reduction order.

| a | b | result |
|---|---|---:|
| [0,0,0,0] | [127,-128,1,0] | 0 |
| [-128,-128,-128,-128] | same | 65536 |
| [-128,-128,-128,-128] | [127,127,127,127] | -65024 |
| [2,-4,1,3] | [-3,5,1,2] | -19 |
| [1,2,3,4] | [1,1,1,1] | 10 |

Also check a=[1,−2,3,−4], b=[5,6,−7,−8], which gives 4. A vector with only its fourth pair nonzero catches an implementation that accidentally omits the final product.

### In-class trace: serial versus parallel

![EdgeDot-4 serial and parallel alternatives](fig_dot.svg)

*Figure 1. Serial microarchitecture captures operands and selects one pair per cycle. Parallel alternative uses four multipliers and a balanced widened sum; its result can be pipelined. Controller and interface define when values are accepted.*

The serial design captures all operands and computes one product per cycle. The parallel design computes four products and combines them through widened pair sums and a final sum. Both implement the same ordered transaction semantics; their acceptance cycles and critical paths differ.

| Edge/event | Serial HOLD-state reference | One-stage parallel reference |
|---|---|---|
| E0 | Accept operands; clear accumulator | Accept vector and capture its result |
| E1–E3 | Accumulate products 0–2 | Prior result can transfer at E1; a replacement input can be accepted |
| E4 | Include product 3; result becomes valid after edge | New vectors can continue when the consumer is ready |
| E5 | Transfer result if ready; leave HOLD | Continue according to ready/valid |
| E6 | Next input may be accepted | Continue according to ready/valid |

For the serial reference, acceptance at E0 to result validity after E4 is four clock periods; at 100 MHz, this is **40 ns**, followed by transfer at E5 if ready. Its II is six periods, giving about 16.67 million vectors/s. An optimized serial design with a separate output buffer could accept at E5 for II=5 and 20 million vectors/s, as discussed in Week 16.

The parallel reference captures the combinational sum at its accepting edge E0, so output becomes valid after that edge; the earliest transfer is E1. It has II=1 when ready. This acceptance convention places arithmetic before the accepting edge, so the source must meet the full combinational input-to-register timing requirement. Adding input or internal pipeline registers changes latency and requires corresponding valid/backpressure logic.

### RTL reference: complete serial implementation

Trace this listing against the E0–E6 table. ACCUM executes exactly four cycles, and `next_acc` includes the final product before the result is captured.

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

The result remains stable in HOLD; reset discards unfinished data. Operand registers do not require reset because the design captures them before use. The final product must be included through `next_acc`, rather than reading the previous accumulator value.

### RTL reference: complete parallel implementation

Widen each product before addition. A one-entry result register accepts when empty or when its previous result is being consumed. If blocked, the result and valid bit hold together.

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

These are SystemVerilog unpacked array ports. The pair sums are seventeen signed bits and the total is eighteen. The same ready/valid rule supports replacing a consumed result on the same edge, giving II=1 when ready. A longer multiplier-plus-adder path may require DSP registers or additional stages; every added stage must preserve stall and reset behavior.

#### Equivalent scalar-port reference for tools without array ports

This listing implements the same parallel architecture with individual ports. Use it to compare interface syntax and explicit sign extension; it is not a third scheduling model.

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

When ready with in_valid low, a previous output can be consumed and valid clears. When valid output is stalled, in_ready becomes low and the register holds. Reset has priority over all apparent handshakes. Logic simulation establishes functional behavior, not implementation timing.

### Testbench reference: ordering, stalls and completion

Drive stimulus on falling edges and hold it stable through the next rising edge. While an input is valid but not ready, keep its operands and valid unchanged. Assert reset for at least one rising edge before transactions. The monitor samples pre-update DUT signals at rising edges; DUT sequential logic uses nonblocking assignments.

```systemverilog
// Testbench-only observer for either reference implementation above.
// Drive every DUT input and end_test on negedge; sample here at posedge.
// MAX_CYCLES bounds the whole test, including planned reset/stall intervals.
module edgedot_monitor #(parameter int MAX_CYCLES=10000)(
    input logic clk,rst,in_valid,in_ready,out_valid,out_ready,end_test,
    input logic signed [7:0] a[0:3],b[0:3],
    input logic signed [17:0] result
);
    longint signed expected[$];
    longint signed refsum, wanted;
    logic was_stalled=0;
    logic signed [17:0] held_result;
    int cycles=0;

    always @(posedge clk) begin
        cycles++;
        if(cycles>MAX_CYCLES)
            $fatal(1,"test timeout: output or driver made no progress");

        if(rst) begin
            expected.delete();       // reset cancels unfinished transactions
            was_stalled=0;
        end else begin
            if(was_stalled &&
               (out_valid!==1'b1 || result!==held_result))
                $fatal(1,"output changed or valid dropped while stalled");

            // Pop first: a same-edge input cannot justify a spurious output.
            if(out_valid && out_ready) begin
                if(expected.size()==0) $fatal(1,"spurious result");
                wanted=expected.pop_front();
                if($signed(result)!==wanted)
                    $fatal(1,"unexpected dot result");
            end
            if(in_valid && in_ready) begin
                refsum=0;
                for(int i=0;i<4;i++)
                    refsum += longint'(a[i])*longint'(b[i]);
                expected.push_back(refsum);
            end

            was_stalled=(out_valid===1'b1 && out_ready===1'b0);
            held_result=result;

            if(end_test) begin
                if(in_valid!==1'b0 || out_ready!==1'b1)
                    $fatal(1,"end_test requires stopped input and ready output");
                if(expected.size()!=0)
                    $fatal(1,"missing response at end of test");
                $display("PASS: all accepted transactions checked");
                $finish;
            end
        end
    end
endmodule
```

The queue checks each accepted result against wide signed arithmetic. The stall check verifies validity and data across stalled cycles, except when reset cancels the transaction. The final empty-queue check detects missing responses; the total-cycle watchdog also catches a test or DUT that never finishes. Set MAX_CYCLES above the planned test duration—arbitrary permanent downstream stalls do not imply a finite response-time guarantee.

After the last input, stop offering inputs and set out_ready high. For these two references, sixteen clocks is a conservative drain window because each holds at most one transaction. Then assert end_test. A deeper implementation needs a drain bound derived from its maximum outstanding work and latency.

```systemverilog
// End-of-stimulus sequence inside the testbench driver:
@(negedge clk);
in_valid=0;
out_ready=1;
repeat(16) @(negedge clk);
end_test=1;  // Monitor checks that all accepted work completed.
```

### Checkpoint: exercise the complete transaction contract

Test zeros, signed extrema, mixed signs, random pairs, fourth-product-only vectors, continuous requests, input bubbles, prolonged output stalls and reset during an operation. Check no duplication, loss or reordering. During reset, both the DUT and reference discard unfinished work.

Compare serial and parallel results for the same accepted vectors, allowing different acceptance and completion cycles. A test that merely compares outputs when they happen is insufficient: also verify that all required outputs happen.

### Integration and implementation evidence

Connect operand/result registers through MMIO or transfer vectors through FIFO/DMA streams. The processor configures and controls the accelerator; memory layout, stride, packing, alignment and cache coherence govern data movement.

At 100 million vectors/s, eight input bytes and three packed output bytes require at least 1.1 GB/s, ignoring overhead. A four-byte output slot instead requires 1.2 GB/s. Document the actual bus packing rather than assuming a three-byte write. Timing or bandwidth can reduce the ideal arithmetic rate.

For each design, show one waveform, an independent test trace and an actual resource/timing report. State bit widths, acceptance edges, reset behavior, II, latency and the critical path. Fmax claims require correctly constrained implementation timing; a table with N/A is better than invented PPA. MLPerf illustrates why workload, accuracy, latency and power protocols matter [13]; this exercise is not an MLPerf submission.

A fuller design-review submission can combine RTL, testbench, block diagram, cycle schedule, directed/random results, implementation report, AI audit log and a three-minute explanation. An instructor open-PDK demonstration is an additional implementation illustration; fabrication is not required.

## Wednesday May 5 — Final cumulative synthesis

Use the following new practice examples to connect levels of design. They are not actual examination items or predictions of the 2027 test. Explain each result and draw the associated circuit or timing trace before consulting the worked answer.

### 1. Numbers, signedness and arithmetic width

Interpret 8'h9C as unsigned 156 and signed −100. Exact addition of two unsigned eight-bit numbers requires nine bits. Re-derive why four signed INT8 products require an eighteen-bit exact result.

For a=0x90 and b=0xB0, unsigned addition is 144+176=320=0x140: the eight-bit result is 0x40 with carry=1. Signed addition is −112+(−80)=−192, which cannot fit; overflow=1. Carry and signed overflow answer different questions.

### 2. Logic, devices, muxes and comparators

For A,B,C, F=Σm(1,3,5,7) reduces to C. A majority function is AB+AC+BC; implement it with NAND product terms followed by a three-input NAND. A NAND2 CMOS gate uses series NMOS and parallel PMOS; tie NAND inputs together to make NOT. High-Z means a disconnected driver, not logic high.

A balanced 16:1 mux tree uses fifteen 2:1 cells and four levels. Selecting one of eight 16-bit words uses seven word-wide 2:1 muxes and three levels. Add an unsigned threshold comparison, derive GT from the highest unequal bit or a declared-unsigned RTL comparison, and specify how an independent valid signal masks an alert. All three-bit selections are valid for eight entries.

### 3. Sequential timing and physical constraints

With C-Q max 0.6 ns, combinational/wire max 5.4 ns and setup 0.5 ns, T≥6.5 ns and Fmax≈153.85 MHz. At 100 MHz, setup slack is 3.5 ns. A minimum path of 0.1+0.1=0.2 ns against 0.3 ns hold has −0.1 ns slack; reducing frequency does not fix same-edge hold.

For a second case, launch max 0.5 ns, path max 6 ns, setup 0.8 ns, uncertainty 0.2 ns and positive capture skew 0.3 ns give T≥7.2 ns, or about 138.9 MHz. With launch min 0.12 ns, path min 0.08 ns, hold 0.20 ns and hold uncertainty 0.05 ns, hold slack is 0.20−(0.20+0.05+0.30)=−0.35 ns. Fix minimum delay or skew under the stated model.

### 4. FSMs, accepted samples and stable results

An overlapping 101 detector sees two hits in 10101. If inputs have valid gaps, advance state only on accepted bits and clear a one-cycle pulse otherwise. Draw an enabled register as a mux selecting q or d before the D flip-flop.

For a frame of 32 unsigned ten-bit samples, maximum sum is 32736, requiring fifteen bits. Design IDLE→RUN→HOLD; count only accepted samples and output mean=`next_sum[14:5]` on the final acceptance. Include that final sample, even after a long bubble. HOLD must keep mean/valid stable until acceptance; reset cancels the frame.

### 5. FIFO occupancy and memory timing

A depth-eight FIFO has occupancy 0…8, requiring four count bits; address pointers need three. Equal read/write pointers alone do not distinguish full from empty.

In a conservative FIFO, a full queue cannot push on the same edge as the pop that frees space; an empty queue cannot pop on the first push edge. Other contracts can allow simultaneous operations but require different logic. Explain why resetting pointers/count can suffice without clearing every memory word. For synchronous RAM, add an output register or prefetch and define show-ahead behavior.

### 6. Processor semantics, forwarding and flush

Trace `LW x4,0(x8); ADD x5,x4,x9; SW x5,4(x8)` with x8=128, Mem32[128]=40 and x9=2. The final values are x5=42 and Mem32[132]=42. Under the Week 14 model, insert one immediate load-use stall, forward loaded data to ADD, and forward the ADD result along the store-data path.

A taken branch resolved in EX invalidates its two younger wrong-path instructions; older work remains valid and no wrong-path store writes. Ten independent five-stage instructions take fourteen cycles. One additional bubble and two wrong-path slots give seventeen under the simplified no-overlap assumption.

#### A64 transfer checkpoint

Use the same initial values in A64: X8=128, W9=2 and Mem32[128]=40.

```assembly
LDR W4, [X8]
ADD W5, W4, W9
STR W5, [X8, #4]
CMP W5, #42
B.EQ matched
MOV W5, #0
matched:
```

The final stored word is 42, W5 remains 42, and Z=1 makes the branch taken. Explain the W/X relationship, why X0 is not the zero register, and which operation writes condition flags [18]. Identify the load-to-add RAW dependence and the CMP-to-branch flag dependence. Do not assign a stall count until the particular pipeline and forwarding rules are stated.

### 7. Cache fields, conflict traces and AMAT

For 1 KiB data, 16-byte lines, two ways and 32-bit byte addresses, derive 32 sets, five index bits, four offset bits and 23 tag bits. Alternating 0x10 and 0x410 conflicts in the direct-mapped counterpart but fits in the two-way cache.

For 2 KiB data, 32-byte lines and two ways, derive 32 sets, five offset bits, five index bits and 22 tag bits. Addresses 0x20 and 0x420 select the same set with different tags; their first touches miss, then repetition hits if both ways remain available. Three competing blocks can cause conflict misses. Explain compulsory, capacity and conflict using the stated reference model.

If hit time is 1 ns, miss rate 5% and **additional** miss penalty 20 ns, AMAT=1+0.05×20=2 ns. State which time is already included before summing penalties.

### 8. Renaming, parallelism and design tradeoffs

A long load writes x3, a consumer reads x3, and a younger independent ADD overwrites x3. Rename the load's destination P20; its consumer keeps P20; the younger ADD gets P21. Renaming removes WAR/WAW name constraints, while the RAW consumer still waits. The ROB retires load, consumer and younger ADD in that order, regardless of completion order.

GPU tensor/MAC arrays use digital arithmetic arranged for parallelism and reuse; they are not simply a faster scalar CPU. Explain the compute layout, memory traffic, precision and synchronization.

Compare a shared operator with II=4 at 120 MHz (30 million transactions/s) against a parallel design with II=1 at 80 MHz (80 million/s). A 40-million/s requirement favors the parallel design under those capacities, provided input and output can sustain it. Area, energy, timing and contract correctness still need evidence.

![Cumulative system overview](fig_review.svg)

*Figure 2. Gates form datapaths, registers and FSMs provide temporal behavior, memories queue and locate data, and processors/accelerators orchestrate computations. Every stage needs reference checks, interface contracts and timing.*

### Final design checklist

- Specification: inputs, outputs, bit widths/sign, invalid input, reset and clock domain.
- Logic: truth table, Boolean equations, combinational paths, hierarchy and alternative architecture.
- Sequential: states, next-state equations, register enable, simultaneous updates, latency and initiation interval.
- Verification: independent reference, boundary cases, ordering, stall/reset, assertions, counterexamples.
- Implementation: constraints, setup and hold, utilization, approximate versus measured results, technology-specific assumptions.
- System: memory traffic, instruction semantics, cache behavior, control hazards, parallelism and precision.

The Boolean model supports derivation; CMOS and timing make it physically realizable; state coordinates events; architecture organizes reusable computation. AI can propose RTL or search choices, but independent checks and implementation evidence remain the engineer's responsibility.

Review the weekly examples, draw diagrams, run the reference designs in the course simulation workflow, and explain the results in your own words. Be ready to derive a small design from a new specification.

**Exam period reminder:** UH study period May 6–7; final examination period May 10–14 [1]. The course page lists the ECE 260 final exam on Friday, May 14, 9:45–11:45 a.m. HST (room TBD); refer to the course page for updates and to the instructor’s announcements for permitted materials and scope. No new required topic during study period.

## References and further reading

- [1] UH Mānoa Registrar, [Spring 2027 Academic Calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/).
- [13] MLCommons, [MLPerf Inference: Edge](https://mlcommons.org/benchmarks/inference-edge/). Compare metrics only within appropriate workload, accuracy and measurement conditions.
- [18] Arm, [A64 Instruction Set Architecture Guide](https://documentation-service.arm.com/static/656f49c7130be919349bb533); see the [Week 13 comparison](../week_13/#arm-aarch64-comparison-the-same-task-a-different-isa) for the register and branch conventions used here.


*2026 teaching emphasis: Cumulative review and RTL-centered assessment outcomes. All practice problems here are instructional, not the actual 2027 exam.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
