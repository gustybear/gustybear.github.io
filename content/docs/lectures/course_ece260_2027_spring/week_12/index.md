---
draft: false
title: 'Week 12: RTL optimization and real chip implementation'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 12 — RTL optimization and real chip implementation.
tags:
- teaching
- ece260
- lecture notes
weight: 12
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Mar 29, 31 | Theme:** Correct isn't sufficient; a design must meet physical and system constraints. April 2 is the tentative Midterm II date; the supplementary section is not an additional scheduled lecture.

**Outcomes:** compare pipelining, parallelism and resource sharing; read FPGA PPA reports; describe standard cells, PDK and RTL-to-GDS; understand clock-tree/routing/signoff and modern AI-driven EDA.

## Monday Mar 29 — Timing, throughput and RTL trade-offs


PPA = power, performance, area. For streaming measure latency L (cycles/seconds), initiation interval II (cycles between accepted transactions), steady throughput f_clk/II, and bottleneck memory bandwidth. Example 4-input unsigned 8-bit sum: partial sums 9 bits, result 10. One unpipelined path with 7.4ns logic+routing and .8ns register overhead needs 8.2ns (122MHz). Split stage delays 3.5ns and 4ns, each .8ns overhead; T≥4.8ns (208MHz), two registered computational stages instead of one. II=1 for both if no stalls. Higher throughput need not mean lower single-transaction latency. In pipelined logic carry valid, tag, mode and other metadata through matching stages.
```systemverilog
// Fragment: no downstream backpressure; explicit widths.
always_ff @(posedge clk) begin
  if (rst) begin pv <= 1'b0; ov <= 1'b0; end
  else begin
    pv <= iv; ov <= pv;
    if (iv) begin
      p0 <= {1'b0,a}+{1'b0,b}; // 9-bit
      p1 <= {1'b0,c}+{1'b0,d};
    end
    if (pv) y <= {1'b0,p0}+{1'b0,p1}; // 10-bit
  end
end
```
Inputs sampled at E1; y/ov produced after E2. Bubbles preserve data bits but valid=0. Do not use this unstallable fragment on a backpressured interface without adaptation.

**Trade-off exercise:** 1 shared adder II=4 at 200 MHz: 50M groups/s; two-stage parallel II=1 at 150MHz: 150M/s. If incoming average 10M/s, both capacity-fit but energy/area still must be measured. Compare clock gating ASIC using approved cells vs FPGA clock-enable. Clock gating through arbitrary combinational logic risks glitches; dynamic energy can be reduced by operand isolation, reducing switching and unnecessary movement. Registering every signal costs FFs, clock power and latency.

Memory inference: a synchronous read style may map to block RAM, while async read/reset-every-bit may infer registers/LUT RAM. Confirm output latency, read-during-write behavior and required initialization with device docs.

## Wednesday Mar 31 — Design flow: HDL to FPGA, or RTL to GDS


```text
SPEC / RTL + tests + constraints
           ↓
      synthesis → netlist / library mapping
           ↓
      floorplan / macro + I/O planning
           ↓
      placement → clock tree synthesis → routing
           ↓
      parasitic extraction / STA / DRC / LVS / power checks
           ↓
      GDSII/OASIS → foundry mask preparation → fabrication → packaging/test
```
An SRAM macro is not built as individually placed standard FFs in a typical ASIC. Liberty timing/power models, LEF abstract physical geometries, layout views, technology rules and parasitic models serve different purposes. Standard cell tracks, drive strengths and threshold options trade speed/leakage. Floorplan handles die/core area, macros, pins, power grid. Placement tries to control wirelength/congestion/timing; clock tree controls clock insertion delay/skew; routing connects nets. DRC: geometry respects manufacturing rules. LVS: extracted connectivity matches intended schematic/netlist. STA checks constrained paths, not functional correctness. Setup, hold, IR drop, electromigration and process corners matter; signoff is broader than an educational flow's green check.

FPGA equivalent: synthesize to LUTs/FFs/BRAM/DSPs, map and place/route on pre-existing programmable fabric, timing report, bitstream. 
**Demo:** use prebuilt small counter/ALU in OpenROAD Flow Scripts with supported educational platform (e.g., SKY130 or GF180) [5]. Show GDS asset and cell/route views; highlight flop region vs combinational logic and pins. No commercial PDK assumed. FPGA live demo uses same RTL plus clock constraint. Real signoff and manufacturing not claimed; Tiny Tapeout is optional if resources and timeline support [6].
**Board:** 10ns target, routed critical path 10.8ns including applicable register/uncertainty terms: WNS−.8ns. Optimizing logic depth, fanout, placement, pipelining (latency changes) may improve; never lie with false-path constraints. Show positive hold slack must be checked independently.

## Supplementary reading — AI-driven EDA and reproducible design-space exploration


AI for chip design spans natural-language RTL generation, test generation, synthesis parameter suggestions, physical placement and congestion optimization. These are different layers: an LLM generates proposals; reinforcement learning or optimization searches placement choices; EDA checks constraints. AlphaChip described learning-based macro placement and reported use in production TPU-generation workflows [11]; not a guarantee of optimal routing, PPA or safe tapeout for arbitrary chips. Modern foundry GAA and backside power change available cells and routing constraints; process design choices stay behind the appropriate PDK and contracts. Commercial EDA case studies: Synopsys DSO.ai explores implementation design spaces and VSO.ai targets verification closure; Cadence Cerebrus AI Studio offers agentic SoC implementation workflows; Siemens Questa One applies AI within simulation, debug and formal/static verification workflows [14–16]. Compare what each optimizes, what constraints/evidence it needs, and where a human reviews results. These are descriptions from the vendors, not independent benchmark claims or assumed UH licenses. If licensed access is available, demonstrate a read-only report from a real tool; otherwise use the open flow.

**Design space lab:** compare two EdgeDot-style variants (serial MAC vs parallel tree) at same FPGA part, clock target, operand width, workload and tool version. Use run IDs and report table:
| Metric | Serial | Parallel |
|---|---|---|
| Expected exact result / tests | record | record |
| II, accepted cycles | measure | measure |
| Latency and stalls | measure | measure |
| LUTs / FFs / DSPs | from report | from report |
| WNS / WHS (setup/hold) | post-route | post-route |
| Power estimate (activity and conditions) | record or N/A | record or N/A |
| Decision | explain | explain |
Do not invent measured values. Example hypothetical: serial uses 1 DSP and II=4, parallel 4 DSPs II=1; either could be constrained by interconnect, clock or memory. A student can choose depending on throughput target and DSP budget. Use power estimates with toggle assumptions, measure board power only if available and distinguish whole-system from block estimate.

Prompt AI to suggest a small optimization using no private PDK data; review diff; repeat identical reference test suite and timing. Require explanation when a change increases resources while meeting latency target, and reject suggestions that drop width, change contract or suppress warnings. The reference flow should be checked against the installed tools.
**Suggested practice:** implementation comparison and screenshots or text reports; each student interprets one critical path and explains alternatives. 
**Extension:** DFT/scan, test coverage, multi-corner analysis, packaging/chiplet interfaces, yield and binning; concepts only in ECE 260.

## References and further reading

- [5] OpenROAD, [Flow Scripts documentation](https://openroad-flow-scripts.readthedocs.io/en/latest/).
- [6] Tiny Tapeout, [education](https://www.tinytapeout.com/teaching/).
- [11] Goldie et al., [AlphaChip addendum (Nature, 2024)](https://www.nature.com/articles/s41586-024-08032-5) and [DeepMind description](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/). Distinguish reported results from guarantees across technologies/designs.
- [14] Synopsys, [AI-driven chip design](https://qacf-www.synopsys.com/glossary/what-is-ai-driven-chip-design.html).
- [15] Cadence, [Cerebrus AI Studio](https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/soc-implementation-and-floorplanning/cadence-cerebrus-ai-studio.html/).
- [16] Siemens EDA, [Questa One smart verification](https://www.siemens.com/en-us/products/ic/questa-one/).

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
