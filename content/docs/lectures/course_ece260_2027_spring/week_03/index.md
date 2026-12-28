---
draft: false
title: 'Week 03: Gates, transistors and modern foundry technology'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 03 — Gates, transistors and modern foundry technology.
tags:
- teaching
- ece260
- lecture notes
weight: 3
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Jan 25, 27, 29 | Theme:** The textbook gate is a physical circuit.

**Outcomes:** Explain NMOS/PMOS switching and complementary logic; construct NAND/NOR; interpret noise margin/high-Z; estimate delay and power; distinguish transistor structures, cells, FPGA fabric and ASIC processes.

## Monday Jan 25 — CMOS logic and electrical abstraction


A receiver guarantees 0 at or below V_IL,max and 1 at or above V_IH,min; the intervening range is not guaranteed. Noise margins: NM_L=V_IL,max−V_OL,max; NM_H=V_OH,min−V_IH,min. For illustrative 3.3 V I/O with V_OL,max=.4, V_IL,max=.8, V_IH,min=2.0, V_OH,min=2.4 V, both margins=.4 V. Use actual board datasheet values in lab.

Explain MOS gate voltage controls conduction; idealized NMOS passes a strong low, PMOS a strong high. CMOS inverter PMOS between VDD and y, NMOS between y and ground; both gate terminals x. x=0 turns PMOS on, NMOS off → y=1; x=1 turns NMOS on, PMOS off → y=0. During switching, finite currents and capacitances mean delay/power. Avoid connecting outputs together casually.

```text
NAND2: pull-up PMOS A || PMOS B       NOR2: pull-up PMOS A — PMOS B
                      | y                                      | y
       pull-down NMOS A — NMOS B            pull-down NMOS A || NMOS B
```

Series NMOS requires both high, so NAND output falls only when A=B=1; parallel PMOS means any low can pull up. NOR dual: parallel NMOS means any high pulls down. Static complementary CMOS NAND2/NOR2 each uses four devices; inverter two. AND uses NAND + inverter (six in this simple topology), XOR has multiple implementation options. Do not equate transistor counts with area: drive strength, routing and cell design matter.

**Board problem:** Build y=¬((A·B)+C) with NMOS network (A series B) parallel C. PMOS dual (A parallel B) series C. y=0 for C=1 or both A,B=1. Six MOSFET idealized complementary cell. Physically draw supply and ground.

## Wednesday Jan 27 — Delays, power and high impedance


Approximate lumped RC transition V(t)=VDD(1−e^(−t/RC)), 50% delay≈0.69RC. For R=1 kΩ, C=20 pF, τ=20 ns, delay≈13.8 ns. For receiver threshold 0.7VDD, time≈24.1 ns. A logic path with three gates, fanout and wires can have a long critical path; logic depth alone is incomplete. Long fast wires may need transmission-line analysis.

Dynamic switching power P≈α·C_eff·VDD²·f with activity α defined consistently (charging events per clock), plus leakage and short-circuit terms. α=.2, C=10 pF, V=1 V, f=100 MHz yields .2 mW for the aggregate modeled load; voltage to .8 V lowers this component to .128 mW at same C/f/activity, but delay/leakage can change. Energy per operation depends on switching count and time.

High-Z means output drivers off, not 0 or 1; a pull-up/down or another driver establishes the node. Push-pull actively drives both states; open-drain sinks current and releases for high. Model tri-state on an external bus:
```systemverilog
assign bus_pin = oe ? data_out : 1'bz; // top-level inout concept
```
Internal FPGA tri-states generally map to mux logic; external I/O buffers implement actual high-Z. If two push-pull drivers disagree, contention can cause current and undefined voltage, not just HDL X. A pull-up with 4.7 kΩ and 50 pF reaches .7VDD in about 283 ns; too slow for some clocking interfaces. Diagnose a slow edge by probing at the receiver, comparing rise/fall, checking pin mode and loading, not declaring one root cause from a screenshot.

## Friday Jan 29 — From planar MOSFETs to GAA, from cells to chips


Draw side-view sketches: planar channel controlled from above; FinFET gate around multiple sides of a fin; gate-all-around (GAA) gate wraps nanosheets, improving electrostatic control as devices shrink. Node labels are commercial technology generation names, not a single literal feature size. Wires, contacts, variability, thermal/power delivery and yield limit designs as well as transistors.

Modern case study: TSMC describes N2 as nanosheet technology in volume production beginning in 2025 and A16 as nanosheets plus backside power delivery; its public material identifies 2026 as a production-readiness target [7]. Backside power can free front-side routing for signals and reduce supply droop, but actual benefit depends on design and process. Separate roadmap claims from measured parts; use fresh foundry sources before class. Explain FEOL devices vs BEOL wiring; EUV is a patterning technology, not a different Boolean gate. A PDK defines device models, design rules, layer mapping and other process-specific data; a standard-cell library contains characterized gates, FFs, buffers and physical views.

```text
Boolean/RTL → synthesis → library cells / FPGA LUT + FF
ASIC: floorplan → place → clock tree → route → checks → GDSII
FPGA: map → place → route → timing → bitstream → board
```

A LUT can implement any one-output Boolean function of up to k inputs using a 2^k-bit table; a 6-LUT has 64 truth entries. A NAND on a 6-LUT occupies some fabric resource; a library NAND cell occupies defined silicon geometry. Comparing counts across platforms is meaningless without normalization. Use same target, constraint, workload and tool version.

**Demo:** Map NAND, XOR and a small mux on Vivado; show LUT logic and routing. If installed, open layout viewer on an educational standard cell. Ask AI to suggest implementations for a three-input gate, then independently confirm truth table and synth results; not all gates have equal delay.
**Suggested practice:** three implementations of a function (equation, gate hierarchy, case table) plus exhaustive tests; read LUT count; document I/O voltage assumptions.
**Extension:** Device architecture, standard-cell sizing and routing interact; chiplets and advanced packaging address system integration, not gate-level truth tables.

## References and further reading

- [7] TSMC, [Advanced HPC logic technology](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech) and [A16](https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_A16). Manufacturer-reported status and targets; not independent PPA comparisons or promises of course access.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
