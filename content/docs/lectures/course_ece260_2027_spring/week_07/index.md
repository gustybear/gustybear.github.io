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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

### Feedback creates memory: SR latch to D flip-flop

Cross-coupled NOR gates form an active-high SR latch. R and S are controls, Q and Qbar are feedback nodes. With S=R=0, the loop holds either stable state. S=1,R=0 forces Q=1; S=0,R=1 forces Q=0. S=R=1 forces both outputs low, violating complementarity; simultaneous release has an unspecified eventual outcome. A NAND SR latch has active-low controls, so do not copy one truth table to the other.

![Storage elements: cross-coupled SR, gated D latch and master-slave DFF](fig_latches.svg)

*Figure 1. The SR latch stores a state by feedback; the gated D latch restricts S and R using D and enable. The conceptual positive-edge DFF cascades a master transparent when clock is low and a slave transparent when high.*

For a gated D latch, S=E·D, R=E·~D. When E=1, Q follows D after delay; when E=0 Q holds. At the positive edge of a master-slave FF, the master stops following input and the slave makes the captured value observable. Real standard cells may implement different transistor-level topologies.

| Element | Next-state equation or behavior |
|---|---|
| D latch | Q follows D while enable high, otherwise holds |
| D FF | Q⁺=D at active edge |
| T FF | Q⁺=Q XOR T |
| JK FF | Q⁺=J·~Q+~K·Q |
| Enabled D register | Q⁺=en ? D : Q |

![D latch versus rising-edge flip-flop timing](fig_storage_wave.svg)

*Figure 2. The latch may follow multiple D transitions while enable is high; the DFF updates only at an active edge. This idealized waveform omits propagation delay.*

```systemverilog
module storage_compare(input logic clk,en,d,rst,
    output logic latch_q, ff_q, enabled_q);
    always_latch begin
        if(en) latch_q=d;
    end
    always_ff @(posedge clk) begin
        if(rst) begin ff_q<=0; enabled_q<=0; end
        else begin
            ff_q<=d;
            if(en) enabled_q<=d;
        end
    end
endmodule
```

The latch intentionally retains its old value when disabled and is not reset in this demonstration. For a combinational process, omitting an else branch is an error when retention is not in the specification; for an enabled flip-flop, holding state is normal. Use nonblocking assignments for state updates. If q1<=d and q2<=q1 on the same edge, q2 captures old q1. Initial q1=q2=0; D samples 1,0,1,1 yield (1,0),(0,1),(1,0),(1,1).

## Wednesday Feb 24 — Timing: setup, hold, slack and clock frequency


Draw launch FF → combinational + interconnect → capture FF. Under a single ideal clock (zero skew/uncertainty), setup condition T_clk ≥ t_cq,max + t_path,max + t_setup; hold t_cq,min+t_path,min ≥ t_hold. Setup slack=T_clk−sum. Hold slack=min sum−hold. At t_cq=.8ns, path=5.2ns, setup=1ns, T_min=7ns, f_max≈142.9MHz; at 125MHz (8ns), setup slack 1ns. Min delays .15ns+.10ns, hold .40ns ⇒ slack −.15ns. Lower frequency may fix setup but does not fix same-edge hold under this model.

If positive clock skew Δ = capture clock arrival minus launch clock arrival, setup allows T+Δ and hold requires hold+Δ; jitter/uncertainty reduce margins. Real STA uses libraries, constraints, multiple corners and propagated clocks. Synthesis estimates routing; post-route STA is more credible for timing closure [2]. A single worst slack number needs context: clock group, setup/hold analysis, path and constraints.

**Demo:** create 10ns clock in Vivado for real clk port; inspect path report, data arrival and required times. Explain no timing assertion can rescue incorrect clock constraints; unconstrained paths need design review. XDC example: create_clock -name sys_clk -period 10.0 [get_ports clk]. Assumes correct port and independent system clock. Board I/O timing constraints are separate.

**Question:** With two stages each 4ns logic and .8ns register overhead, at ideal no skew, clock 4.8ns instead of one 8.8ns stage. Throughput rises; latency in cycles rises. Include routing/clock overhead and balance.

### Timing analysis: maximum and minimum paths

![Register-to-register setup and hold timing](fig_timing.svg)

*Figure 3. The launch flip-flop produces Q after clock-to-Q delay; combinational logic and routes produce destination D; the capture flip-flop requires a stable setup/hold window around the next edge.*

![Timing waveform showing setup and hold around the capture edge](fig_setup_hold.svg)

*Figure 3a. Setup window precedes, hold window follows the capture edge. Clock-to-Q and path delay determine the latest and earliest data arrival.*

For capture-minus-launch skew s, include conservative clock uncertainty u:

```text
setup: T >= tcq,max + tpath,max + tsetup - s + u_setup
hold:  tcq,min + tpath,min >= thold + s + u_hold
```

A positive capture skew increases the available setup time and decreases hold margin. In a teaching calculation assume zero skew and uncertainty unless specified. Use max delays for setup, min for hold. A longer clock period does not move the same-edge hold boundary.

Example from the 2026 sequential review: max .8+5.2+1.0=7 ns, giving about 142.9 MHz. At 125 MHz (8 ns), setup slack=1 ns. Minimum delays .15+.10 ns with a .40 ns hold requirement produce −.15 ns hold slack, regardless of the setup success. An implementation tool might insert delay or change routing to fix hold, but the designer must constrain clocks and review both reports. Adding a pipeline stage may help setup while creating new paths that must meet hold.

**Vivado exercise:** specify a 100 MHz clock with an appropriate XDC line, for an actual top-level port named clk:

```tcl
create_clock -period 10.000 -name sys_clk [get_ports clk]
report_timing_summary
```

This only constrains the primary clock. Real designs also need generated clocks, I/O delays, clock-domain crossing constraints and mode-specific exceptions. Never mark a path false merely to remove a failing report.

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

### Asynchronous input and coordination across scales

![Two-flop synchronizer and completion controller](fig_sync.svg)

*Figure 4. A stable asynchronous single-bit level goes through two destination-domain FFs. A separate sticky-bit completion controller deals with multiple synchronous completion events; it is not a substitute for CDC.*

```systemverilog
module sync_level(input logic clk,rst,async_level,
                  output logic stable_level);
    (* ASYNC_REG="TRUE" *) logic meta, stable_q;
    always_ff @(posedge clk) begin
        if(rst) begin meta<=0; stable_q<=0; end
        else begin meta<=async_level; stable_q<=meta; end
    end
    assign stable_level=stable_q;
endmodule
```

A synchronizer gives the first FF time to resolve; failure probability roughly decreases exponentially with extra resolution time for a characterized device. It does not make metastability impossible, transfer arbitrarily narrow pulses, or guarantee coherence of separately synchronized bus bits. Avoid using FF1 elsewhere. Reset deassertion also requires timing discipline. Mechanical switch bounce may require a separate debounce filter.

#### Case study: why waiting matters in Llama 3 training

The original October 12, 2026 lecture used Meta's *The Llama 3 Herd of Models*, §3.3. The paper reports a 16,384 GPU configuration using tensor parallelism 8, pipeline parallelism 16 and data parallelism 128. It discusses imbalance, bubbles, exposed communication, and stragglers; in a 54-day observation window it reported 466 interruptions, of which 419 were unexpected, and over 90% effective training time. These are historical reported observations, not assumptions about 2027 systems.

At chip scale, an active edge coordinates a timing-constrained path; at cluster scale, a barrier or collective coordinates a protocol dependency. Do not confuse a distributed barrier with a global physical clock or network delay with metastability. Both do illustrate the cost of ensuring that required work has completed.

For a forward-only simplified pipeline of k stages each taking t, m micro-batches take (k+m−1)t. Four stages and one item have 25% utilization; eight items fill/drain in 11t with 8/11≈72.7% utilization. These are not Meta's actual training schedules. Suppose a 6-second baseline step suffers an additional exposed .1-second wait on 16,384 allocated GPUs. New throughput falls by 1−6/6.1≈1.64%. The added allocation is 1,638.4 GPU-seconds, or .4551 GPU-hours per step; over one million steps about 455,111 GPU-hours, 27.78 elapsed hours. At a hypothetical $3/GPU-hour, additional allocated cost is about $1.37M. This is not a report of Meta's cost. At hypothetical 100 W waiting power per GPU, energy per step is about .0455 kWh, before host/network/cooling costs. Cost of coordination is measurable.

The circuit analogy is a four-worker completion barrier: sticky seen bits are ORed with incoming done pulses, and a reduction AND tests if all have completed, even when pulses arrive in different cycles. Week 8 implements this controller. See [Llama 3 report, §3.3](https://arxiv.org/html/2407.21783v3) and [Intel metastability analysis](https://www.intel.com/content/www/us/en/programmable/quartushelp/current/analyze/sta/sta_analyze_metastability.htm).

## References and further reading

- [2] AMD, [Vivado Synthesis UG901](https://docs.amd.com/r/en-US/ug901-vivado-synthesis) and [Running Timing Analysis](https://docs.amd.com/r/en-US/ug901-vivado-synthesis/Running-Timing-Analysis).


*2026 teaching emphasis: October synchronization lecture using the Llama 3 report, sequential review and timing examples.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

