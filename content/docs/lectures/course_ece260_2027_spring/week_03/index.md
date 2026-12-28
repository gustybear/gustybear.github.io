---
draft: false
title: 'Week 03: Gates, transistors and modern foundry technology'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Jan 25, 27, 29 | Theme:** The textbook gate is a physical circuit.

## Connection to the course

- **Bring forward:** Week 1 introduced AND, OR, NOT and XOR; Week 2 made bit values and widths explicit. NAND and NOR invert the AND and OR results.
- **This week:** Explain how transistors implement those truth tables and how voltage, loading, delay and power constrain a real circuit.
- **Next connection:** [Week 4](../week_04/) transforms Boolean logic while preserving function; Week 12 revisits technology choices and physical implementation.

### Learning goals

- Construct complementary CMOS inverter, NAND and NOR networks and explain noise margins.
- Distinguish driven logic levels from high impedance; estimate simple RC delay and dynamic power.
- Connect transistor structures, libraries and FPGA resources to the RTL-to-chip implementation flow.

## Monday Jan 25 — CMOS logic and electrical abstraction

### MOSFETs as controlled switches

An NMOS with source near ground turns on when its gate-to-source voltage is sufficiently high. A PMOS with source near VDD turns on when its gate is sufficiently low relative to its source. An idealized NMOS passes a strong low; a PMOS passes a strong high.

Start with this switch model, then remember resistance, capacitance, leakage and nonideal thresholds. A static complementary CMOS gate has a PMOS pull-up network (PUN) to VDD and an NMOS pull-down network (PDN) to ground. For valid, stable binary inputs, one network conducts and the other is off, apart from leakage.

### Inverter, NAND and NOR networks

For an inverter, both gates receive A. At A=0 the PMOS is on and NMOS off, pulling Y high; at A=1 the NMOS is on and PMOS off, pulling Y low. Read the output node between the two networks.

For NAND, the NMOS devices are in series, so both inputs must be high to pull down; parallel PMOS devices let either low input pull up. NOR is the dual: parallel NMOS devices let either high input pull down, while series PMOS devices require both inputs low to pull up.

![CMOS inverter, NAND and NOR transistor-level schematics](fig_cmos.svg)

*Figure 1. The inverter uses one PMOS and one NMOS. NAND has parallel PMOS pull-up and series NMOS pull-down; NOR has series PMOS pull-up and parallel NMOS pull-down. Gate bubbles denote active-low PMOS control; rails and the output node are explicit.*

| A | B | NAND PDN conducts? | NAND output | NOR PDN conducts? | NOR output |
|---:|---:|---|---:|---|---:|
| 0 | 0 | No | 1 | No | 1 |
| 0 | 1 | No | 1 | Yes | 0 |
| 1 | 0 | No | 1 | Yes | 0 |
| 1 | 1 | Yes | 0 | Yes | 0 |

An inverter uses two transistors; these static CMOS NAND2 and NOR2 gates each use four. An AND can be made from NAND followed by an inverter (six in this topology). XOR has several possible implementations. Transistor count alone is not cell area: drive strength, routing and cell layout matter.

During a transition, both networks can briefly conduct, producing short-circuit current. Capacitance and finite drive current create propagation delay. Intentional tri-state operation instead disconnects both rails.

**Board problem:** Build y=¬((A·B)+C) with NMOS network (A series B) parallel C. PMOS dual (A parallel B) series C. y=0 for C=1 or both A,B=1. Six MOSFET idealized complementary cell. Physically draw supply and ground.

### Logic thresholds and noise margin

A receiver guarantees a low at or below `V_IL,max` and a high at or above `V_IH,min`. The intervening range is not guaranteed. A driver guarantees `V_OL,max` and `V_OH,min` under specified load and operating conditions.

The interface noise margins are:

- `NM_L=V_IL,max-V_OL,max`.
- `NM_H=V_OH,min-V_IH,min`.

| Illustrative interface | VOL,max | VIL,max | VIH,min | VOH,min | NM,L | NM,H |
|---|---:|---:|---:|---:|---:|---:|
| Example 3.3 V I/O levels | 0.4 V | 0.8 V | 2.0 V | 2.4 V | 0.4 V | 0.4 V |
| Alternative low-output guarantee | 0.2 V | 0.8 V | 2.0 V | 2.4 V | 0.6 V | 0.4 V |

These are teaching examples. Use the actual board datasheet values in the lab, and do not connect driven outputs together casually.

Propagation delay measures the time for an input transition to produce the resulting output transition. Rise/fall time describes how quickly voltage traverses specified levels. Increasing fanout increases capacitive load and can slow the edge. MOS gates ideally draw little steady-state input current; the source still charges/discharges parasitic capacitances.

## Wednesday Jan 27 — Delays, power and high impedance

### Estimate an RC transition

For a lumped RC charging model, `V(t) = V_DD × (1 − e^(−t/RC))`. The 50% delay is approximately `0.69RC`. With R=1 kΩ and C=20 pF, the time constant is 20 ns, the 50% delay is about 13.8 ns, and reaching `0.7V_DD` takes about 24.1 ns.

A critical path includes gate, load and wire effects. Logic depth alone does not determine its delay; electrically long wires with fast transitions may require transmission-line analysis.

### Dynamic power, activity and energy

Approximate switching power as `P ≈ α × C_eff × V_DD² × f`, with activity α defined as charging events per clock. Leakage and short-circuit power are additional terms. Energy per operation depends on the number of switching events and the time required.

| α | C | VDD | f | Modeled switching power |
|---:|---:|---:|---:|---:|
| 0.2 | 10 pF | 1.0 V | 100 MHz | 0.2 mW |
| 0.2 | 10 pF | 0.8 V | 100 MHz | 0.128 mW |
| 0.1 | 10 pF | 1.0 V | 100 MHz | 0.1 mW |
| 0.1 | 10 pF | 0.8 V | 100 MHz | 0.064 mW |

These comparisons hold C, f and activity fixed. Actual voltage changes also affect delay, leakage and reliability. Clock nets, SRAM and interconnect consume energy as well.

### High impedance and shared outputs

High-Z means the output driver is off, not that the wire is 0 or 1. Another driver, a pull resistor or a bus keeper may establish its voltage. Without one, leakage and stored charge make the level unreliable.

A push-pull stage actively drives both levels; a tri-state stage can disconnect both rails. On a shared bus, control must ensure only one active push-pull driver. Opposite strong drives resolve to X in simulation and can cause damaging current and undefined voltage in hardware.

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

A single top-level I/O drive can be modeled as `assign bus_pin = oe ? data_out : 1'bz;`. This is an I/O concept: internal FPGA tri-states generally map to multiplexers. Use target I/O primitives and board constraints for the actual pins.

### Open drain, pull-ups and transmission gates

An open-drain transmitter only sinks current or releases the line. A pull-up resistor establishes the high level, giving wired-AND behavior in positive logic. It cannot actively charge the bus, so the high transition is limited by RC.

| Pull-up and load | RC | Time to 70% of supply |
|---|---:|---:|
| 4.7 kΩ, 20 pF | 94 ns | about 113 ns |
| 4.7 kΩ, 50 pF | 235 ns | about 283 ns |

Compare the transition time with the available bus timing budget. Diagnose slow edges at the receiver: check rise/fall times, pin mode and loading before assigning a cause.

A **transmission gate** places NMOS and PMOS in parallel with complementary enable signals. Together they pass both logic levels more effectively than an NMOS-only switch. Transmission gates can implement latches and multiplexing networks.

## Friday Jan 29 — From planar MOSFETs to GAA, from cells to chips

### Device structure and process names

Draw side-view sketches: planar channel controlled from above; FinFET gate around multiple sides of a fin; gate-all-around (GAA) gate wraps nanosheets, improving electrostatic control as devices shrink. Node labels are commercial technology generation names, not a single literal feature size. Wires, contacts, variability, thermal/power delivery and yield limit designs as well as transistors.

![Planar, FinFET and nanosheet GAA conceptual cross-sections](fig_devices.svg)

*Figure 3. Conceptual cross sections, not manufacturing masks: a planar channel is controlled from the top, FinFET wraps gate control around the fin, and a stacked nanosheet GAA surrounds each sheet.*

| Technology concept | Design consequence |
|---|---|
| Planar MOSFET | Gate primarily above channel; mature processes still valuable |
| FinFET | Fin geometry improves channel control; discrete fin choices |
| Gate-all-around nanosheet | Surrounds channel and permits sheet-width design choices |
| Backside power network | Can improve power routing and voltage drop; still needs signoff |
| Chiplets and advanced packaging | Partition functions across dies, but interface, yield and thermal constraints matter |

### Foundry case studies and their limits

TSMC’s published HPC material reports N2 nanosheet volume production in 2025 and describes A16 as nanosheets plus backside Super Power Rail, with production readiness targeted for 2026 [7]. Intel describes 18A as RibbonFET gate-all-around transistors with PowerVia backside power delivery.

Backside power can free front-side routing for signals and reduce supply droop. The benefit depends on the design and process. These are manufacturer descriptions, not independent PPA comparisons; verify roadmap status against current primary sources before lecture. See [TSMC advanced HPC technologies](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech) and [Intel 18A](https://www.intel.com/content/www/us/en/foundry/process/18a.html).

### PDKs, standard cells and implementation

FEOL concerns devices; BEOL concerns wiring. EUV is a patterning technology, not a different Boolean gate. A process design kit (PDK) supplies process-specific device models, design rules, layer mapping and verification data. Compatible standard-cell libraries supply characterized gates, flip-flops and buffers with logical, timing, power and physical views.

Cells may offer drive strengths such as X1, X2 and X4. A stronger driver can reduce heavy-load delay at the cost of area, input capacitance and energy. Higher-threshold cells can save leakage but generally switch more slowly. Process, voltage and temperature corners account for operating variation.

```text
Boolean/RTL → synthesis → library cells / FPGA LUT + FF
ASIC: floorplan → place → clock tree → route → checks → GDSII
FPGA: map → place → route → timing → bitstream → board
```

A LUT can implement any one-output Boolean function of up to k inputs using a 2^k-bit table; a 6-LUT has 64 truth entries. A NAND on a 6-LUT occupies some fabric resource; a library NAND cell occupies defined silicon geometry. Comparing counts across platforms is meaningless without normalization. Use same target, constraint, workload and tool version.

A fabless designer builds a design with foundry-qualified technology and libraries; a foundry fabricates it. Cadence, Synopsys, Siemens EDA and open tools have different roles across logic synthesis, simulation, physical implementation and verification. FPGA labs use programmable fabric and do not require a foundry PDK. Week 12 revisits the physical flow with concrete area/timing examples.

### Demonstration, practice and bridge to Boolean design

**Demo:** Map NAND, XOR and a small mux on Vivado; show LUT logic and routing. If installed, open layout viewer on an educational standard cell. Ask AI to suggest implementations for a three-input gate, then independently confirm truth table and synth results; not all gates have equal delay.

**Suggested practice:** three implementations of a function (equation, gate hierarchy, case table) plus exhaustive tests; read LUT count; document I/O voltage assumptions.

**Extension:** Device architecture, standard-cell sizing and routing interact; chiplets and advanced packaging address system integration, not gate-level truth tables.

## References and further reading

- [7] TSMC, [Advanced HPC logic technology](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_advancedTech) and [A16](https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_A16). Manufacturer-reported status and targets; not independent PPA comparisons or promises of course access.

*2026 teaching emphasis: Fundamental CMOS gates, transistor technology, high-Z state and industry CAD/foundry context.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
