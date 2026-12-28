---
title: ECE260 (Spring, 2027) — Lecture Notes
summary: 'Lecture handouts for ECE260: Introduction to Digital Design'
weight: 1
sidebar:
  open: true
---

[Spring 2027 course page](../../../teaching/course_ece260_2027_spring/)

These expanded, textbook-style Markdown handouts replace slide handouts. They reconstruct the Spring and Fall 2026 ECE260 teaching arc, from classical logic through RTL, physical implementation, processors and AI accelerators, with new explanatory figures, complete worked examples, circuit and waveform diagrams, SystemVerilog and independent testbench examples. Each teaching week is organized by the existing 2027 lecture dates. Figures are original instructional redraws, not calibrated measurements; numerical PPA examples are illustrative. Code is educational reference RTL; use the lab tool flow to check the target and constraints. Suggested practice and modern extensions support learning; assigned zyBooks activities, labs, and assessment policies remain those announced for the course.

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
| 13 | Apr 5–9 | [Programmable processors, ISA and datapath/control](week_13/) |
| 14 | Apr 12–16 | [Pipelined RISC and hazards](week_14/) |
| 15 | Apr 19–23 | [Memory technologies, caches and the memory wall](week_15/) |
| 16 | Apr 26–30 | [Out-of-order, multicore and AI accelerators](week_16/) |
| 17 | May 3–5 | [Capstone integration and cumulative review](week_17/) |

Weeks 7 and 12 include supplementary reading for the tentative midterm days (February 26 and April 2); the exams remain scheduled as indicated on the course page.


## How to use the notes

Read the corresponding lecture section before class; follow the worked example and reproduce the circuit or waveform during class. After class, run the HDL examples and try the practice problems using an independent reference. The handouts deliberately distinguish the core undergraduate design contract from advanced architecture, foundry and AI-collaborative extensions.

The 2026 course sequence and lecture materials informed the selection: classical combinational/sequential circuits, integrated devices, metastability and Llama training coordination, SPI diagnostic waveforms, ASM/datapath and FIFO, practical RTL optimization, physical design, RISC-V and pipeline hazards, cache and memory, OoO/renaming/ROB, multicore coherence, GPU and matrix engines. Modern vendor examples use public technical materials available by December 2026; illustrative classroom calculations are not vendor measurements.
