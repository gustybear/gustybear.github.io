---
title: 'ECE 260: Introduction to Digital Design'
subtitle: 'Spring 2027 · Lecture notes'
summary: 'Lecture handouts for ECE260: Introduction to Digital Design'
weight: 1
sidebar:
  open: true
---

[Spring 2027 course page](../../../teaching/course_ece260_2027_spring/) · [Laboratory workbooks and starter downloads](../../labs/ece260-spring2027/)

These handouts follow the Spring 2027 lecture sequence: logic and arithmetic, state and RTL systems, then processors and AI accelerators. Each day develops a concept, a worked example, and a check that students can follow during class. Complete RTL and verification examples also support study after class.

The final third deliberately goes beyond the current ECE 260 zyBook. Pipelines, caches, out-of-order execution, multicore and AI accelerators are part of this lecture sequence. Use this index for the order of lecture topics and the course page for the assigned reading; chapter numbering and lecture-week numbering need not match.

Figures are instructional schematics; numerical power, performance and area examples are illustrative unless identified as measurements. HDL examples require checking in the course tool flow. Follow the course page and instructor announcements for graded work, deadlines and exam scope.

| Week | Dates | Lecture notes |
| --- | --- | --- |
| 01 | Jan 11–15 | [From a specification to hardware](week_01/) |
| 02 | Jan 20–22 | [Number systems, arithmetic and quantization](week_02/) |
| 03 | Jan 25–29 | [Gates, transistors and modern foundry technology](week_03/) |
| 04 | Feb 1–5 | [Boolean algebra, minimization and equivalence](week_04/) |
| 05 | Feb 8–12 | [Combinational design and hierarchical systems](week_05/) |
| 06 | Feb 17–19 | [Arithmetic circuits, ALU and Midterm I review](week_06/) |
| 07 | Feb 22–24 | [Latches, flip-flops, clocks and timing](week_07/) |
| 08 | Mar 1–5 | [Finite state machines and protocol controllers](week_08/) |
| 09 | Mar 8–12 | [Registers, counters, serial links and CDC](week_09/) |
| 10 | Mar 15–19 | Spring recess — no lecture |
| 11 | Mar 22–24 | [RTL datapaths, streaming memory and Midterm II review](week_11/) |
| 12 | Mar 29–31 | [RTL optimization and real chip implementation](week_12/) |
| 13 | Apr 5–9 | [Programmable processors, RISC-V/Arm ISAs and datapath/control](week_13/) |
| 14 | Apr 12–16 | [Pipelined RISC and hazards](week_14/) |
| 15 | Apr 19–23 | [Memory technologies, caches and the memory wall](week_15/) |
| 16 | Apr 26–30 | [Out-of-order, multicore and AI accelerators](week_16/) |
| 17 | May 3–5 | [Capstone integration and cumulative review](week_17/) |

Weeks 7 and 12 include supplementary reading for the tentative midterm days (February 26 and April 2); the exams remain scheduled as indicated on the course page.


## How to use the notes

Read the day's headings and learning goals before class. During class, draw the circuit or trace alongside the worked example, then attempt the checkpoint before reading on. After class, use the complete RTL and independent reference checks to reproduce the behavior.

The full code listings are study references as well as demonstration material; they need not be typed line by line during a lecture. A useful 50-minute rhythm is 5 minutes recalling prerequisites, 10 minutes developing the concept, 20 minutes working a trace or design, 10 minutes checking understanding, and 5 minutes connecting to the next topic.

## How the whole course connects

### Weeks 1–2: specification, HDL and numbers

- **Bring forward:** Basic programming and arithmetic.
- **Develop:** A specification defines behavior; bit patterns need a width and interpretation; HDL describes concurrent hardware.
- **Connect next:** A Boolean function needs physical switches and a circuit implementation.

### Weeks 3–4: devices and Boolean logic

- **Bring forward:** Bits, truth tables and simple HDL.
- **Develop:** Gates implement functions with electrical and timing limits; algebra and minimization produce equivalent implementations.
- **Connect next:** Reusable gates become selection, comparison and arithmetic blocks.

### Weeks 5–6: combinational datapaths

- **Bring forward:** Gates, Boolean equations and bit widths.
- **Develop:** Encoders, muxes, comparators, adders and ALUs compute a result from current inputs.
- **Connect next:** A computation that spans time must store values and coordinate updates.

### Weeks 7–9: state and interfaces

- **Bring forward:** Combinational datapaths and propagation delay.
- **Develop:** Registers store values; clocks constrain updates; FSMs control sequences; counters and shifters implement serial interfaces.
- **Connect next:** Combine control with an explicit datapath and a transaction protocol.

### Weeks 11–12: complete RTL systems

- **Bring forward:** FSMs, registers, arithmetic and timing.
- **Develop:** Schedule operations, buffer data in FIFOs, verify acceptance/completion, and optimize a design under physical constraints.
- **Connect next:** A processor is a reusable datapath whose controller interprets instructions.

### Weeks 13–14: programmable and pipelined processors

- **Bring forward:** Controller/datapath separation and RTL scheduling.
- **Develop:** RISC-V and Arm AArch64 illustrate ISA-visible behavior; single-cycle, multicycle and pipelined machines preserve it with different schedules.
- **Connect next:** Memory latency and bandwidth limit the pipeline's useful throughput.

### Weeks 15–16: memory and advanced architecture

- **Bring forward:** Pipeline dependencies and latency/throughput.
- **Develop:** Caches exploit locality; dynamic scheduling and parallel machines exploit independent work; coherence coordinates shared data.
- **Connect next:** An accelerator must satisfy both an arithmetic contract and a system data-movement contract.

### Week 17: integration and synthesis

- **Bring forward:** Every earlier design layer.
- **Develop:** Compare serial and parallel dot-product engines, verify their interfaces, and explain end-to-end trade-offs.
- **Connect next:** Defend a design from its bit widths through its timing, verification and system behavior.

Week 13 introduces Arm AArch64 immediately after the RISC-V datapath, so students can compare two ISAs before studying their implementation techniques. Weeks 16–17 revisit the comparison in multicore and cumulative-review questions.

Week 8 introduces the small counter and shift-register operations needed for its SPI controller before Week 9 develops those components fully. Week 14 uses an explicitly simplified memory model; Week 15 then explains what happens when real memory cannot meet that model. These are stated teaching assumptions, not missing prerequisites.

## Optional broader reading

For the industry story behind the hardware, see the [recommended books on chips, computing and AI](../../../teaching/course_ece260_2027_spring/#optional-reading). Start with Chris Miller’s *Chip War*; James Ashton’s *The Everything Blueprint* focuses on Arm, Stephen Witt’s *The Thinking Machine* on Nvidia, and Parmy Olson’s *Supremacy* on the AI industry. These optional readings connect to the technical lectures without adding homework.

## Conventions used across the notes

- **Bit interpretation:** specify width and signedness before arithmetic. A bit pattern has no inherent signed interpretation. Widen values before an exact sum or product requires it.
- **Clocked behavior:** inputs and old state are sampled at an active edge; nonblocking assignments update stored outputs after that edge. A table must say whether it shows values before or after the edge.
- **Transactions:** acceptance occurs when the named valid and ready signals are both asserted at the sampling edge, subject to the reset contract. Output availability and output transfer are separate events when a consumer stalls.
- **Latency and throughput:** unless explicitly stated otherwise, latency is measured from the input-acceptance edge to the edge after which the result is valid. Initiation interval is the spacing between accepted transactions. Under sustained ready conditions, throughput is clock frequency divided by initiation interval. A launch-to-output measurement includes any separately stated input-launch interval.
- **Verification and implementation:** a correct simulation establishes behavior only for the checks performed. Timing, resource and power claims require the relevant constraints and implementation evidence.

The 2026 course sequence and lecture materials informed the selection: classical combinational/sequential circuits, integrated devices, metastability and Llama training coordination, SPI diagnostic waveforms, ASM/datapath and FIFO, practical RTL optimization, physical design, RISC-V and pipeline hazards, cache and memory, OoO/renaming/ROB, multicore coherence, GPU and matrix engines. Modern vendor examples use public technical materials available by December 2026; illustrative classroom calculations are not vendor measurements.

