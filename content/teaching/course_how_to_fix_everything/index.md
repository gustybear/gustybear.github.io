---
title: "ECE 491x / 693x (Special Topics): How to Fix Everything — From Electrical Appliances to Integrated Circuits"
subtitle: "Fall 2027 (Proposed) — Stacked Undergraduate and Graduate Course"
summary: "Diagnose and repair systems from appliances to integrated circuits through computer engineering, physical evidence, and human–AI collaboration."
date: 2026-12-18T00:00:00-10:00
featured: false
image:
  filename: featured.png
  filename_top: featured.png
  focal_point: Center
draft: false
authors:
  - Yao Zheng
tags:
  - proposed course
  - computer engineering
  - hardware-software co-design
  - computer architecture
  - digital verification
  - electrical engineering
  - electronics
  - circuit troubleshooting
  - PCB repair
  - embedded systems
  - integrated circuits
  - semiconductor failure analysis
  - design for testability
  - human-AI collaboration
categories: []
projects: []
---

> **Fall 2027 proposal — not yet offered.** ECE 491x / 693x is a proposed stacked undergraduate–graduate course. The matching suffix (C: Circuits or E: Computer Hardware), enrollment, schedule, and approvals remain TBD.

Contact: [Email instructor](#email-bWFpbHRvOnlhby56aGVuZ0BoYXdhaWkuZWR1P3N1YmplY3Q9JTVCRUNFJTIwNDkxeCUyMCUyRiUyMDY5M3glMjBIb3clMjB0byUyMEZpeCUyMEV2ZXJ5dGhpbmclNUQ=) — use “[ECE 491x / 693x How to Fix Everything]” in the subject line.

# Executive Summary

How do we diagnose an unfamiliar device, locate its fault, restore functionality, and prove the repair works?

This computer engineering course follows energy, signals, data, and control from **electrical appliances to integrated circuits**. Students investigate faults across circuits, PCBs, firmware, processors, memory, and chip packages, learning to design more testable and repairable systems.

Instead of memorizing repair recipes, students collaborate with AI to investigate symptoms, develop hypotheses, plan experiments, and evaluate measurements. The goal is evidence-driven engineering: **observe, understand, diagnose, repair, verify, and improve**.

## Six Levels of Repair: The Hardware–Software Stack

| Level | System                                | Examples and diagnostic focus                                                                                 |
| ----- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1     | Electrical systems                    | Wiring, switches, protection, power supplies, motors and relays                                               |
| 2     | Electronic circuits                   | Passives, transistors, amplifiers, regulators and feedback                                                    |
| 3     | Digital and embedded systems          | RTL, clocks, processor and memory subsystems, buses, boot firmware, sensors, drivers and communication        |
| 4     | Printed circuit boards                | Net tracing, schematics, power and signal integrity, solder joints, rework and board-level fault localization |
| 5     | Chip packages and integrated circuits | Package interconnects, functional tests, boundary scan, scan chains and on-chip diagnostics                   |
| 6     | Semiconductor devices                 | Device-level degradation, failure mechanisms, physical inspection and reliability                             |

At chip level, repair may mean replacement, error correction, redundancy, or reconfiguration—not physical restoration of fabricated transistors. Students learn when repair, analysis, or redesign is appropriate.

# Learning Objectives

By the end of the course, students should be able to:

1. Apply safe laboratory practices and select suitable measurement and diagnostic instruments.
2. Reconstruct the functional architecture of an unfamiliar electrical or electronic device.
3. Localize faults using testable hypotheses, signal tracing, systematic measurement, and fault models.
4. Diagnose analog, digital, power, RF and communication subsystems, and trace interactions among CPU, memory, buses, peripherals, device drivers and embedded firmware.
5. Interpret schematics, datasheets, waveforms, protocol traces, and PCB interconnects.
6. Relate IC fabrication, packaging, interconnect failure, testability and physical failure mechanisms to observable architectural behavior, including the limits of die-level repair.
7. Implement and evaluate RTL verification, digital fault injection, design for testability (DFT), fault coverage and hardware–software fault-tolerant recovery on an FPGA or simulator.
8. Collaborate with AI to generate and challenge fault hypotheses, design tests, and independently validate conclusions against physical evidence.
9. Document repairs, verify functionality and identify design changes that improve maintainability, reliability and safety.

## Undergraduate and Graduate Expectations

| ECE 491x — Undergraduate                                                             | ECE 693x — Graduate                                                                                     |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Apply established diagnostic methods; locate and verify faults.                      | Develop and compare diagnostic strategies; quantify uncertainty and fault coverage.                     |
| Complete guided laboratory challenges and a reproducible cross-layer repair project. | Complete extended analytical and experimental assignments, including quantitative tradeoff analysis.    |
| Demonstrate practical competency, sound reasoning, and safe engineering.             | Critically evaluate relevant literature and defend a more rigorous, independent capstone investigation. |

Both sections share instruction and laboratory activities, with separate syllabi and rubrics reflecting their respective academic levels.

# Tentative Logistics

| Item                    | Proposed arrangement                                                                                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Department              | Electrical and Computer Engineering, University of Hawaiʻi at Mānoa                                                                                                         |
| Course level            | ECE 491x: juniors and seniors; ECE 693x: graduate students                                                                                                                  |
| Credits                 | 3 per course (proposed)                                                                                                                                                     |
| Format                  | Shared lectures and supervised labs; separate level-specific assignments and assessment expectations                                                                        |
| Recommended preparation | Circuit analysis, basic electronics, digital design and computer organization (e.g., ECE 260 and ECE 361 or equivalent); programming experience helpful; instructor consent |
| Course number / CRN     | ECE 491x / ECE 693x; matching suffix and separate CRNs TBD                                                                                                                  |
| Semester                | Fall 2027 (proposed)                                                                                                                                                        |
| Schedule and location   | TBD                                                                                                                                                                         |
| Materials               | Instructor-provided notes, component datasheets, device manuals and open technical documentation                                                                            |

# Schedule

Proposed 15-week schedule; calendar and equipment allocation TBD.

## Module I — Electrical and Electromechanical Systems

| Week | Lecture topics                                                        | Laboratory challenge                                                              |
| ---- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1    | Safety, measurement, systems thinking, root-cause analysis            | Characterize a low-voltage device; build a fault tree and test plan               |
| 2    | Wiring, connectors, switches, fuses, grounding and protective devices | Locate intermittent connections in an isolated low-voltage lamp or wiring trainer |
| 3    | Power supplies, transformers, motors, relays and battery management   | Diagnose a faulty low-voltage motor-driven device or regulated supply trainer     |

## Module II — Analog Electronics, Digital Systems and Embedded Computing

| Week | Lecture topics                                                             | Laboratory challenge                                                               |
| ---- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 4    | Passives, diodes, transistors, MOSFETs, amplifiers and interfaces          | Identify a sensor or amplifier fault using a reference circuit                     |
| 5    | Regulators, power management ICs, feedback, sequencing and power integrity | Diagnose a low-voltage, current-limited regulator fault and boot/brownout behavior |
| 6    | Logic, FSMs, clock/reset, processor datapaths, memory and timing faults    | Isolate a digital fault using SystemVerilog tests, assertions and waveforms        |
| 7    | MCUs/SoCs, boot, drivers, MMIO, sensors, actuators, UART/SPI/I2C           | Restore an embedded controller across hardware/firmware and run regression tests   |
| 8    | RF, signal paths, antennas, wireless links and protocols                   | Diagnose a degraded receive link with authorized bench equipment                   |

## Module III — Board, Package and Chip Diagnostics

| Week | Lecture topics                                                                                              | Laboratory challenge                                                                  |
| ---- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 9    | PCBs, schematics, interconnects, signal/power integrity, solder and thermal inspection                      | Trace an undocumented board; locate a fault and perform supervised low-voltage rework |
| 10   | IC architecture, fabrication, QFN/BGA/flip-chip, SoCs, chiplets and packaging                               | Use package specimens and cross-sections to distinguish board/package/die faults      |
| 11   | DFT, scan chains, JTAG, BIST, test patterns and fault coverage                                              | Implement scan/BIST in SystemVerilog; use authorized FPGA or boundary-scan tests      |
| 12   | Stuck-at/open/short/bridging/timing faults, memory errors, ESD, thermal cycling, electromigration and aging | Inject CPU or memory faults; measure accuracy, coverage and error propagation         |
| 13   | IC and package failure analysis; optical, thermal, X-ray and acoustic inspection; exploratory THz sensing   | Compare defect images and non-destructive measurements; plan inspection               |

## Module IV — Intelligent Diagnosis and Repair

| Week | Lecture topics                                                                                                               | Laboratory challenge                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 14   | Human–AI collaborative diagnosis, evidence ranking, error correction, redundancy, firmware recovery and FPGA reconfiguration | Collaboratively diagnose an FPGA fault and verify hardware–software recovery |
| 15   | Design for repairability, cost-risk tradeoffs, reliability and verification                                                  | Final challenge: cross-layer diagnosis, verified repair and redesign         |

## Chip Laboratory: FPGA as an Experimental IC

Use an FPGA or simulator to study digital faults in a small CPU (e.g., RISC-V) or other subsystem without fabricating or invasively modifying chips.

- **Fault models:** stuck-at logic, corrupt register or memory state, faulty arithmetic output, missing control transitions, and simulated timing errors.
- **Observability:** test programs, reference models, assertions, waveform traces, scan-style test logic and on-chip logic analyzers.
- **Recovery:** corrected RTL, error-detecting or correcting memory codes, redundant logic, or FPGA reconfiguration.
- **Evaluation:** fault-detection and localization accuracy, measured coverage over the injected fault set, functional correctness after recovery, and resource/performance tradeoffs.

FPGA fault models approximate digital symptoms, not all physical silicon defects.

# Diagnostic Methodology

Every lab follows a common engineering workflow, with AI collaboration where authorized.

1. **Observe:** Record symptoms, operating conditions, and safety constraints.
2. **Understand:** Identify system boundaries, energy and signal paths, functional blocks and normal behavior.
3. **Diagnose:** Generate competing hypotheses; choose informative measurements and compare observed behavior against the expected response.
4. **Repair:** Select a justified intervention, including repair, replacement, reconfiguration, or a documented non-repair decision.
5. **Verify:** Repeat functional and regression tests; document residual uncertainty.
6. **Improve:** Propose changes to make the system more testable, reliable and repairable.

Foundations include systems thinking, causal reasoning, Bayesian updating, information gain, fault trees, FMEA, and reliability. Graduate work quantifies fault coverage, observability, test efficiency, and performance/power/reliability tradeoffs.

## Human–AI Collaboration

AI is a **collaborative diagnostic partner**. Students share observations, ask AI to challenge hypotheses and suggest discriminating tests, then supply new measurements and refine the diagnosis together. Students decide which interventions are safe and justified; physical evidence—not an AI response—determines the conclusion.

# Laboratory Resources

## Core Repair Bench

- Digital multimeter, current-limited DC supply, oscilloscope, function generator and LCR meter.
- Logic analyzer, FPGA development board, microcontroller/SoC board, on-chip instrumentation, authorized JTAG debug and protocol-debugging tools.
- ESD-protected workspace, soldering and rework stations, stereo microscope and thermal inspection tools.
- Circuit simulation, KiCad or equivalent PCB tools, SystemVerilog/RTL simulation, FPGA synthesis and verification tools, firmware debuggers, version control and reproducible test scripts.

## Broken Device Library

Practice on unfamiliar, screened low-voltage lamps, fans, audio circuits, battery-powered devices, embedded controllers, wireless modules, instruments, and fault-injected PCBs. The instructional team establishes the safe operating envelope, reference functionality, and known fault or hypothesis.

## Advanced IC Inspection

Use optical and thermal inspection where available; X-ray, acoustic microscopy, and specialized methods require supervised demonstrations, approved facilities, or curated data. Equipment access is not assumed. Optional research explores AI, RF and THz sensing for non-contact package diagnostics, evaluating physical limits rather than claiming arbitrary silicon imaging or device-security bypass.

# Assessment

The following breakdown is illustrative for both sections and subject to approval. ECE 693x uses graduate-level assignments, practical examination criteria, and capstone requirements.

| Component                                       |   Weight |
| ----------------------------------------------- | -------: |
| Weekly repair laboratories                      |      30% |
| Individual diagnostic and repair portfolio      |      20% |
| Mystery-system individual practical examination |      20% |
| Final team repair project                       |      25% |
| Safety and professional practice                |       5% |
| **Total**                                       | **100%** |

The individual practical assesses diagnosis, measurements, root-cause reasoning, safe intervention, and verification on an unfamiliar screened device. Restoration alone is insufficient.

# Capstone — The Repair Challenge

Teams repair a screened faulty system or approved FPGA fault-injection project spanning at least two stack layers, preferably including computing or control. Undergraduate projects demonstrate a justified repair and reproducible verification. Graduate projects additionally compare alternative methods, review relevant literature, and quantify uncertainty, reliability, coverage or performance.

Deliverables include:

- A system block diagram and reconstructed schematic or relevant RTL.
- A diagnostic log with hypotheses, measurements and fault localization.
- A documented intervention, or a justified decision not to repair.
- A before-and-after test report, including unresolved limitations.
- A repairability, testability or reliability redesign proposal.
- A reproducible repair guide and a live demonstration.

Possible projects include a low-voltage appliance controller with a firmware or sensor interface fault, a noisy audio amplifier with a digital control path, a wireless sensor node, a faulty FPGA processor or memory subsystem, or package-defect classification using approved imaging data.

# Safety and Responsible Engineering

Student laboratories use screened, de-energized or isolated current-limited low-voltage equipment under appropriate supervision. Mains-powered equipment, high-voltage supplies, hazardous batteries, radiation-based inspection and destructive semiconductor processes are excluded from independent student work. Specialized demonstrations require qualified personnel, appropriate facilities, and institutional approval. Students must document safety checks and follow the laboratory's approved procedures before testing or re-energizing a device.

AI collaboration is permitted where explicitly authorized. Disclose its contributions and independently verify conclusions. Students retain responsibility for safety, tests, and decisions. Work only on authorized equipment and firmware.

# Relationship to the ECE Curriculum

The course builds on ECE 260, ECE 361, embedded systems, processor architecture, hardware–software co-design, circuits, electronics, VLSI and RF. It reverses conventional design: students start with incomplete information and unexpected behavior.

The course bridges electrical engineering practice, chip-level testing and physical AI through a common question: **How can we infer a hidden fault from observable evidence, restore a system safely, and make its next generation easier to maintain?**
