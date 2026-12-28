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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

### Practical optimization workshop from November 2026

The engineering objective is measurable PPA under a fixed requirements contract: power/activity, performance/clock and latency, and area/resource utilization. The 2026 four-channel mixer needed one tuple every clock at 100 MHz. Clock-to-Q .6 ns + logic/routing 9.4 ns + setup .5 ns = 10.5 ns, so at 10 ns clock the setup slack is −.5 ns. Analyze path endpoints; identify whether arithmetic or routing dominates. If a different path is failing, optimizing the mixer won't fix timing.

![Left-associated, balanced and pipelined four-channel mixer](fig_mixer.svg)

*Figure 1. Same exact unsigned sum; three serial dependencies versus two parallel-first dependencies versus two registered stages. Registers and valid state accompany the data.*

| Architecture | Max serial add dependencies per stage | Adders | Register stages | Initiation interval |
|---|---:|---:|---:|---:|
| Left-associated | 3 | 3 | 0 (combinational) | depends on interface |
| Balanced | 2 | 3 | 0 (combinational) | depends on interface |
| Pipelined tree | 1 | 3 | 2 | 1 clock |

For four unsigned 8-bit channels, pair max=510 (9 bits) and final max=1020 (10 bits). An exact 10-bit total is necessary before any clipping. RTL expression structure does not uniquely determine optimized mapped circuit; a synthesizer could rebalance or use carry chains. Compare actual implementation reports.

```systemverilog
module mixer4(input logic clk,rst,in_valid,
    input logic [7:0] a,b,c,d,
    output logic out_valid,output logic [9:0] mix);
    logic [8:0] s0,s1;
    logic pair_valid;
    always_ff @(posedge clk) begin
        if(rst) begin pair_valid<=0; out_valid<=0; end
        else begin
            pair_valid<=in_valid; out_valid<=pair_valid;
            if(in_valid) begin
                s0<={1'b0,a}+{1'b0,b};
                s1<={1'b0,c}+{1'b0,d};
            end
            if(pair_valid) mix<={1'b0,s0}+{1'b0,s1};
        end
    end
endmodule
```

| Edge | Input accepted | Output just after edge |
|---|---|---|
| E1 | (255,255,255,255) | invalid |
| E2 | (1,2,3,4) | 1020 |
| E3 | bubble | 10 |
| E4 | (0,0,0,0) | invalid |
| E5 | bubble | 0 |

Launch immediately after E0, acceptance E1, output E2: two periods launch-to-output; one period from accepting edge E1. Use consistent convention. Each stage has logic/routing estimates 4.1 and 5.0 ns; slack at 10 ns with .6 and .5 overhead is +4.8 and +3.9 ns. Pipeline registers also increase clock power and cycle latency. If consumer can stall, a valid-only pipeline is insufficient unless backpressure is coordinated or output FIFO sized to absorb the contract.

#### Width optimization in an ADC accumulator

The 2026 lecture also sized an unsigned 12-bit sensor average over 16 samples: sum max=65,520 (16 bits); mean=floor(sum/16) uses bits [15:4]. A 32-bit integer accumulator is not required. Reuse Week 11's frame controller; ensure last sample included and reset/pause behavior verified. An optimized synthesis tool may already trim unused high bits, so measure before claiming savings.

#### Resource sharing and memory inference

If the sum of four operands is computed only every 20 cycles, Week 11's single 14-bit adder can meet a deadline of eight cycles. If every single cycle is required, that shared engine cannot keep up. A FIFO may absorb a burst, not repair an average service-rate deficit.

For 1024×16 waveform-capture RAM, use a synchronous-read template and avoid resetting every data word; reset pointers/valid metadata instead. Otherwise synthesis may map many FFs rather than block RAM. Define collisions explicitly.

```systemverilog
module capture_ram(input logic clk,rst,wr_en,rd_en,
    input logic [9:0] wr_addr,rd_addr,
    input logic [15:0] wr_data,
    output logic rd_valid, output logic [15:0] rd_data);
    logic [15:0] mem[0:1023];
    always_ff @(posedge clk) begin
        if(rst) rd_valid<=0;
        else begin
            rd_valid<=rd_en;
            if(wr_en) mem[wr_addr]<=wr_data;
            if(rd_en) rd_data<=mem[rd_addr];
        end
    end
endmodule
```

Contract: external controller prevents same-address simultaneous read/write and prevents reading uninitialized addresses. A target tool may support particular read-first/write-first/no-change templates; verify the mapped memory and documented collision behavior. Use a timestamp capture register with an enable to suppress unnecessary data switching; do not write a combinational AND as an ordinary gated clock. A synchronous event can control register enable; async events require CDC.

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

### Physical implementation in a foundry process or FPGA

![RTL-to-GDS design flow and FPGA counterpart](fig_eda.svg)

*Figure 2. Requirements and RTL verification precede synthesis. FPGA mapping/placement/routing produces configuration; ASIC standard-cell synthesis and physical implementation proceed through signoff and layout for fabrication. Both require timing constraints and verification.*

A half adder maps to XOR2 and AND2 cells in a conceptual ASIC standard-cell library; using NANDs for XOR needs four (with intermediate t), and AND can use t=NAND(a,b), then NOT(t), sharing t for a total of five NAND gates. FPGA mapping may use two small LUT functions and dedicated arithmetic logic. Real reports depend on target. A seat-belt warning (vehicle active k, occupant p, belt s) is w=k·p·~s. A 3-input LUT contains 8 truth bits; among the eight addresses, only 110 yields 1. Map the equation to a cell family or LUT and compare timing against required inputs/output constraints.

| Stage | Inputs and result | What can fail |
|---|---|---|
| RTL simulation/formal | HDL, testbench, assertions | Wrong functional behavior |
| Logic synthesis | RTL, technology library, constraints → netlist | Width/latch errors, area, timing estimates |
| Floorplan/power plan | die/core, macros, pins, PG network | Congestion, voltage drop, poor partitioning |
| Placement | cell locations | Long wires, congestion |
| Clock tree synthesis | clock network | skew, transition, insertion delay |
| Routing | physical interconnect | DRC, crosstalk, timing |
| Extraction and signoff | parasitics, STA, IR/EM, DRC/LVS | setup/hold, physical/electrical violations |
| Fabrication/package/test | layout, masks, wafer, package | manufacturing defects/yield |

DRC checks design rules; LVS checks extracted circuit against reference connectivity. Neither by itself establishes correct RTL behavior. STA evaluates constrained paths across corners; IR-drop (voltage loss) and electromigration (current-density/reliability) checks are separate requirements. A GDSII/OASIS layout is not an FPGA bitstream and does not alone establish a manufacturable design.

Nonrecurring engineering (NRE), mask/tool costs and per-unit costs affect FPGA-vs-ASIC choices. Hypothetical ASIC NRE $2M, per-unit $5 and FPGA solution $30/unit. Ignoring schedule, yield and risk differences, break-even N=2M/(30−5)=80,000 units. These are illustrative not vendor quotes. At low quantity or changing specs, flexibility may dominate; at high volume a specialized ASIC may pay off.

![Backside power and chiplet packaging conceptual physical views](fig_package.svg)

*Figure 3. Backside power can separate much power delivery from front-side signal routing. Chiplets may communicate across a package substrate/interposer with separate I/O and memory dies; boundaries introduce interface and thermal challenges.*

Use [AMD Vivado synthesis guidance](https://docs.amd.com/r/en-US/ug901-vivado-synthesis), [OpenROAD](https://theopenroadproject.org/), [TSMC technology pages](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech), [Intel 18A](https://www.intel.com/content/www/us/en/foundry/process/18a.html) and [UCIe Consortium](https://www.uciexpress.org/) for concrete tool/technology examples. Access to a proprietary PDK is not assumed. Open platforms such as [Tiny Tapeout](https://tinytapeout.com/) offer educational pathways to ASIC design but fabrication runs have specific process, timing and I/O constraints.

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

### AI-collaborative design-space exploration: measure, don't guess

Google DeepMind's [AlphaChip case study](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/) describes reinforcement learning for floorplanning, including use in TPU development. It addresses a particular physical design task under modeled objectives; it is not a generalized replacement for specification, verification, extraction or manufacturing signoff.

Run three mixer candidates with the same board, top-level launch/capture registers, identical clock constraint, arithmetic width, input activity and acceptance rule; compare synthesis and routed timing separately. For pipeline variants verify output alignment, including bubbles and flush/reset. Record worst setup and hold slack, resource counts, DSP/BRAM use, critical path endpoints and exact tool versions.

| Candidate | LUT | FF | DSP | Setup WNS | Hold WHS | Launch-to-output | II |
|---|---:|---:|---:|---|---|---|---:|
| Registered serial-expression mixer | measure | measure | measure | measure | measure | 1 cycle | 1 |
| Registered balanced mixer | measure | measure | measure | measure | measure | 1 cycle | 1 |
| Pipelined mixer | measure | measure | measure | measure | measure | 2 cycles | 1 |

This table is a worksheet, not claimed tool results. An AI may propose alternative pipeline boundaries, explicit width changes or resource sharing. Before implementing, predict the impact on latency, output order, resource sharing, and reset. Re-run independent tests and compare actual reports. If none meets the requirements, report which constraint is binding rather than hiding a timing violation.

## References and further reading

- [5] OpenROAD, [Flow Scripts documentation](https://openroad-flow-scripts.readthedocs.io/en/latest/).
- [6] Tiny Tapeout, [education](https://www.tinytapeout.com/teaching/).
- [11] Goldie et al., [AlphaChip addendum (Nature, 2024)](https://www.nature.com/articles/s41586-024-08032-5) and [DeepMind description](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/). Distinguish reported results from guarantees across technologies/designs.
- [14] Synopsys, [AI-driven chip design](https://qacf-www.synopsys.com/glossary/what-is-ai-driven-chip-design.html).
- [15] Cadence, [Cerebrus AI Studio](https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/soc-implementation-and-floorplanning/cadence-cerebrus-ai-studio.html/).
- [16] Siemens EDA, [Questa One smart verification](https://www.siemens.com/en-us/products/ic/questa-one/).


*2026 teaching emphasis: November RTL optimization lecture (sensor sizing, four-channel mixer, shared calibration, capture RAM, clock enable) and IC physical implementation.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

