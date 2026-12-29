# Lab 04 — Equivalent logic: simplify and prove

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab04-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab04/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab04/report-template.md)

**Editable RTL templates:** [`rtl/lab04_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab04/rtl/lab04_core.sv)  
**Testbench:** [`sim/tb_lab04.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab04/sim/tb_lab04.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 4 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_04/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

Different programs can implement the same behavior. Here different Boolean expressions must implement the same truth table, even after a priority condition is added.

**Transfer checkpoint:** Describe a complete finite input space and use it to compare two implementations without assuming their source expressions are equivalent.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260 · February 2, 2027 · Basys 3 · 165-minute meeting**  
Preparation: 30–45 minutes. Finish routine cleanup within about one hour. This lab starts independently of Lab 03. Edit `rtl/lab04_core.sv`; keep the supplied baseline, board wrapper and reference table unchanged. Use the simulation and board-build commands in the course Start Here guide. The same source supports the course open toolchain or the Vivado alternative.

## 1. Purpose and preparation

You will simplify two Boolean functions, demonstrate equivalence for all legal inputs, add a higher-priority requirement, and distinguish logical equivalence from physical timing. By checkoff you should be able to explain why fewer source operators do not necessarily imply fewer FPGA resources.

**161 refresher.** A Pico program can choose whether an indicator turns on. Here all input combinations describe a circuit that continuously computes its outputs. There is no polling loop, delay, or implicit execution order. The application is a small access controller: `grant` enables an action and `alert` requests attention. Both may be asserted for some ordinary inputs; do not invent an exclusion rule. Four switches represent control conditions, not real sensors. No freshman hardware experience is required.

Before class:

1. Review AND, OR, NOT, distributivity and absorption. Write the result of `x | ~x` and explain the result for binary inputs.
2. Mark which variable changes fastest when counting a four-bit word. Our ordering is **d c b a**, with `a` the least-significant bit.
3. Use algebra or two Karnaugh maps to simplify the supplied expressions. Keep intermediate steps; a final unexplained equation is insufficient.
4. Predict one input where fault must change the result. Record both output pairs before running the checker.

## 2. Exact circuit contract

`lab04_core` has `controls[3:0]`, `fault`, `grant` and `alert`. Define `a=controls[0]`, `b=controls[1]`, `c=controls[2]`, `d=controls[3]`. Inputs and outputs are binary, active high and combinational. No reset, latch or clock belongs in this core. A testbench clock only provides convenient sample times.

The original deliberately redundant functions are:

```text
G0 = (~d & ~a & b & c) | (~d & ~a & b & ~c)
   | (~d &  a & c & b) | (~d &  a & c & ~b)
A0 = (d & a) | (d & ~a) | (b & c & d) | (b & c & ~d)
```

New requirement: **fault=1 forces grant=0 and alert=1 regardless of controls**. Otherwise use the original functions. Implement your simplified form with this override. The provided `lab04_redundant` baseline already includes it.

This independent table is the acceptance specification. The last two columns apply when fault=0. At fault=1 every row must produce grant=0, alert=1.

| controls, hex | d c b a | grant | alert |
| --- | --- | ---: | ---: |
| 0 | 0 0 0 0 | 0 | 0 |
| 1 | 0 0 0 1 | 0 | 0 |
| 2 | 0 0 1 0 | 1 | 0 |
| 3 | 0 0 1 1 | 0 | 0 |
| 4 | 0 1 0 0 | 0 | 0 |
| 5 | 0 1 0 1 | 1 | 0 |
| 6 | 0 1 1 0 | 1 | 1 |
| 7 | 0 1 1 1 | 1 | 1 |
| 8 | 1 0 0 0 | 0 | 1 |
| 9 | 1 0 0 1 | 0 | 1 |
| A | 1 0 1 0 | 0 | 1 |
| B | 1 0 1 1 | 0 | 1 |
| C | 1 1 0 0 | 0 | 1 |
| D | 1 1 0 1 | 0 | 1 |
| E | 1 1 1 0 | 0 | 1 |
| F | 1 1 1 1 | 0 | 1 |

Board mapping: SW3:0 are controls, SW4 is fault. LD0 is grant, LD1 alert, LD2 fault; other LEDs are off. The four display digits read `0 F C O`, where F is 0/1 fault, C is control hex, and O encodes `{00,alert,grant}`. Center reset resets the supplied display scanner only. It does not reset combinational control logic.

## 3. Build and verify

**Opening primer, 20 minutes.** Compare two equivalent expressions on paper. Trace how the independent table enters the checker. Identify the difference between a source expression, synthesized logic, and routed hardware.

**Implementation, about 55 minutes.** Run the unchanged starter simulation and preserve its first failure. Legal syntax does not imply correct behavior. Replace the two placeholder assignments with your simplified expressions. Use explicit parentheses to preserve your derivation. Avoid sequential blocks and delay statements. Run simulation after completing each output; inspect the first failing input rather than scrolling past it.

**Verification, about 35 minutes.** Read `sim/tb_lab04.sv`. It checks all 32 input combinations against literal expected outputs, checks the supplied baseline separately, asserts/removes fault without changing controls, and reverses the control sequence. Explain why reverse order helps expose accidental retained state. Add one named test based on your prelab fault example. Do not replace the independent table with your simplified equation.

Temporarily remove only the fault override from your implementation. Run the checker, identify a counterexample, then restore the correct design. This is an intentional local bug experiment; submit the corrected source. Capture one waveform showing controls unchanged while fault asserts and clears. Zero-delay simulation shows sampled functional outputs, not real propagation delays.

**Synthesis and board, about 35 minutes.** Build/program the supplied `lab04_top` using Start Here. Demonstrate normal grant, simultaneous grant/alert, and fault override. For the resource comparison, synthesize `lab04_core` and `lab04_redundant` separately using the same device and synthesis settings; use each as a synthesis top and do not attempt to program a core without its wrapper. The course tool guide describes changing the synthesis top. Record tool/version, LUT count and any retained registers. A zero register count is expected. Equal LUT counts are a valid result: the tool can perform the same Boolean reduction. If the course machine cannot expose core-only reports, preserve the functional comparison and obtain the two supplied instructor reports for analysis.

## 4. Timing observation and results

Consider an illustrative gate model `H=(u&v)|(~u&w)` with v=w=1. Let u fall at 10 ns. The two product terms have unequal path delays. These **supplied hypothetical samples are not Basys 3 measurements**:

| Time, ns | u | u&v path | ~u&w path | delayed H |
| ---: | ---: | ---: | ---: | ---: |
| 9 | 1 | 1 | 0 | 1 |
| 10 | 0 | 1 | 0 | 1 |
| 12 | 0 | 0 | 0 | 1 |
| 13 | 0 | 0 | 0 | 0 |
| 15 | 0 | 0 | 1 | 0 |
| 16 | 0 | 0 | 1 | 1 |

Mark the interval inconsistent with the steady-state truth table. Explain its cause. Would an ideal RTL equivalence sweep reveal it? Why can neither this illustrative model nor an LED observation certify a routed circuit as glitch-free? Do not add HDL delays to the synthesizable design to imitate the diagram.

| Evidence | Prediction or observation |
| --- | --- |
| Initial failure and reason | |
| Algebra/K-map reduction steps | Attach |
| Fault test: input, expected, observed | |
| Full sweep and added test | |
| Baseline LUTs / simplified LUTs / tool | |
| Board input and observed outputs | |
| Hazard interval and explanation | |

Discuss: Which assumption makes an exhaustive binary truth-table check complete? What does it leave untested? If two forms use equal LUT counts, what benefit can a clear simplified source still provide? How would confusing `{alert,grant}` with `{grant,alert}` change your diagnosis?

## 5. Checkoff and submission

Reserve the last 20 minutes for checkoff and recovery. Show the derivation, passing checker, deliberate-bug failure, actual resource evidence and board demonstration. Each partner explains one table row and why the fault requirement has priority. Submit your changed source, checker log, one informative waveform, resource table and 150–250 words discussing one discrepancy you investigated. Identify your source revision. If you used AI, record one suggestion, your decision and an independent check that could reject it.

| Criterion | Points |
| --- | ---: |
| Supported simplification and explicit override | 3 |
| Exhaustive independent checks, added test and restored bug experiment | 4 |
| Board demonstration and resource comparison | 2 |
| Clear explanation and reproducible submission | 1 |
| Total | 10 |

**Optional extension:** implement the same contract as a 32-entry table, prove equivalence and compare synthesized resources under identical settings. Do not infer speed from expression length. Finish the required core first.

Conceptual inspiration: [AMD/XUP HDL Design using Vivado](https://www.amd.com/en/corporate/university-program/vivado/vivado-teaching-material/hdl-design.html), Boolean modeling and synthesis comparison. This workbook, specification and RTL are original course material.
