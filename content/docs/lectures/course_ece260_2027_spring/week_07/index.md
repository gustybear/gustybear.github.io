---
draft: false
title: 'Week 07: Latches, flip-flops, clocks and timing'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Feb 22, 24 | Theme:** State stores the past; timing disciplines its change. February 26 is the tentative Midterm I date; the supplementary section below is not an additional scheduled lecture.

## Connection to the course

**Builds on:** Weeks 5–6 built combinational blocks and arithmetic datapaths. Those circuits compute from current inputs; they do not remember earlier inputs.

**This week:** Add storage and a clock discipline so a datapath can keep state and update it predictably.

**Next connection:** [Week 8](../week_08/) uses these registers to remember protocol history in an FSM. The supplementary completion example motivates its worker controller.

### Learning goals

- Distinguish latches, flip-flops and enabled registers; trace synchronous state updates.
- Calculate setup/hold slack and explain the resulting clock-frequency limit.
- Explain reset, metastability and the limits of a two-flop synchronizer.
- Connect completion tracking to the controllers introduced next week.

## Monday Feb 22 — Feedback, latches and flip-flops

### From combinational logic to state

Combinational logic computes y=f(x). Sequential logic stores Q and computes Q⁺=F(Q,x); an output can depend on Q alone or on Q and the current input. The register holds the state, while combinational logic determines its next value. A counter therefore uses next-state logic plus storage; its output does not change instantaneously.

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

### Model a latch, flip-flop and enabled register

```systemverilog
module storage_compare(input logic clk,en,d,rst,
    output logic latch_q, ff_q, enabled_q);
    always_latch begin
        if(en) latch_q<=d;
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

The latch intentionally retains its value when disabled and is not reset in this demonstration. For a combinational process, an omitted else branch is an error when retention is not specified. For an enabled flip-flop, holding state is normal. Use nonblocking assignments for state updates.

### Trace simultaneous register updates

```systemverilog
always_ff @(posedge clk) begin
  if (rst) begin q1 <= 1'b0; q2 <= 1'b0; end
  else begin q1 <= d; q2 <= q1; end
end
```
Trace from reset (0,0), D at four subsequent edges 1,0,1,1 gives (1,0),(0,1),(1,0),(1,1). FFs update simultaneously from prior state; nonblocking assignments express this. Blocking assignment in such a simulation can accidentally make q2 see newly assigned q1.

### Check: design a sticky warning

Reset clears the warning; an event sets it; otherwise it holds. With a synchronous active-high reset, D=¬rst·(Q+event). If reset and event are both high at an edge, reset wins and Q becomes 0. Explain why a skipped assignment in a clocked process can express an enable, while a missing assignment in intended combinational logic can infer unwanted memory.

## Wednesday Feb 24 — Timing: setup, hold, slack and clock frequency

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

| Quantity, with zero skew/uncertainty | Calculation |
|---|---|
| Setup slack | T_clk − (t_cq,max + t_path,max + t_setup) |
| Hold slack | t_cq,min + t_path,min − t_hold |

### Constrain the clock and inspect the report

Real static timing analysis (STA) uses cell libraries, constraints, process/voltage/temperature corners and propagated clocks. Synthesis estimates routing; post-route STA uses a more developed physical implementation. A worst-slack number needs its clock group, setup/hold analysis, path and constraints to be meaningful [2].

**Vivado exercise:** specify a 100 MHz clock with an appropriate XDC line, for an actual top-level port named clk:

```tcl
create_clock -period 10.000 -name sys_clk [get_ports clk]
report_timing_summary
```

This only constrains the primary clock. Real designs also need generated clocks, I/O delays, clock-domain crossing constraints and mode-specific exceptions. Never mark a path false merely to remove a failing report.

In the demo, inspect the reported data-arrival and required times. Review unconstrained paths. A timing assertion cannot compensate for incorrect clock constraints; a report only checks the paths and requirements that were specified.

### Check: pipeline a long path

With two stages each 4ns logic and .8ns register overhead, at ideal no skew, clock 4.8ns instead of one 8.8ns stage. Throughput rises; latency in cycles rises. Include routing/clock overhead and balance.

## Supplementary reading — Reset, metastability and asynchronous inputs

### Reset and asynchronous-input contracts

A synchronous reset is sampled only at the clock edge. An asynchronous reset asserts independently of the clock; its release must be managed per clock domain to avoid recovery/removal hazards. Use synchronized release when required by the architecture.

An asynchronous input may violate flip-flop setup/hold timing. Metastability is an analog uncertainty in resolution, not simply a simulator X. A two-flop chain in the destination clock domain reduces the probability that unresolved behavior propagates; it never guarantees zero failures.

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

Use only the second synchronizer stage downstream. Ignore its startup output until settled, or apply the intended reset strategy. The ASYNC_REG attribute is vendor-specific and needs appropriate placement/timing constraints. The chain involves two destination sampling edges; latency depends on when the asynchronous input arrives relative to those edges.

### Check the limits of a synchronizer

A short pulse may fall entirely between destination edges. Pulse stretching, a persistent toggle or a handshake may be needed, depending on the event rate. A two-flop synchronizer is intended for a suitable single-bit level, not automatically for an entire interface.

**Bus-coherence example:** A source changes 0111→1000; four bits cross domains. If MSB arrives before lower bits, capture 1111; a 2-FF chain per bit does not ensure coherence. Handshake holds entire payload stable until ack, or use async FIFO.

**AI review:** ask for a synchronized edge detector. Independently inspect that first stage is not used, detection occurs only after second stage using delayed synchronized value, and reset assumptions are explicit. Simulation can test logical response; CDC structural analysis and timing/physical constraints are also required.
**Suggested practice:** enabled register + counter, waveform trace, synchronizer/edge detect design; calculate setup/hold under provided numbers; review reset behavior.

### Case study: why waiting matters in Llama 3 training

The original October 12, 2026 lecture used Meta's *The Llama 3 Herd of Models*, §3.3. The paper reports a 16,384 GPU configuration using tensor parallelism 8, pipeline parallelism 16 and data parallelism 128. It discusses imbalance, bubbles, exposed communication, and stragglers; in a 54-day observation window it reported 466 interruptions, of which 419 were unexpected, and over 90% effective training time. These are historical reported observations, not assumptions about 2027 systems.

At chip scale, an active edge coordinates a timing-constrained path; at cluster scale, a barrier or collective coordinates a protocol dependency. Do not confuse a distributed barrier with a global physical clock or network delay with metastability. Both do illustrate the cost of ensuring that required work has completed.

#### Worked calculation: coordination overhead

For a simplified forward-only pipeline with k stages, stage time t and m micro-batches, completion takes (k+m−1)t. Four stages and one item give 25% utilization. Eight items take 11t, giving 8/11≈72.7%. These are illustrative schedules, not Meta’s actual training schedule.

Now assume a 6-second baseline step, an additional exposed 0.1-second wait and 16,384 allocated GPUs. The following numbers describe this hypothetical delay; they are not a report of Meta’s cost.

| Quantity | Calculation and result |
|---|---|
| Throughput reduction | 1−6/6.1 ≈ 1.64% |
| Additional GPU allocation per step | 16,384 × 0.1 = 1,638.4 GPU-seconds = 0.4551 GPU-hours |
| Additional allocation over one million steps | About 455,111 GPU-hours |
| Additional elapsed time over one million steps | 100,000 seconds = 27.78 hours |
| Illustrative cost at $3/GPU-hour | About $1.37 million |
| Waiting energy per step at an assumed 100 W/GPU | About 0.0455 kWh, before host/network/cooling costs |

The circuit analogy is a four-worker completion barrier: sticky seen bits are ORed with incoming done pulses, and a reduction AND tests if all have completed, even when pulses arrive in different cycles. Week 8 implements this controller. See [Llama 3 report, §3.3](https://arxiv.org/html/2407.21783v3) and [Intel metastability analysis](https://www.intel.com/content/www/us/en/programmable/quartushelp/current/analyze/sta/sta_analyze_metastability.htm).

## References and further reading

- [2] AMD, [Vivado Synthesis UG901](https://docs.amd.com/r/en-US/ug901-vivado-synthesis) and [Running Timing Analysis](https://docs.amd.com/r/en-US/ug901-vivado-synthesis/Running-Timing-Analysis).


*2026 teaching emphasis: October synchronization lecture using the Llama 3 report, sequential review and timing examples.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
