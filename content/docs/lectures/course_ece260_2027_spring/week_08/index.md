---
draft: false
title: 'Week 08: Finite state machines and protocol controllers'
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

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Mar 1, 3, 5 | Theme:** State is the minimum memory needed to implement a contract.

**Outcomes:** Derive Moore/Mealy state diagrams and transitions; encode states and design RTL; use counters with FSMs; verify safety/recovery behavior; explain controller architecture.

## Monday Mar 1 — FSM specifications and state diagrams


State captures the necessary past, not every past input. Moore output depends only on current state; Mealy output depends on state and input. Be explicit about when input is sampled and when an output is valid. For serial overlapping pattern 101, Mealy states S0(no relevant suffix), S1(suffix '1'), S10(suffix '10'). 
| State | x=0, next / hit | x=1, next / hit |
|---|---|---|
| S0 | S0/0 | S1/0 |
| S1 | S10/0 | S1/0 |
| S10 | S0/0 | S1/1 |
Sequence 1 0 1 0 1 gives hits on bits 3 and 5. On a hit retain suffix '1' to support overlap. For Moore, add a detection state whose output is high and whose outgoing transitions preserve suffix behavior. Mealy combinational output may react to input changes before next edge; registering it creates well-defined edge-aligned pulse.

State encoding: three states require ≥2 binary bits, or one-hot three bits; one-hot can simplify decode and suit FPGA, binary can save FFs in ASIC. Not always superior. Unused binary encodings need a recovery policy; synthesis optimization may treat illegal states differently. Safe-state claims need appropriate tool support.

### FSMs: from history to states, equations and timing

A serial lock needs memory of previous bits, unlike a parallel digital lock. A finite-state machine is a state register plus next-state combinational logic and output logic. Moore output depends on state only; Mealy output also depends on current input. A combinational state decoder can glitch; register an output when the external contract demands a full-cycle pulse.

![Overlapping 101 Mealy sequence detector](fig_fsm.svg)

*Figure 1. A remembers no useful prefix, B remembers 1, C remembers 10. Arc labels show x/hit. C on 1 returns to B for overlap.*

| State (encoding) | x=0 → next,h | x=1 → next,h |
|---|---|---|
| A (00) | A,0 | B,0 |
| B (01) | C,0 | B,0 |
| C (10) | A,0 | B,1 |
| unused 11 | A,0 | A,0 |

From the truth table, D1=~s1·s0·~x, D0=x·~(s1s0), hit=s1·~s0·x. For 10101 the pre-edge hit is 1 at sample edges 3 and 5. If output is registered at the same edge, its high pulse is visible after those edges. Distinguish observation conventions.

![Sequence detector trace](fig_detect_wave.svg)

*Figure 2. Sample bits 10101; C is the present state just before the third and fifth accept edges. The registered hit reflects those sampled completions during the following interval.*

For a Moore version add a state D representing the completed pattern. Output hit=1 in D; from D, x=0 goes to C, x=1 to B so overlap remains possible. D can be reached only after accepting the last bit. That additional state creates an output timing distinction but does not inherently guarantee physical glitch-free decoding. Binary encoding four states requires 2 bits; one-hot encoding uses four FFs and often simpler logic. Synthesis may re-encode and choose hardware based on target.

## Wednesday Mar 3 — Writing and verifying FSM RTL


Three blocks: state register, next-state logic, output (registered or combinational). The following registers hit so the pulse reflects the input accepted at the active edge:
```systemverilog
module detect101(input logic clk, rst, x, output logic hit);
  typedef enum logic [1:0] {S0, S1, S10} state_t;
  state_t st, ns;
  logic found;
  always_comb begin
    ns = S0; found = 1'b0;
    case (st)
      S0:  ns = x ? S1 : S0;
      S1:  ns = x ? S1 : S10;
      S10: begin ns = x ? S1 : S0; found = x; end
      default: ns = S0;
    endcase
  end
  always_ff @(posedge clk) begin
    if (rst) begin st <= S0; hit <= 1'b0; end
    else begin st <= ns; hit <= found; end
  end
endmodule
```
Write expected trace of 0010101; hits after sampled bits 5 and 7. Test reset during partial match (e.g., prefix 10 then reset before 1→no hit). Independent scoreboard shift three accepted input bits and compare after each new bit, with history reset and at least three bits observed. Assertions: no hit during reset after edge; hits only when last 3 accepted bits equal 101; every occurrence yields exactly one hit. Use clock sampling carefully; concurrent assertions sample pre-NBA values unless using proper temporal relation. A simple directed test should sample output after NBA updates.

**AI critique:** common errors are non-overlap, missing reset, output latching, state change on no input-valid. Revise interface to include in_valid; when false, state holds and hit must clear. Test input gaps, back-to-back hits, reset mid-stream. 
**Formal note:** properties may be safety (no false hit) or liveness (something eventually happens under fairness). Small FSM can be exhaustively explored; formal equivalence requires aligned observable latency and reset.

### A complete registered-output sequence detector and verification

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

### From FSM to an algorithmic state machine

Consider a controller for a device using request, busy, done and result-ready. Define the acceptance event in IDLE and guarantee the controller stays in WAIT until completion. In HOLD, assert result-valid until consumer-ready, then allow a new operation. This is more robust than a one-cycle pulse if a consumer can stall. The datapath holds output stable while valid; state transition conditions use status signals, not software delay statements.

![Request/run/wait/result-hold FSM](fig_request.svg)

*Figure 3. State and status decide actions. A request accepted at IDLE starts work; result-hold permits arbitrary downstream delay.*

## Friday Mar 5 — FSM plus datapath: SPI-like frame controller


Explain SPI has a clock, data in/out and select; exact timing is device-specific. For a simplified CPOL=0, CPHA=0, MSB-first master, CS_n low during transaction, data must be ready before rising sample edge; falling edge can advance data. Use a system clock with clock-enable/divider, not scattered derived fabric clocks for logic. For 8-bit transmitter:
- IDLE: CS_n=1, SCLK=0; accept start and latch byte.
- LOAD: assert CS_n=0, drive bit7, allow setup.
- RISE: set SCLK=1, receiver samples current bit.
- FALL: set SCLK=0, advance shift/count, or finish after 8th falling edge.
- DONE: deassert CS_n after specified hold, pulse done; return IDLE.
Use explicit phase and system-clock timing; signal validity is an external I/O contract, not a guarantee from RTL alone. 

**Board trace:** 0xB2 = 10110010. First samples: 1,0,1,1,... eighth=0. Counter tracks 0..7 with transition after bit7 (8 total); completion cannot occur at count=8 if counter width is 3 and wraps. On reset, CS_n=1, clock=0, forget partial frame. New start during busy ignored or held by ready handshake; define it.

**Suggested practice:** FSM serial pattern detector or SPI-like transaction controller; waveform reset, input gaps, overlap, exact number of sample edges and idle behavior. Use state diagram, state table, next-state/output logic and independent TB. Optional synth check one-hot vs binary (actual data).
**Extension:** real peripheral setup, hold and minimum CS timings require datasheet and board validation; a timing diagram is a protocol specification.

### Completion controller inspired by the 2026 synchronization lecture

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

### SPI framing state and datapath

A simple SPI receiver in Mode 0 samples MOSI at each rising SCLK edge while CS_n=0. To receive a byte, clear count at frame start, shift each sampled bit into a register and indicate completion after eight accepted bits. A frame ended early is invalid. An SPI bus at an unrelated clock domain should capture in its own clock or use a properly engineered sampling/CDC design before transferring the byte. The next week analyzes physical signals and serial timing in depth.


*2026 teaching emphasis: Sequence detection, request/run/wait control and sticky completion controller.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

