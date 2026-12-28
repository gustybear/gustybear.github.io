---
draft: false
title: 'Week 12: RTL optimization and real chip implementation'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Mar 29, 31 | Theme:** Correct isn't sufficient; a design must meet physical and system constraints. April 2 is the tentative Midterm II date; the supplementary section is not an additional scheduled lecture.

## Connection to the course

**Builds on:** [Week 11](../week_11/) produced complete controller/datapath designs with explicit interfaces. Those same contracts now let us compare implementations fairly.

**This week:** Ask whether a functionally correct design also meets clock, throughput, storage, area and power requirements.

**Next connection:** [Week 13](../week_13/) applies controller/datapath organization to a processor. Keep these timing and resource trade-offs in view as that system grows.

### Learning goals

- Compare pipelining, parallelism and resource sharing under a fixed functional/interface contract.
- Interpret FPGA resources, setup/hold slack, throughput and latency using actual reports.
- Explain the FPGA and ASIC implementation flows, including the roles of cells, PDK views and signoff.
- Evaluate AI-assisted design proposals with reproducible functional and physical checks.

## Monday Mar 29 — Timing, throughput and RTL trade-offs

### Define the performance contract

PPA means power, performance and area. For a stream, record acceptance-to-first-valid-result latency, initiation interval (II) between accepted inputs, and steady-state capacity f_clk/II. Record any additional wait until the consumer accepts the output separately. Memory bandwidth can be the bottleneck even when arithmetic is fast.

### Example: split a four-input sum into stages

For four unsigned 8-bit inputs, partial sums require nine bits and the final result ten. Compare these illustrative path estimates under the same assumptions:

| Implementation | Longest logic/routing path | Register overhead | Minimum clock period | Approximate maximum frequency |
|---|---:|---:|---:|---:|
| Unpipelined | 7.4 ns | 0.8 ns | 8.2 ns | 122 MHz |
| Two stages | max(3.5, 4.0) ns | 0.8 ns per stage | 4.8 ns | 208 MHz |

Both can have II=1 without stalls. A pipeline can increase throughput while increasing single-transaction latency. Carry valid, tags, mode and other metadata through the same stage boundaries as the associated data.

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

**Timing convention:** the tuple is accepted at E1 and its first valid result appears after E2, so acceptance-to-result latency is one clock period. If an upstream register launches the inputs just after E0, that separately defined launch-to-output interval is two periods. A downstream transfer may occur later if the interface permits stalls.

For the workshop example, stage logic/routing estimates are 4.1 and 5.0 ns. With 0.6 ns clock-to-Q and 0.5 ns setup, setup slack at a 10 ns clock is +4.8 and +3.9 ns. Pipeline registers increase clock power and latency. A valid-only pipeline cannot independently absorb downstream stalls; coordinate backpressure or size output buffering for the traffic contract.

### Check the resource-sharing trade-off

1 shared adder II=4 at 200 MHz: 50M groups/s; two-stage parallel II=1 at 150MHz: 150M/s. If incoming average 10M/s, both capacity-fit but energy/area still must be measured. Compare clock gating ASIC using approved cells vs FPGA clock-enable. Clock gating through arbitrary combinational logic risks glitches; dynamic energy can be reduced by operand isolation, reducing switching and unnecessary movement. Registering every signal costs FFs, clock power and latency.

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

Confirm memory output latency, read-during-write behavior and initialization requirements against device documentation and the mapped report. Asynchronous reads or resetting every memory bit can change inference to registers/LUT RAM.

## Wednesday Mar 31 — Design flow: HDL to FPGA, or RTL to GDS

### Follow the FPGA and ASIC paths

![RTL-to-GDS design flow and FPGA counterpart](fig_eda.svg)

*Figure 2. Requirements and RTL verification precede synthesis. FPGA mapping/placement/routing produces configuration; ASIC standard-cell synthesis and physical implementation proceed through signoff and layout for fabrication. Both require timing constraints and verification.*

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

FPGA synthesis maps logic to LUTs, flip-flops, BRAMs and DSPs on an existing programmable fabric. Mapping, placement/routing and timing checks lead to a configuration bitstream. ASIC mapping instead selects cells/macros, then creates a physical layout. GDSII/OASIS passes to foundry mask preparation, fabrication, packaging and test.

### Understand libraries and physical views

| Item | Role |
|---|---|
| Liberty | Cell timing and power models |
| LEF | Abstract physical geometry for implementation |
| Layout views and technology rules | Detailed physical representation and manufacturing constraints |
| Parasitic models/extraction | Interconnect effects used in timing, power and signal analysis |
| SRAM macro | A memory block; typically not an array of separately placed standard flip-flops |

Cell track height, drive strengths and threshold choices trade speed, area and leakage. Floorplanning organizes die/core area, macros, I/O pins and power grids. Placement manages wirelength, congestion and timing. Clock-tree synthesis manages clock insertion delay and skew; routing connects the nets. Signoff spans corners and includes setup/hold, IR drop and electromigration, beyond a single green result from an educational flow.

### Map a small logic function

A half adder maps to XOR2 and AND2 cells in a conceptual ASIC standard-cell library; using NANDs for XOR needs four (with intermediate t), and AND can use t=NAND(a,b), then NOT(t), sharing t for a total of five NAND gates. FPGA mapping may use two small LUT functions and dedicated arithmetic logic. Real reports depend on target. A seat-belt warning (vehicle active k, occupant p, belt s) is w=k·p·~s.

A 3-input LUT contains 8 truth bits; among the eight addresses, only 110 yields 1. Map the equation to a cell family or LUT and compare timing against required inputs/output constraints.

### Demonstration and timing check

**Demo:** use prebuilt small counter/ALU in OpenROAD Flow Scripts with supported educational platform (e.g., SKY130 or GF180) [5]. Show GDS asset and cell/route views; highlight flop region vs combinational logic and pins. No commercial PDK assumed. FPGA live demo uses same RTL plus clock constraint.

Real signoff and manufacturing not claimed; Tiny Tapeout is optional if resources and timeline support [6].
**Board:** 10ns target, routed critical path 10.8ns including applicable register/uncertainty terms: WNS−.8ns. Optimizing logic depth, fanout, placement, pipelining (latency changes) may improve; never lie with false-path constraints. Show positive hold slack must be checked independently.

### Compare production economics and packaging

Nonrecurring engineering (NRE), mask/tool costs and per-unit costs affect FPGA-vs-ASIC choices. Hypothetical ASIC NRE $2M, per-unit $5 and FPGA solution $30/unit. Ignoring schedule, yield and risk differences, break-even N=2M/(30−5)=80,000 units. These are illustrative not vendor quotes. At low quantity or changing specs, flexibility may dominate; at high volume a specialized ASIC may pay off.

![Backside power and chiplet packaging conceptual physical views](fig_package.svg)

*Figure 3. Backside power can separate much power delivery from front-side signal routing. Chiplets may communicate across a package substrate/interposer with separate I/O and memory dies; boundaries introduce interface and thermal challenges.*

Use [AMD Vivado synthesis guidance](https://docs.amd.com/r/en-US/ug901-vivado-synthesis), [OpenROAD](https://theopenroadproject.org/), [TSMC technology pages](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech), [Intel 18A](https://www.intel.com/content/www/us/en/foundry/process/18a.html) and [UCIe Consortium](https://www.uciexpress.org/) for concrete tool/technology examples. Access to a proprietary PDK is not assumed. Open platforms such as [Tiny Tapeout](https://tinytapeout.com/) offer educational pathways to ASIC design but fabrication runs have specific process, timing and I/O constraints.

## Supplementary reading — AI-driven EDA and reproducible design-space exploration

### Separate the different roles of AI in EDA

AI-assisted design includes natural-language RTL generation, test generation, synthesis-parameter suggestions, placement and congestion optimization. An LLM proposes design changes; reinforcement learning or another optimizer searches implementation choices; EDA analysis checks modeled constraints. These operate at different layers and need different evidence.

Google DeepMind's [AlphaChip case study](https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/) describes reinforcement learning for floorplanning, including use in TPU development. It addresses a particular physical design task under modeled objectives; it is not a generalized replacement for specification, verification, extraction or manufacturing signoff.

| Vendor example | Described role |
|---|---|
| Synopsys DSO.ai | Implementation design-space exploration |
| Synopsys VSO.ai | Verification closure |
| Cadence Cerebrus AI Studio | Agentic SoC implementation workflows |
| Siemens Questa One | AI-assisted simulation, debug and formal/static verification |

These descriptions come from the vendors [14–16]; they are not independent benchmark claims or assumed UH licenses. Compare the optimization objective, required constraints/evidence and human review point. With licensed access, show a read-only report; otherwise use the open flow.

GAA devices and backside power affect available cells and routing constraints. Process-specific design choices stay within the relevant PDK and access contracts. Do not send private PDK data to an AI tool.

### Design-space lab: compare serial and parallel arithmetic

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

### Reproduce the mixer comparison

Run three mixer candidates with the same board, top-level launch/capture registers, identical clock constraint, arithmetic width, input activity and acceptance rule; compare synthesis and routed timing separately. For pipeline variants verify output alignment, including bubbles and flush/reset. Record worst setup and hold slack, resource counts, DSP/BRAM use, critical path endpoints and exact tool versions.

| Candidate | LUT / FF / DSP | Setup WNS / hold WHS | Acceptance-to-first-result | Upstream-launch-to-output | II |
|---|---|---|---|---|---:|
| Registered serial-expression mixer | measure | measure | At accepting capture edge | 1 cycle | 1 |
| Registered balanced mixer | measure | measure | At accepting capture edge | 1 cycle | 1 |
| Pipelined mixer | measure | measure | 1 clock period | 2 cycles | 1 |

The table uses the input-sampling edge as acceptance. A combinational function feeding one output register is captured at that edge; the two-register pipeline captures its partial sums then produces its result at the next edge. The launch column instead starts at the upstream register edge one period earlier. These are explicitly different measurement boundaries.

This table is a worksheet, not claimed tool results. An AI may propose alternative pipeline boundaries, explicit width changes or resource sharing. Before implementing, predict the impact on latency, output order, resource sharing, and reset. Re-run independent tests and compare actual reports. If none meets the requirements, report which constraint is binding rather than hiding a timing violation.

### Review a proposed optimization

Prompt AI to suggest a small optimization using no private PDK data; review diff; repeat identical reference test suite and timing. Require explanation when a change increases resources while meeting latency target, and reject suggestions that drop width, change contract or suppress warnings.

The reference flow should be checked against the installed tools.
**Suggested practice:** implementation comparison and screenshots or text reports; each student interprets one critical path and explains alternatives.
**Extension:** DFT/scan, test coverage, multi-corner analysis, packaging/chiplet interfaces, yield and binning; concepts only in ECE 260.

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
