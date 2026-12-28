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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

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

### How CMOS gates implement the Boolean abstraction

An NMOS with source near ground turns on when gate-to-source voltage is sufficiently high. A PMOS with source near VDD turns on when its gate is sufficiently low relative to its source. View the devices first as controlled switches, then remember their resistance, capacitance, leakage and nonideal thresholds. A complementary static CMOS gate has a pull-up network (PUN) of PMOS devices to VDD and a pull-down network (PDN) of NMOS devices to ground. For valid stable 0/1 inputs in an ordinary static gate, one network conducts and the other is off, apart from leakage.

![CMOS inverter, NAND and NOR transistor-level schematics](fig_cmos.svg)

*Figure 1. The inverter uses one PMOS and one NMOS. NAND has parallel PMOS pull-up and series NMOS pull-down; NOR has series PMOS pull-up and parallel NMOS pull-down. Gate bubbles denote active-low PMOS control; rails and the output node are explicit.*

| A | B | NAND PDN conducts? | NAND output | NOR PDN conducts? | NOR output |
|---:|---:|---|---:|---|---:|
| 0 | 0 | No | 1 | No | 1 |
| 0 | 1 | No | 1 | Yes | 0 |
| 1 | 0 | No | 1 | Yes | 0 |
| 1 | 1 | Yes | 0 | Yes | 0 |

A two-input NAND uses four transistors, and an AND can follow it with an inverter (six). Real libraries size devices and offer compound AOI/OAI gates, such as Y=~(A·B+C); its PDN is series A,B in parallel with C, and PUN is the dual. A static complex gate naturally computes an inversion. If both networks conduct simultaneously during a transition, there is a short-circuit current pulse; if neither conducts due to intentional tri-state operation, output is not actively driven.

#### Transfer characteristics and digital design

A digital receiver interprets a low below VIL and high above VIH; input values between those thresholds are not guaranteed. A driver guarantees VOL and VOH under specified conditions. Noise margins are NML=VIL−VOL and NMH=VOH−VIH. For example if VOLmax=.2 V, VILmax=.8 V, VIHmin=2.0 V and VOHmin=2.4 V, margins are .6 V and .4 V. These are illustrative interface levels, not a claim about a particular technology.

Propagation delay measures the time for an input transition to produce the resulting output transition. Rise/fall time describes how quickly voltage traverses specified levels. Increasing fanout increases capacitive load and can slow the edge. MOS gates ideally draw little steady-state input current; the source still charges/discharges parasitic capacitances.

## Wednesday Jan 27 — Delays, power and high impedance


Approximate lumped RC transition V(t)=VDD(1−e^(−t/RC)), 50% delay≈0.69RC. For R=1 kΩ, C=20 pF, τ=20 ns, delay≈13.8 ns. For receiver threshold 0.7VDD, time≈24.1 ns. A logic path with three gates, fanout and wires can have a long critical path; logic depth alone is incomplete. Long fast wires may need transmission-line analysis.

Dynamic switching power P≈α·C_eff·VDD²·f with activity α defined consistently (charging events per clock), plus leakage and short-circuit terms. α=.2, C=10 pF, V=1 V, f=100 MHz yields .2 mW for the aggregate modeled load; voltage to .8 V lowers this component to .128 mW at same C/f/activity, but delay/leakage can change. Energy per operation depends on switching count and time.

High-Z means output drivers off, not 0 or 1; a pull-up/down or another driver establishes the node. Push-pull actively drives both states; open-drain sinks current and releases for high. Model tri-state on an external bus:
```systemverilog
assign bus_pin = oe ? data_out : 1'bz; // top-level inout concept
```
Internal FPGA tri-states generally map to mux logic; external I/O buffers implement actual high-Z. If two push-pull drivers disagree, contention can cause current and undefined voltage, not just HDL X. A pull-up with 4.7 kΩ and 50 pF reaches .7VDD in about 283 ns; too slow for some clocking interfaces. Diagnose a slow edge by probing at the receiver, comparing rise/fall, checking pin mode and loading, not declaring one root cause from a screenshot.

### Tri-state, high impedance, open drain and transmission gates

A high-Z output is an electrically disconnected driver in the ideal model, not a logic-high voltage. A tri-state push-pull buffer disables both output devices when output enable is false. Control must guarantee one active driver on a shared bus. With neither enabled, a pull resistor or bus keeper may define the level; leakage and charge otherwise make it unreliable. If two strong outputs drive opposite values, a simulator resolves the net to X; hardware can draw damaging current. Prevent contention by design.

![Tri-state and open-drain output structures](fig_bus.svg)

*Figure 2. In a simplified tri-state CMOS stage, an enable-controlled series device disconnects each rail. A separate open-drain transmitter can pull low but relies on a resistor to return high.*

```systemverilog
module shared_pin(input logic a,b, ea,eb,
                  output wire bus);
    assign bus = ea ? a : 1'bz;
    assign bus = eb ? b : 1'bz;
endmodule
```

This illustrates resolved signals at I/O. Most modern FPGA fabrics implement internal bus selection as multiplexers rather than actual internal tri-state wires. In combinational logic choose a MUX and explicit valid state. At the I/O pin follow the board and target's buffer primitives.

A transmission gate uses parallel NMOS and PMOS driven by complementary enable signals, passing both logic levels more effectively than an NMOS-only switch. It can help implement a latch or multiplexing network. An open-drain connection has a pull-up resistor and devices that only pull low, enabling wired-AND behavior in positive logic. It cannot actively charge the line high; rise time depends on RC. For R=4.7 kΩ and C=20 pF, τ=94 ns; reaching 70% of supply takes about 113 ns. Compare with required half-cycle at your bus speed.

**Power calculation.** Dynamic power approximated by αCV²f. At α=.1, C=10 pF, V=1 V, f=100 MHz, P=.1 mW for the modeled load. Lowering voltage to .8 V with other parameters unchanged yields .064 mW, but actual voltage changes affect delay, reliability and leakage. Clock nets may have high activity; SRAM and interconnect consume energy too.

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

### Foundry technology: the switch evolves, the logic contract remains

![Planar, FinFET and nanosheet GAA conceptual cross-sections](fig_devices.svg)

*Figure 3. Conceptual cross sections, not manufacturing masks: a planar channel is controlled from the top, FinFET wraps gate control around the fin, and a stacked nanosheet GAA surrounds each sheet.*

Modern standard cells are designed in a process design kit (PDK): transistor models, layer rules, permitted geometries, device and library views, timing/power tables and verification decks. An inverter may come in drive strengths X1, X2, X4. A stronger driver can reduce the delay of a heavy load at the cost of area, input capacitance and energy. Higher threshold cells can save leakage but generally switch more slowly. Design corners account for variation in process, voltage, and temperature.

| Technology concept | Design consequence |
|---|---|
| Planar MOSFET | Gate primarily above channel; mature processes still valuable |
| FinFET | Fin geometry improves channel control; discrete fin choices |
| Gate-all-around nanosheet | Surrounds channel and permits sheet-width design choices |
| Backside power network | Can improve power routing and voltage drop; still needs signoff |
| Chiplets and advanced packaging | Partition functions across dies, but interface, yield and thermal constraints matter |

As a 2027-facing snapshot using published vendor materials available by December 2026: TSMC reports N2 nanosheet volume production began Q4 2025 and describes A16 integrating nanosheets with backside Super Power Rail. Intel describes 18A as using RibbonFET GAA and PowerVia. Process names are commercial labels, not an exact universal gate-length measurement; roadmaps and realized PPA vary by design and operating point. See [TSMC advanced HPC technologies](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech) and [Intel 18A](https://www.intel.com/content/www/us/en/foundry/process/18a.html). For students, the objective is to understand how gate-level constraints propagate upward to RTL decisions, not to memorize a node ranking.

A fabless designer builds a design with foundry-qualified technology and libraries; a foundry fabricates it. Cadence, Synopsys, Siemens EDA and open tools have different roles across logic synthesis, simulation, physical implementation and verification. FPGA labs use programmable fabric and do not require a foundry PDK. Week 12 revisits the physical flow with concrete area/timing examples.

## References and further reading

- [7] TSMC, [Advanced HPC logic technology](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech) and [A16](https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_A16). Manufacturer-reported status and targets; not independent PPA comparisons or promises of course access.


*2026 teaching emphasis: Fundamental CMOS gates, transistor technology, high-Z state and industry CAD/foundry context.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

