---
draft: false
title: 'Week 11: RTL datapaths, streaming memory and Midterm II review'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 11 — RTL datapaths, streaming memory and Midterm II review.
tags:
- teaching
- ece260
- lecture notes
weight: 11
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Mar 22, 24 (Mar 26 holiday) | Theme:** A system is a controller plus datapath and explicit interfaces.

**Outcomes:** Partition controller/datapath; schedule register transfers; reason about resource sharing and initiation interval; design synchronous FIFO occupancy; understand ready/valid and verification properties.

## Monday Mar 22 — RTL design and algorithmic state machines


Register transfers describe state updates at clock edges (R←f(inputs,old registers)). Draw a datapath for y=(a+b)+(c+d) with four unsigned 12-bit samples. Parallel implementation: two 13-bit partial adders, one 14-bit final adder; option to pipeline between. Shared implementation: capture operands at E0; one 14-bit adder with muxed inputs, partial0 E1, partial1 E2, final result E3. State table:
| State | mux select | register enable | next |
|---|---|---|---|
| IDLE | — | operand regs if request accepted | ADD_AB if accept |
| ADD_AB | a,b | partial0 | ADD_CD |
| ADD_CD | c,d | partial1 | ADD_Y |
| ADD_Y | p0,p1 | result | IDLE |
Accept next E4 if no output stalls, II=4 cycles, latency from E0 to E3=3 periods. If input every 2 cycles, backlog grows even with FIFO. A finite buffer absorbs bursts, not a sustained service deficit. Make students explicitly label acceptance and result availability edges. 
Digital design ASM chart: state box (unconditional actions), decision box (condition), conditional outputs; state transitions occur each clock. Controller generates mux selects, enables, op and handshake. Datapath returns comparison/status flags.
```systemverilog
// Datapath fragment. Each operand is widened before arithmetic.
always_comb begin
  lhs = '0; rhs = '0; // 14-bit
  case (state)
    ADD_AB: begin lhs={2'b0,a_q}; rhs={2'b0,b_q}; end
    ADD_CD: begin lhs={2'b0,c_q}; rhs={2'b0,d_q}; end
    ADD_Y:  begin lhs={1'b0,p0}; rhs={1'b0,p1}; end
    default: begin end
  endcase
end
assign sum = lhs + rhs;
```
Ready/valid transfers exactly when both high at rising edge. Producer asserting valid must keep data stable until accepted. Consumer may deassert ready. Distinguish a transient done pulse (consumer always accepts) from a valid-held response. A register slice can break long combinational backpressure paths; don't create combinational loops.

## Wednesday Mar 24 — FIFO, memory and sequential review


Design 4-entry synchronous FIFO. Array stores words, write/read pointers modulo4, count 0…4 (3 bits). Define conservative protocol: in_ready=(count<4), out_valid=(count>0), push=in_ready AND in_valid, pop=out_valid AND out_ready. No bypass on empty, no acceptance of push while full even if pop (conservative; faster designs permit simultaneous exchange). count_next=count+push−pop; pointers advance only on accepted operation. FIFO head must hold under downstream stall; RAM with synchronous read needs output staging, so explain show-ahead data validity contract and inference differences. Do not clear every data word on reset unless required; empty flag makes stale words inaccessible.

| Before edge | input / ready consumer | accepted | After queue |
|---|---|---|---|
| [] | A / 0 | push A | [A] |
| [A] | B / 1 | push B, pop A | [B] |
| [B] | C / 0 | push C | [B,C] |
| [B,C] | D / 0 | push D | [B,C,D] |
| [B,C,D] | E / 0 | push E | [B,C,D,E] |
| [B,C,D,E] | F / 1 | pop B only | [C,D,E] |
| [C,D,E] | F / 1 | push F, pop C | [D,E,F] |

**Verification:** independent queue in testbench; push on accepted input, compare popped head only on accepted output. Directed tests reset, full, empty, same-cycle push/pop, long backpressure, wraparound, varying values. Count never outside [0,4]; no pop empty; ordering and no drop/duplicate. Property example (for standard sampled SVA with reset):
```systemverilog
assert property (@(posedge clk) disable iff (rst)
   out_valid && !out_ready |=> out_valid && $stable(out_data));
```
Bounded formal can find short counterexample; unbounded proof with correct model and assumptions is stronger, but does not cover analog timing or unstated behavior [4]. Use cover to show full/wrap/pop cases reached; assumptions must not prohibit traffic. AI's testbench can accidentally exclude the case that reveals corruption.

**Review questions:** Why nonblocking? simultaneous old-state sampling; 4ns path+.5ns C-Q+.5ns setup → T≥5ns; 4-state binary FSM needs 2 FF or one-hot 4; synchronizer cannot ensure bus coherence; full-to-pop FIFO above stalls input. ASM: identify muxes and enables for resource sharing.

**Suggested practice:** synchronous FIFO plus testbench queue; compare intended memory inference and latency. Package design log including reset, widths, acceptance and property assumptions. Review supports Midterm II; format and date independent.

## References and further reading

- [4] YosysHQ, [SymbiYosys](https://yosyshq.readthedocs.io/projects/sby/en/latest/).

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
