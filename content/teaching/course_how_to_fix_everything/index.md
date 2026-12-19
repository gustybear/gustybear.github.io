---
title: "How to Fix Everything: From Electrical Appliances to Integrated Circuits"
subtitle: "Proposed undergraduate ECE course"
summary: "A hands-on course in electrical and electronic troubleshooting, from everyday appliances and circuit boards to embedded systems, chip testing, semiconductor failure analysis, and intelligent diagnostics."
date: 2026-12-18T00:00:00-10:00
lastmod: 2026-12-18T00:00:00-10:00
featured: false
draft: true
authors:
- Yao Zheng
tags:
- electrical engineering
- electronics
- circuit troubleshooting
- PCB repair
- embedded systems
- integrated circuits
- semiconductor failure analysis
- design for testability
- AI-assisted diagnostics
categories: []
projects: []
---

> **Course proposal — not yet offered.** Course number, prerequisites, credits, personnel, meeting times, and university approval are provisional.

# Executive Summary

What happens when an engineered system stops working? How do we diagnose an unfamiliar device without a schematic, locate a fault across multiple layers of abstraction, restore its functionality, and verify that the problem is truly resolved?

This course introduces the science and engineering of troubleshooting, repair, and reliability. Students progress from electrical appliances and electromechanical systems to analog and digital circuits, printed circuit boards (PCBs), embedded systems, and integrated circuits (ICs). The course emphasizes understanding how things fail as a pathway to understanding how they work and designing them better.

Rather than memorizing repair recipes, students learn a transferable, evidence-driven methodology: **observe, understand, diagnose, repair, verify, and improve.** Each laboratory starts with a real or deliberately fault-injected system; the objective is to justify a diagnosis, not simply to make a device work again.

## Six Levels of Repair

| Level | System | Examples and diagnostic focus |
| --- | --- | --- |
| 1 | Electrical systems | Wiring, switches, protection, power supplies, motors and relays |
| 2 | Electronic circuits | Passives, transistors, amplifiers, regulators and feedback |
| 3 | Digital and embedded systems | Logic, timing, buses, sensors, firmware and communication |
| 4 | Printed circuit boards | Net tracing, power integrity, solder joints, rework and board-level fault localization |
| 5 | Chip packages and integrated circuits | Package interconnects, functional tests, boundary scan, scan chains and on-chip diagnostics |
| 6 | Semiconductor devices | Device-level degradation, failure mechanisms, physical inspection and reliability |

At the last two levels, **repair** may mean board or package replacement, error correction, redundancy or reconfiguration rather than physical restoration of transistors in a fabricated die. Students learn when repair is possible, when analysis is the appropriate outcome, and when replacement or redesign is justified.

# Learning Objectives

By the end of the course, students should be able to:

1. Apply safe laboratory practices and select suitable measurement and diagnostic instruments.
2. Reconstruct the functional architecture of an unfamiliar electrical or electronic device.
3. Localize faults using testable hypotheses, signal tracing, systematic measurement, and fault models.
4. Diagnose analog, digital, embedded, power, and communication subsystems.
5. Interpret schematics, datasheets, waveforms, protocol traces, and PCB interconnects.
6. Explain IC fabrication, packaging, testing and reliability at an introductory engineering level, including the limits of physical repair.
7. Implement and evaluate digital fault injection, test coverage, design for testability (DFT), and fault-tolerant recovery on an FPGA or simulator.
8. Use AI as a diagnostic assistant while independently validating its claims against physical evidence.
9. Document repairs, verify functionality and identify design changes that improve maintainability, reliability and safety.

# Tentative Logistics

| Item | Proposed arrangement |
| --- | --- |
| Department | Electrical and Computer Engineering, University of Hawaiʻi at Mānoa |
| Course level | Sophomore/junior undergraduate; advanced work may be offered to senior students |
| Credits | 3–4, subject to approval and contact-hour planning |
| Format | Two lecture/discussion sessions and one supervised laboratory per week |
| Recommended preparation | Introductory circuits and digital design (e.g., ECE 260 or equivalent); programming experience helpful |
| Course number / CRN | TBD |
| Semester, schedule and location | TBD |
| Materials | Instructor-provided notes, component datasheets, device manuals and open technical documentation |

# Schedule

The proposed 15 instructional weeks are grouped into four successive modules. The exact calendar and equipment allocation will be determined before the course is offered.

## Module I — Electrical and Electromechanical Systems

| Week | Lecture topics | Laboratory challenge |
| --- | --- | --- |
| 1 | Laboratory safety, measurement, systems thinking, root-cause analysis and diagnostic evidence | Characterize an unknown low-voltage device; produce a fault-tree and measurement plan |
| 2 | Wiring, connectors, switches, fuses, grounding and protective devices | Locate intermittent connections in an isolated low-voltage lamp or wiring trainer |
| 3 | Power supplies, transformers, motors, relays and battery management | Diagnose a faulty low-voltage motor-driven device or regulated supply trainer |

## Module II — Analog, Digital and Embedded Electronics

| Week | Lecture topics | Laboratory challenge |
| --- | --- | --- |
| 4 | Passive components, diodes, transistors, MOSFETs and analog amplifiers | Identify a defective component using measurements and a reference circuit |
| 5 | Linear and switching regulators, power management ICs and feedback | Find an incorrect rail or feedback fault in a current-limited low-voltage regulator |
| 6 | Combinational logic, finite-state machines, clocking and timing failures | Use test vectors, a logic analyzer and waveforms to isolate a digital fault |
| 7 | Microcontrollers, firmware, sensors, actuators, UART, SPI and I2C | Restore an embedded controller with a fault spanning hardware and firmware |
| 8 | RF fundamentals, signal paths, antennas and wireless connectivity | Diagnose a deliberately degraded receive link using authorized bench test equipment |

## Module III — Board, Package and Chip Diagnostics

| Week | Lecture topics | Laboratory challenge |
| --- | --- | --- |
| 9 | PCB structure, schematics, interconnects, solder defects, thermal inspection and component rework | Trace an undocumented training board, locate a defect and perform supervised low-voltage rework |
| 10 | IC architecture, introductory semiconductor fabrication, package types (QFN, BGA, flip-chip), chiplets and advanced packaging | Analyze package specimens and reference cross-sections; distinguish board, package and die-level fault hypotheses |
| 11 | DFT, scan chains, JTAG boundary scan, built-in self-test (BIST), test patterns and fault coverage | Implement a small scan/BIST circuit in SystemVerilog; use an authorized FPGA or board boundary-scan exercise |
| 12 | Stuck-at, open, short, bridging and timing faults; ESD, thermal cycling, electromigration and aging | Inject model faults into a reference digital design; measure diagnostic accuracy and coverage |
| 13 | IC and package failure analysis; optical, thermal, X-ray and acoustic inspection; exploratory THz sensing | Compare reference defect images and non-destructive measurements; propose an inspection plan and explain limitations |

## Module IV — Intelligent Diagnosis and Repair

| Week | Lecture topics | Laboratory challenge |
| --- | --- | --- |
| 14 | AI-assisted troubleshooting, evidence ranking, error correction, redundancy and FPGA reconfiguration | Diagnose a fault-injected FPGA system and demonstrate a verified recovery mechanism |
| 15 | Design for repairability, cost-risk tradeoffs, reliability and verification | Final repair challenge: demonstrate a cross-layer diagnosis, verified intervention and redesign recommendation |

## Chip Laboratory: FPGA as an Experimental IC

An FPGA provides a controllable environment for studying digital fault models without requiring a fabrication run or invasive work on commercial chips. Students may work with a small CPU datapath, such as an educational RISC-V core, or a simpler digital subsystem.

- **Fault models:** stuck-at logic, corrupt register or memory state, faulty arithmetic output, missing control transitions, and simulated timing errors.
- **Observability:** test programs, reference models, assertions, waveform traces, scan-style test logic and on-chip logic analyzers.
- **Recovery:** corrected RTL, error-detecting or correcting memory codes, redundant logic, or FPGA reconfiguration.
- **Evaluation:** fault-detection and localization accuracy, measured coverage over the injected fault set, functional correctness after recovery, and resource/performance tradeoffs.

Synthetic FPGA faults approximate selected digital failure modes. They do not reproduce the underlying physics of all defects in fabricated silicon.

# Diagnostic Methodology

Every lab uses a common engineering workflow.

1. **Observe:** Record symptoms, operating conditions, and safety constraints.
2. **Understand:** Identify system boundaries, energy and signal paths, functional blocks and normal behavior.
3. **Diagnose:** Generate competing hypotheses; choose informative measurements and compare observed behavior against the expected response.
4. **Repair:** Select a justified intervention, including repair, replacement, reconfiguration, or a documented non-repair decision.
5. **Verify:** Repeat functional and regression tests; document residual uncertainty.
6. **Improve:** Propose changes to make the system more testable, reliable and repairable.

The intellectual foundation includes systems thinking, causal reasoning, Bayesian belief updating, information gain, fault-tree analysis, failure mode and effects analysis (FMEA), and reliability engineering. The mathematical depth can be adjusted to the eventual course level.

# Laboratory Resources

## Core Repair Bench

- Digital multimeter, current-limited DC supply, oscilloscope, function generator and LCR meter.
- Logic analyzer, FPGA development board, microcontroller board and protocol-debugging tools.
- ESD-protected workspace, soldering and rework stations, stereo microscope and thermal inspection tools.
- Circuit simulation, KiCad or equivalent PCB tools, HDL simulation and FPGA synthesis/verification tools.

## Broken Device Library

A curated collection of donated, decommissioned or purpose-built faulty equipment will allow students to practice on unfamiliar systems rather than relying exclusively on scripted experiments. Proposed items include low-voltage lamps, fans, audio circuits, battery-powered devices, embedded controllers, wireless modules, obsolete laboratory instruments and fault-injected PCBs.

Each device should be screened by the instructional team, with a known safe operating envelope, a reference functionality check and a documented fault or fault hypothesis for assessment.

## Advanced IC Inspection

Optical inspection and non-destructive thermal measurements may be incorporated where equipment is available. X-ray imaging, scanning acoustic microscopy and other specialized failure-analysis techniques would use supervised demonstrations, facility-approved workflows or curated datasets as appropriate. Access to advanced equipment is not assumed.

A research extension could investigate multimodal, non-contact IC or package diagnostics using AI, RF and terahertz sensing. The objective is to evaluate observability and physical limitations, not to claim that such techniques can image arbitrary internal silicon structures or bypass device security.

# Assessment

The following breakdown is illustrative and subject to approval.

| Component | Weight |
| --- | ---: |
| Weekly repair laboratories | 30% |
| Individual diagnostic and repair portfolio | 20% |
| Mystery-system individual practical examination | 20% |
| Final team repair project | 25% |
| Safety and professional practice | 5% |
| **Total** | **100%** |

During the practical examination, each student receives an unfamiliar, screened malfunctioning device or trainer and is evaluated on the quality of their diagnostic plan, measurement evidence, root-cause reasoning, safe intervention and verification. Successful restoration without a defensible explanation does not earn full credit.

# Capstone — The Repair Challenge

Teams select a screened, faulty electrical or electronic system or an approved FPGA fault-injection project. The project should require reasoning across at least two layers of the electrical-to-chip stack.

Deliverables include:

- A system block diagram and reconstructed schematic or relevant RTL.
- A diagnostic log with hypotheses, measurements and fault localization.
- A documented intervention, or a justified decision not to repair.
- A before-and-after test report, including unresolved limitations.
- A repairability, testability or reliability redesign proposal.
- A reproducible repair guide and a live demonstration.

Possible projects include a low-voltage appliance controller, a noisy audio amplifier, a wireless sensor node, a faulty FPGA processor subsystem, or package-defect classification using approved imaging data.

# Safety and Responsible Engineering

Student laboratories use screened, de-energized or isolated current-limited low-voltage equipment under appropriate supervision. Mains-powered equipment, high-voltage supplies, hazardous batteries, radiation-based inspection and destructive semiconductor processes are excluded from independent student work. Specialized demonstrations require qualified personnel, appropriate facilities, and institutional approval. Students must document safety checks and follow the laboratory's approved procedures before testing or re-energizing a device.

AI tools are permitted where explicitly authorized. Students must disclose their use and independently substantiate diagnostic conclusions; responsibility for safety, test design and engineering decisions remains with the student. Work is limited to equipment and firmware for which the instructional team has authorization.

# Relationship to the ECE Curriculum

The course complements introductory circuit theory, analog electronics, ECE 260 (digital design), ECE 361 (computer organization), and subsequent VLSI, communications and embedded systems courses. It reverses the conventional design exercise: instead of starting with a fully specified system, students begin with incomplete information and unexpected behavior.

The course bridges electrical engineering practice, chip-level testing and physical AI through a common question: **How can we infer a hidden fault from observable evidence, restore a system safely, and make its next generation easier to maintain?**
