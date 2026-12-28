---
draft: false
title: 'Week 08: Finite state machines and protocol controllers'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 08 — Finite state machines and protocol controllers.
tags:
- teaching
- ece260
- lecture notes
weight: 8
---

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Mar 1, 3, 5 | Theme:** State is the minimum memory needed to implement a contract.

## Connection to the course

**Builds on:** [Week 7](../week_07/) introduced state registers, clock edges and timing. Combinational next-state logic plus those registers forms an FSM.

**This week:** Turn remembered history into a controller, then connect that controller to a small datapath.

**Next connection:** [Week 9](../week_09/) develops the register/counter/shift primitives and physical SPI timing used here; Week 11 assembles them into complete RTL algorithms.

### Learning goals

- Derive a Moore or Mealy FSM from a behavioral contract and state what each state remembers.
- Translate a state diagram into RTL and verify output timing, overlap and reset behavior.
- Combine a controller with registers/counters to remember completions and sequence serial transfers.

## Monday Mar 1 — FSM specifications and state diagrams

### Identify the history that matters

A serial lock must remember previous bits, unlike a parallel lock. State records the useful history, not every past input. An FSM contains a state register, combinational next-state logic and output logic. State what is sampled at an edge and when each output is valid.

| FSM output type | Depends on | Timing consideration |
|---|---|---|
| Moore | Current state | A physical state decoder can still glitch; register an output if the interface needs it. |
| Mealy | Current state and input | A combinational output can respond before the next edge; registration aligns it to sampled input. |

### Example: overlapping 101 detector

![Overlapping 101 Mealy sequence detector](fig_fsm.svg)

*Figure 1. A remembers no useful prefix, B remembers 1, C remembers 10. Arc labels show x/hit. C on 1 returns to B for overlap.*

| State (encoding) | x=0 → next,h | x=1 → next,h |
|---|---|---|
| A (00) | A,0 | B,0 |
| B (01) | C,0 | B,0 |
| C (10) | A,0 | B,1 |
| unused 11 | A,0 | A,0 |

From the truth table, D1=~s1·s0·~x, D0=x·~(s1s0), hit=s1·~s0·x. For 10101 the pre-edge hit is 1 at sample edges 3 and 5. If output is registered at the same edge, its high pulse is visible after those edges. Distinguish observation conventions.

A means no useful prefix; B remembers 1; C remembers 10. On a hit, retain the suffix 1 by returning to B. This allows 10101 to produce hits on samples 3 and 5.

![Sequence detector values before and after each sample edge](fig_detect_wave.svg)

*Figure 2. Each column is one sampling event for 10101. C is the state just before edges 3 and 5; the corresponding post-edge registered hit is high. This table separates pre-edge observations from post-edge register values.*

For a Moore version add a state D representing the completed pattern. Output hit=1 in D; from D, x=0 goes to C, x=1 to B so overlap remains possible. D can be reached only after accepting the last bit. That additional state creates an output timing distinction but does not inherently guarantee physical glitch-free decoding. Binary encoding four states requires 2 bits; one-hot encoding uses four FFs and often simpler logic. Synthesis may re-encode and choose hardware based on target.

### Choose an encoding and recovery policy

Three states need at least two binary bits or three one-hot bits. One-hot encoding can simplify decoding and suit an FPGA; binary encoding can save flip-flops. Neither is always superior. The table defines recovery for unused binary code 11. Synthesis may re-encode or optimize illegal states, so safe-state claims require the appropriate tool support.

## Wednesday Mar 3 — Writing and verifying FSM RTL

### Implement one registered-output detector

Separate the state register, next-state logic and output decision. The following design registers hit at the same edge that samples x. It samples one input bit on every non-reset rising edge; it has no in_valid input.

```systemverilog
module detect101_registered(input logic clk,rst,x,output logic hit);
    typedef enum logic [1:0] {A,B,C} state_t;
    state_t state,next;
    logic hit_next;
    always_comb begin
        next=A; hit_next=0;
        case(state)
            A: next=x?B:A;
            B: next=x?B:C;
            C: begin next=x?B:A; hit_next=x; end
            default: next=A;
        endcase
    end
    always_ff @(posedge clk) begin
        if(rst) begin state<=A; hit<=0; end
        else begin state<=next; hit<=hit_next; end
    end
endmodule
```

### Verify with an independent sliding window

```systemverilog
`timescale 1ns/1ps
module tb_detect101;
    logic clk=0,rst=1,x=0,hit;
    logic [2:0] hist;
    logic [7:0] stream=8'b11010101;
    detect101_registered dut(.*);
    always #5 clk=~clk;
    initial begin
        hist=0;
        @(posedge clk); #1;
        if(hit!==0) $fatal(1,"reset");
        for(int i=7;i>=0;i--) begin
            @(negedge clk); rst=0; x=stream[i];
            hist={hist[1:0],x};
            @(posedge clk); #1;
            if(hit!==(hist==3'b101)) $fatal(1,"index %0d",i);
        end
        @(negedge clk); rst=1;
        @(posedge clk); #1;
        if(hit!==0) $fatal(1,"reset again");
        $display("PASS"); $finish;
    end
endmodule
```

The reference sliding window is structurally different from the FSM. It checks overlap without reproducing the transition logic. Extend it to random streams, all-zero, all-one, reset in C, and back-to-back patterns. A reset asserted synchronously changes state at the edge, not immediately.

For another directed trace, 0010101 must produce hits after samples 5 and 7. Reset during a partial match—for example, after prefix 10 but before the final 1—must discard that history. A scoreboard should track accepted bits, reset its history, and require at least three observed bits before declaring a match.

Assertions should check no hit after a reset edge, no false hit, and exactly one hit per occurrence. Concurrent assertions sample before nonblocking updates, so align the temporal property with that convention. The directed test above samples after those updates.

### Check: add input-valid and reason about properties

**AI critique:** common errors are non-overlap, missing reset, output latching, state change on no input-valid. Revise interface to include in_valid; when false, state holds and hit must clear. Test input gaps, back-to-back hits, reset mid-stream.
**Formal note:** properties may be safety (no false hit) or liveness (something eventually happens under fairness). Small FSM can be exhaustively explored; formal equivalence requires aligned observable latency and reset.

### From FSM to an algorithmic state machine

Consider a controller for a device using request, busy, done and result-ready. Define the acceptance event in IDLE and guarantee the controller stays in WAIT until completion. In HOLD, assert result-valid until consumer-ready, then allow a new operation. This is more robust than a one-cycle pulse if a consumer can stall. The datapath holds output stable while valid; state transition conditions use status signals, not software delay statements.

![Request/run/wait/result-hold FSM](fig_request.svg)

*Figure 3. State and status decide actions. A request accepted at IDLE starts work; result-hold permits arbitrary downstream delay.*

Use req_ready for accepting a new request and out_ready for accepting the result. These are separate interface signals. If a device can finish during the RUN launch cycle, extend the completion contract so the controller cannot miss that event.

### Application: remember worker completions

Four workers are launched together and complete at different cycles. The controller should remember early done pulses, wait for the final one, then commit results. Assume worker completions are synchronous, belong to the active operation, arrive after the start edge, and results remain stable until commit. If workers have different clocks, use a correctly designed handshake before this block.

```systemverilog
module worker_barrier(input logic clk,rst,start,
    input logic [3:0] done,
    output logic ready,busy,commit);
    typedef enum logic [1:0] {IDLE,RUN,COMMIT} state_t;
    state_t state;
    logic [3:0] seen;
    assign ready=(state==IDLE);
    assign busy=(state==RUN);
    assign commit=(state==COMMIT);
    always_ff @(posedge clk) begin
        if(rst) begin state<=IDLE; seen<='0; end
        else case(state)
            IDLE: if(start) begin seen<='0; state<=RUN; end
            RUN: begin
                seen<=seen|done;
                if (&(seen|done)) state<=COMMIT;
            end
            COMMIT: state<=IDLE;
            default: begin state<=IDLE; seen<='0; end
        endcase
    end
endmodule
```

| Cycle | done[3:0] | seen after edge | state after edge |
|---|---|---|---|
| E0 start | 0000 | 0000 | RUN |
| E1 | 0000 | 0000 | RUN |
| E2 | 0001 | 0001 | RUN |
| E3 | 0110 | 0111 | RUN |
| E4 | 0000 | 0111 | RUN |
| E5 | 1000 | 1111 | COMMIT |
| E6 | 0000 | 1111 | IDLE |

A simple AND of done pulses fails because pulses need not overlap. Testing old seen alone introduces an unnecessary cycle; testing seen|done includes current completions. A timeout may identify lack of progress but cannot declare incomplete work correct. Design reset, late results, cancellation, operation IDs and backpressure explicitly in real systems.

## Friday Mar 5 — FSM plus datapath: SPI-like frame controller

### Prerequisite preview: registers, shifting and counting

The controller supplies the sequence; a small datapath stores and moves the byte. An 8-bit register captures the requested byte. A shift register moves the old bits by one position per shift-enable event. A 3-bit counter records sample indices 0 through 7, so index 7 denotes the eighth sample.

For MSB-first reception, q_next={q[6:0],serial_in}: the new bit enters q[0], and old q[0] moves to q[1]. Keep the register unchanged when no shift is accepted. These are synchronous state updates, not software loops. [Week 9’s register and counter examples](../week_09/#monday-mar-8--registers-counters-and-shifters) develop their RTL and boundary cases.

### Specify a Mode-0 transmit transaction

Explain SPI has a clock, data in/out and select; exact timing is device-specific. For a simplified CPOL=0, CPHA=0, MSB-first master, CS_n low during transaction, data must be ready before rising sample edge; falling edge can advance data. Use a system clock with clock-enable/divider, not scattered derived fabric clocks for logic. For 8-bit transmitter:

- IDLE: CS_n=1, SCLK=0; accept start and latch byte.
- LOAD: assert CS_n=0, drive bit7, allow setup.
- RISE: set SCLK=1, receiver samples current bit.
- FALL: set SCLK=0, advance shift/count, or finish after 8th falling edge.
- DONE: deassert CS_n after specified hold, pulse done; return IDLE.
Use explicit phase and system-clock timing; signal validity is an external I/O contract, not a guarantee from RTL alone.

### Trace the eighth sample and completion

**Board trace:** 0xB2 = 10110010. First samples: 1,0,1,1,... eighth=0. Counter tracks 0..7 with transition after sample index 7 (the eighth sample); completion cannot occur at count=8 if counter width is 3 and wraps. On reset, CS_n=1, clock=0, forget partial frame. New start during busy ignored or held by ready handshake; define it.

**Suggested practice:** FSM serial pattern detector or SPI-like transaction controller; waveform reset, input gaps, overlap, exact number of sample edges and idle behavior. Use state diagram, state table, next-state/output logic and independent TB. Optional synth check one-hot vs binary (actual data).
**Extension:** real peripheral setup, hold and minimum CS timings require datasheet and board validation; a timing diagram is a protocol specification.

### Connect the controller to a receive datapath

A simple SPI receiver in Mode 0 samples MOSI at each rising SCLK edge while CS_n=0. To receive a byte, clear count at frame start, shift each sampled bit into a register and indicate completion after eight accepted bits. A frame ended early is invalid. An SPI bus at an unrelated clock domain should capture in its own clock or use a properly engineered sampling/CDC design before transferring the byte. The next week analyzes physical signals and serial timing in depth.

*2026 teaching emphasis: Sequence detection, request/run/wait control and sticky completion controller.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
