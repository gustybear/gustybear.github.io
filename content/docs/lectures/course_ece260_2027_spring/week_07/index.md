---
draft: false
title: 'Week 07: Latches, flip-flops, clocks and timing'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 07 — Latches, flip-flops, clocks and timing.
tags:
- teaching
- ece260
- lecture notes
weight: 7
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Feb 22, 24 | Theme:** State stores the past; timing disciplines its change. February 26 is the tentative Midterm I date; the supplementary section below is not an additional scheduled lecture.

**Outcomes:** Distinguish latch vs FF; trace synchronous updates; calculate setup/hold slack; explain reset and metastability; model registered logic correctly.

## Monday Feb 22 — Feedback, latches and flip-flops


Combinational y=f(x). Sequential Q_next=F(Q,x), output may be G(Q) or G(Q,x). For active-high cross-coupled NOR SR latch, S=1,R=0 sets; S=0,R=1 resets; 00 holds; 11 forces both outputs low and release may settle unpredictably. NAND SR active-low input polarity is different. A gated D latch removes illegal control combination by deriving S from D·EN and R from ~D·EN. D latch is transparent while enabled; rising-edge D FF samples at edge and updates after clock-to-Q. Two opposite-phase latch stages offer an intuitive FF model; implementation details vary.

For D FF Q_next=D. T FF Q_next=Q XOR T. JK FF Q_next=J¬Q+¬KQ. A counter uses next-state logic plus FF, not a mathematically instantaneous change. Compare D latch with edge-triggered symbol and waveform. 
```systemverilog
always_ff @(posedge clk) begin
  if (rst) begin q1 <= 1'b0; q2 <= 1'b0; end
  else begin q1 <= d; q2 <= q1; end
end
```
Trace from reset (0,0), D at four subsequent edges 1,0,1,1 gives (1,0),(0,1),(1,0),(1,1). FFs update simultaneously from prior state; nonblocking assignments express this. Blocking assignment in such a simulation can accidentally make q2 see newly assigned q1.

**Board:** design a sticky warning (reset clears, event sets; else hold). D=¬rst·(Q+event) for synchronous active-high reset. Test reset and event simultaneously →0 by contract. Explain why a forgotten default in combinational process creates memory, while a skipped assignment to a clocked FF can intentionally express clock enable.

## Wednesday Feb 24 — Timing: setup, hold, slack and clock frequency


Draw launch FF → combinational + interconnect → capture FF. Under a single ideal clock (zero skew/uncertainty), setup condition T_clk ≥ t_cq,max + t_path,max + t_setup; hold t_cq,min+t_path,min ≥ t_hold. Setup slack=T_clk−sum. Hold slack=min sum−hold. At t_cq=.8ns, path=5.2ns, setup=1ns, T_min=7ns, f_max≈142.9MHz; at 125MHz (8ns), setup slack 1ns. Min delays .15ns+.10ns, hold .40ns ⇒ slack −.15ns. Lower frequency may fix setup but does not fix same-edge hold under this model.

If positive clock skew Δ = capture clock arrival minus launch clock arrival, setup allows T+Δ and hold requires hold+Δ; jitter/uncertainty reduce margins. Real STA uses libraries, constraints, multiple corners and propagated clocks. Synthesis estimates routing; post-route STA is more credible for timing closure [2]. A single worst slack number needs context: clock group, setup/hold analysis, path and constraints.

**Demo:** create 10ns clock in Vivado for real clk port; inspect path report, data arrival and required times. Explain no timing assertion can rescue incorrect clock constraints; unconstrained paths need design review. XDC example: create_clock -name sys_clk -period 10.0 [get_ports clk]. Assumes correct port and independent system clock. Board I/O timing constraints are separate.

**Question:** With two stages each 4ns logic and .8ns register overhead, at ideal no skew, clock 4.8ns instead of one 8.8ns stage. Throughput rises; latency in cycles rises. Include routing/clock overhead and balance.

## Supplementary reading — Reset, metastability and asynchronous inputs


Synchronous reset sampled only at clock edge; asynchronous reset asserts independent of clock, and release must be managed per domain to avoid recovery/removal hazards. Use synchronized release when architecture calls for it. A real asynchronous signal may violate FF setup/hold; metastability is analog uncertain resolution, not simply a simulator X. A two-flop chain clocked by destination reduces propagation probability but never guarantees zero failures.
```systemverilog
(* ASYNC_REG = "TRUE" *) logic meta, sync_d;
always_ff @(posedge clk) begin
  meta <= async_in;
  sync_d <= meta;
end
```
Use only sync_d downstream; during startup it must be ignored until settled or reset strategy applied. The tool attribute is vendor-specific; check constraints. Two FFs introduce approximately two destination sampling edges of latency. Very short pulse may be missed; pulse stretching/toggle or handshake is needed depending on event rate. Independently synchronizing each bit of a bus may produce mixed words. Button debounce solves mechanical bounce, not metastability.

**Board:** A source changes 0111→1000; four bits cross domains. If MSB arrives before lower bits, capture 1111; a 2-FF chain per bit does not ensure coherence. Handshake holds entire payload stable until ack, or use async FIFO. 
**Practical discussion:** relate clock and synchronization costs to hardware and larger AI compute systems; distributed all-reduce/barriers are higher-layer phenomena, not physical FF metastability. Both illustrate coordination overhead, but do not conflate them.

**AI review:** ask for a synchronized edge detector. Independently inspect that first stage is not used, detection occurs only after second stage using delayed synchronized value, and reset assumptions are explicit. Simulation can test logical response; CDC structural analysis and timing/physical constraints are also required.
**Suggested practice:** enabled register + counter, waveform trace, synchronizer/edge detect design; calculate setup/hold under provided numbers; review reset behavior.

## References and further reading

- [2] AMD, [Vivado Synthesis UG901](https://docs.amd.com/r/en-US/ug901-vivado-synthesis) and [Running Timing Analysis](https://docs.amd.com/r/en-US/ug901-vivado-synthesis/Running-Timing-Analysis).

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
