---
title: "ECE260: Introduction to Digital Design"
subtitle: "Spring, 2027 — Modern Digital Systems and Hardware Engineering"
summary: "Digital logic, synthesizable SystemVerilog, verification, timing, RTL architecture, FPGA implementation, and introductory hardware acceleration."
date: 2026-12-15T00:00:00+00:00
lastmod: 2026-12-15T00:00:00+00:00
featured: false
draft: true
authors:
- Yao Zheng
tags:
- digital circuit
- SystemVerilog
- FPGA
- RTL
- verification
- hardware acceleration
- offered course
categories: []
image:
  preview_only: true
projects: []
links:
- name: Textbook
  url: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027
---

> **Planning draft:** Topics, grading, laboratory equipment, and assessment dates are proposed until confirmed by the instructor. Consult STAR for official section meeting times and rooms.

# Executive Summary

This four-credit introductory course develops the foundations of digital circuit design and the engineering methods used to build reliable computing hardware. Students progress from Boolean logic and digital abstraction to arithmetic circuits, sequential logic, finite-state machines, register-transfer-level (RTL) design, memory and streaming interfaces. They use synthesizable SystemVerilog, simulation, FPGA implementation, timing analysis, and quantitative architectural comparisons. A culminating small fixed-point hardware accelerator integrates these skills. A brief RISC-V datapath example connects the course to ECE 361; full processor pipelines, caches, and architectural hazards are reserved for subsequent courses.

Prerequisite: ECE 160 or ECE 110 or ICS 111 or consent (confirm against current catalog).

# Logistics {#logistics}

| Item | Details |
| --- | --- |
| Instructor | [Yao Zheng](mailto:yao.zheng@hawaii.edu) |
| Sections | 001 (CRN 56487), 002 (CRN 56488); verify on STAR |
| Lecture | MWF, provisionally 9:30–10:20 AM; room TBD |
| Laboratory | Tuesday, section-specific times and rooms per STAR |
| Office hours | [Appointment](https://calendly.com/yaozheng-hawaii/30min) |
| Textbook | [Spring 2027 zyBook](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027); supplemental selections TBD |
| Tools | Vivado, SystemVerilog simulation, Git; Python reference models; optional open-source verification and ASIC-flow demos |

# Learning outcomes

By the end of the semester, students should be able to:

1. Represent signed, unsigned and fixed-point quantities and design combinational circuits.
2. Implement synthesizable, parameterized SystemVerilog and predict inferred hardware.
3. Analyze synchronous timing, reset behavior, metastability, and clock-domain crossing fundamentals.
4. Partition a specification into a datapath, controller, memory and interfaces.
5. Verify RTL with independent reference models, directed/random tests and elementary assertions.
6. Compare implementations quantitatively using latency, throughput, resource utilization, timing and estimated power.
7. Integrate, test and demonstrate a small FPGA-based digital system.

# Grading (proposed)

| Participation | Homework/challenges | Labs | Design project | Midterms (2) | Final |
| --- | --- | --- | --- | --- | --- |
| 5% | 10% | 20% | 15% | 25% | 25% |

The two midterms are provisionally 12.5% each. Final grading cutoffs, submission policies, permitted aids and exam formats will be announced in the finalized syllabus. AI-assisted development is proposed for designated homework/labs only; students must disclose assistance, independently verify results, and explain their designs. No AI or unauthorized networked devices during closed assessments. University academic integrity and accommodation policies apply.

# Schedule

[Full lecture handouts and worked examples](../../docs/ece260_2027_spring/)

## Lectures and laboratories

| Week | Lecture dates | Topics and handouts | Laboratory / checkpoint |
| --- | --- | --- | --- |
| 1 | Jan 11, 13, 15 | [Digital abstraction; CMOS; SystemVerilog](../../docs/ece260_2027_spring/#week-01) | Toolchain, Git, combinational smoke test |
| 2 | Jan 20, 22 | [Number representation; fixed-point arithmetic](../../docs/ece260_2027_spring/#week-02) | Parameterized arithmetic and edge cases |
| 3 | Jan 25, 27, 29 | [Boolean logic; synthesis; muxes and decoders](../../docs/ece260_2027_spring/#week-03) | Combinational RTL and self-checking tests |
| 4 | Feb 1, 3, 5 | [Adders, multipliers, ALU; critical paths](../../docs/ece260_2027_spring/#week-04) | Compare ALU architectures |
| 5 | Feb 8, 10, 12 | [Registers; setup/hold; clocks and reset](../../docs/ece260_2027_spring/#week-05) | Sequential design and timing reports |
| 6 | Feb 17, 19 | [FSM; metastability and synchronization](../../docs/ece260_2027_spring/#week-06) | FSM with synchronized input |
| 7 | Feb 22, 24, 26 | [Datapath/control partitioning; multicycle design](../../docs/ece260_2027_spring/#week-07) | Sequential MAC and Midterm I review |
| 8 | Mar 1, 3, 5 | [Verification; assertions; randomized testing](../../docs/ece260_2027_spring/#week-08) | Scoreboard and deliberate bug detection |
| 9 | Mar 8, 10, 12 | [Pipelining; throughput; spatial parallelism](../../docs/ece260_2027_spring/#week-09) | Pipelined arithmetic and comparison |
| 10 | Mar 15–19 | Spring recess | No lab |
| 11 | Mar 22, 24 | [Register files, synchronous memory and FIFO](../../docs/ece260_2027_spring/#week-11) | Synchronous FIFO |
| 12 | Mar 29, 31, Apr 2 | [Ready/valid; backpressure; UART and buses](../../docs/ece260_2027_spring/#week-12) | Streaming interface; Midterm II review |
| 13 | Apr 5, 7, 9 | [RISC-V instruction fields; ALU and datapath](../../docs/ece260_2027_spring/#week-13) | Decode/execute unit; project proposal |
| 14 | Apr 12, 14, 16 | [Multicycle processor; memory-mapped I/O; HW/SW interface](../../docs/ece260_2027_spring/#week-14) | Integrate supplied controller/interface |
| 15 | Apr 19, 21, 23 | [DSP; quantized MAC; accelerator microarchitecture](../../docs/ece260_2027_spring/#week-15) | Vector dot-product engine |
| 16 | Apr 26, 28, 30 | [FPGA and ASIC flows; PPA and timing closure](../../docs/ece260_2027_spring/#week-16) | Implementation, measurement and optimization |
| 17 | May 3, 5 | [Integration, design defense and final review](../../docs/ece260_2027_spring/#week-17) | Project demonstration |

No lectures January 18, February 15, March 26. The last instructional day is May 5; study period May 6–7.

## Assessment dates (HST)

| Assessment | Tentative schedule |
| --- | --- |
| Midterm I | February 26–28; take-home window, due time TBD |
| Midterm II | April 2–4; take-home window, due time TBD |
| Final examination | Friday May 14, 9:45–11:45 AM, in person, **conditional on the official MWF 9:30–10:29 AM start-time classification**; room TBD |

See the [UH Mānoa academic calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/) and [Spring 2027 final exam grid](https://manoa.hawaii.edu/undergrad/schedule/final-exams/spring/).

# Semester project: fixed-point vector accelerator

Implement a small vector dot-product engine using signed 8-bit operands, widened accumulation, a controller, and a streaming or supplied host interface. Start with a sequential MAC; compare against a pipelined or parallel design. Required deliverables: specification and block diagram, synthesizable RTL, independent reference model, automated tests including stalls and arithmetic corner cases, synthesis/timing results, demonstration and individual defense. Matrix multiplication or a systolic array is optional enrichment. No neural-network training is required.

Proposed project rubric: correctness 25%, verification 25%, measured hardware performance 20%, architectural justification 15%, individual defense 15%.

# Supplemental references

- [MIT 6.1910 Computation Structures](https://6191.mit.edu/)
- [MIT 6.2050 Digital Systems Laboratory](https://fpga.mit.edu/)
- [Stanford EE 108 Digital System Design](https://bulletin.stanford.edu/courses/ee-108)
- [UC Berkeley EECS 151](https://www-inst.eecs.berkeley.edu/~eecs151/sp26/)
- [Harris and Harris, Digital Design and Computer Architecture: RISC-V Edition](https://pages.hmc.edu/harris/ddca/ddcarv.html)
- [RISC-V specifications](https://riscv.org/technical/specifications/)

These references supplement, rather than replace, the introductory ECE 260 prerequisites and assignments.
