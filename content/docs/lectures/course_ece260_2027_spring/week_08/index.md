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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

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

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
