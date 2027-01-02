---
title: "ECE361: Digital Systems and Computer Design"
subtitle: "Fall 2028 — Planning draft"
summary: "Computer organization, instruction sets, processor datapath and control, pipelining, memory, I/O, and SystemVerilog verification, coordinated with ECE 361L."
date: 2026-12-30T00:00:00-10:00
featured: false
draft: true
authors:
  - Yao Zheng
tags:
  - computer architecture
  - processor design
  - systemverilog
  - fpga
categories: []
projects: []
links:
  - name: Lecture plan
    url: "#lecture"
  - name: Laboratory plan
    url: "#laboratory"
---

**Planning draft.** The semester dates below follow the published Fall 2028 calendar. Course meeting times, rooms, CRNs, staffing, assessment details, and revised handouts remain to be confirmed. The schedules assume MWF lectures and Tuesday laboratories for planning purposes.

# Executive Summary

ECE 361 develops computer organization through the design and evaluation of processors and their supporting systems. Students connect programs and instruction sets to datapaths, control, pipelining, memory, and I/O, then verify those designs with SystemVerilog. ECE 361L provides the corresponding implementation, measurement, technical writing, and design-defense experience.

The course builds on ECE 205 and ECE 260. A short diagnostic and targeted review replace a full repeat of introductory digital logic and FPGA setup. The emphasis advances from recognizing components to designing a processor, diagnosing pipeline hazards, measuring performance, and explaining verified behavior.

This draft reorganizes the [Fall 2026 offering](../course_ece361_2026_fall/) using Galen Sasaki's Fall 2022 lecture and laboratory materials. Like [ECE 260](../course_ece260_2027_spring/), it has separate lecture and laboratory plans with explicit weekly connections.

**Course materials:** [Lecture plan and source map](../../docs/lectures/course_ece361_2028_fall/) · [Laboratory briefs and milestones](../../docs/labs/ece361-fall2028/)

## Architecture and implementation scope

The available worked examples use **MIPS**, while the processor assignment uses **SingleLite/PipeLite**, a deliberately small teaching ISA. Each exercise will identify its ISA, register conventions, instruction encoding, and PC behavior. These materials are not an existing RISC-V implementation.

Galen recommends moving to RISC-V. The draft includes a MIPS-to-RISC-V comparison and a proposed RV32I migration path. A wholesale switch requires converted lecture examples, assembler exercises, processor starter files, and reference tests before release. Until that work is complete, the archival MIPS and named teaching-ISA materials remain the concrete baseline.

## Learning objectives

By the end of ECE 361, students should be able to:

1. Trace machine instructions, procedure calls, and data representations between software and hardware.
2. Design and explain single-cycle datapath and control, then analyze a pipelined implementation.
3. Identify data and control hazards and justify forwarding, interlock, and branch-handling choices.
4. Evaluate CPU time, CPI, cache behavior, and memory-system trade-offs using explicit assumptions.
5. Model sequential systems, interfaces, and clock-domain interactions with SystemVerilog.
6. Develop independent tests and assertions, interpret failures, and distinguish simulation evidence from implementation evidence.
7. Explain memory-mapped I/O, polling, interrupts, DMA, and representative serial interfaces.

ECE 361L adds reproducible implementation, FPGA measurement, processor research, technical reports with revision, oral explanation, and individual accountability in team work.

# Logistics {#logistics}

| Item | ECE 361 | ECE 361L |
| --- | --- | --- |
| Credits | 3 | 1 |
| Prerequisite / corequisite | ECE 205 and ECE 260, or consent | ECE 361 corequisite |
| Meeting pattern used for this draft | MWF, 50-minute lectures | One Tuesday laboratory each week, approximately 3 hours |
| Official times and rooms | TBD | TBD |
| CRNs and sections | TBD | TBD |
| Instructor | Yao Zheng | Yao Zheng; TA assignments TBD |
| Office hours | [Schedule office hours](https://calendly.com/yaozheng-hawaii/30min) | TA hours TBD |

The credit and prerequisite information follows the [department course descriptions](https://ece.hawaii.edu/student/undergrad/course-descriptions). The assumed meeting pattern is not a Fall 2028 registration timetable. All dates and times use Hawaiʻi Standard Time.

## Materials and tools

Donald Thomas, *Logic Design and Verification Using SystemVerilog (Revised)*, and Patterson and Hennessy, *Computer Organization and Design*, support the inherited material. Required editions and any RISC-V edition change are TBD. Students should not purchase a textbook or board on the basis of this draft.

The lab baseline is a C environment, an ISA simulator, SystemVerilog simulation, and an FPGA flow. The archive uses QtSPIM for MIPS, EDA Playground for SystemVerilog, and Basys 3/Vivado for the FPGA ALU activity. These historical tools and links require validation before the 2028 release. An equivalent supported setup should be available across student operating systems.

CampusTutor assignments and submission links are **coming soon**. Revised student handouts and starter packages are in preparation; the linked plans describe their intended scope and source material.

# Grading

ECE 361 and ECE 361L receive separate grades. The following ECE 361 weights carry forward the Fall 2026 structure as a proposal:

| Midterm I | Midterm II | Final examination | Homework and quizzes |
| --- | --- | --- | --- |
| 25% | 25% | 25% | 25% |

Midterm dates are tentative; format and permitted resources are TBD. The final will occur within the university examination period, with the assigned date and time announced after the official section timetable is available.

ECE 361L assessment will cover working designs, tests and reproducibility, reports and revisions, processor research/presentation, and individual demonstrations. **Weights and letter-grade cutoffs remain TBD.** The Fall 2022 materials emphasize writing and revision; the 2028 rubric will make those criteria explicit. Any Writing Intensive designation must be confirmed for the offered section.

AI-assisted work must be attributable and independently checked. Students remain responsible for explaining their code, results, sources, and design decisions. Assignment-specific collaboration and AI-use rules will be stated with each released assessment.

# Schedule

Instruction runs **August 21–December 7, 2028**; study days are **December 8–9** and final examinations are **December 11–15**, according to the [UH Mānoa future academic calendar](https://manoa.hawaii.edu/ovpae/academic-calendar/). The assumed pattern provides **44 lecture meetings and 15 Tuesday laboratory meetings**.

No instruction is scheduled for September 4, November 7, November 10, or November 23–24. November 10 is a **Friday**, as confirmed by the [State of Hawaiʻi holiday calendar](https://dhrd.hawaii.gov/wp-content/uploads/2026/01/State-Holidays-2027-2028-1.pdf); the future university calendar's weekday label is inconsistent. Dates will be checked against the Registrar's semester calendar before release.

## Lecture {#lecture}

Each week's [lecture plan](../../docs/lectures/course_ece361_2028_fall/) identifies its source decks, learning goals, practice, and lab connection. Basic verification begins with the first HDL work; advanced verification returns after students have a processor to test. The topic order within a week will put required concepts before the Tuesday lab, using the prior week's material where necessary. In particular, November 13 introduces the interface contract for L8, and November 20 introduces the bounded regression plan for L9; later-week advanced topics are enrichment for those sessions.

| Week / lecture dates | Topic and notes | Laboratory connection |
| --- | --- | --- |
| 1: Aug 21, 23, 25 | Diagnostic review; data and state; architecture, performance, and reproducible tools | L1: Unix/Linux and C setup |
| 2: Aug 28, 30, Sep 1 | Barely C; SystemVerilog combinational modeling, simulation, and independent checks | L2: C programs and tests |
| 3: Sep 6, 8 | Sequential logic, FSMs, clock/reset behavior, and testbenches. **Sep 4: Labor Day** | L3A: combinational simulation, using Week 2 preparation |
| 4: Sep 11, 13, 15 | ISA execution, data operations, instruction formats, and branches | L3B: sequential design and PunyC, using Week 3 preparation |
| 5: Sep 18, 20, 22 | Stack and procedure calls; program performance; introduction to single-cycle execution | L4A: assembler, simulation, and traces |
| 6: Sep 25, 27, 29 | Integer ALU, multiplication, floating-point representation; datapath design | L4B: calls and stack; CPU research topic |
| 7: Oct 2, 4, 6 | Single-cycle control, resource sharing, and review; **Midterm I: Oct 6, tentative** | L5: FPGA ALU and measurement |
| 8: Oct 9, 11, 13 | Pipeline registers, latency/throughput, forwarding, and stalls | L7 milestone 1: single-cycle reference |
| 9: Oct 16, 18, 20 | Control hazards, prediction, CPI, and processor assertions | L7 milestone 2: pipeline stages |
| 10: Oct 23, 25, 27 | Memory hierarchy, cache organization, locality, and AMAT | L7 milestone 3: hazard tests |
| 11: Oct 30, Nov 1, 3 | SRAM/DRAM, virtual memory, and introduction to system I/O | L6: CPU research presentations |
| 12: Nov 6, 8 | SystemVerilog hardware threads and clock-domain crossing. **Nov 10: Veterans Day observed** | **Nov 7: Election Day, no lab** |
| 13: Nov 13, 15, 17 | Handshakes, interfaces, APB, and review; **Midterm II: Nov 17, tentative** | L8: interface interaction and valid-data behavior |
| 14: Nov 20, 22 | Verification plans, assertions, constrained tests, and coverage. **Nov 23–24: Thanksgiving break** | L9 / L7 milestone 4: verification campaign |
| 15: Nov 27, 29, Dec 1 | I/O integration, SPI/I²C, polling, interrupts, and DMA | L7 milestone 5: capstone integration; optional FPGA extension |
| 16: Dec 4, 6 | Design trade-offs, MIPS/RISC-V comparison, cumulative synthesis, and final review | L7 milestone 6: demonstration and defense |
| Dec 8–9 | Study period | No new lab |
| Dec 11–15 | Final examination period; exact appointment TBD | No new lab |

Advanced dynamic scheduling, a full divider, deeper floating-point hardware, and extensive coverage machinery remain optional enrichment. The semester prioritizes a well-tested processor and system understanding.

## Laboratory {#laboratory}

The [laboratory plan](../../docs/labs/ece361-fall2028/) keeps Galen's Lab 1–9 identifiers so the source materials remain traceable. Labs 1 and 2 are shortened prerequisite refreshers; Lab 3 and Lab 4 retain two meetings each. Lab 7 becomes a staged semester project rather than a new large assignment introduced near the end. Lab 9 verification contributes directly to that project.

| Week / Tuesday | Lab and intended checkpoint | Preparation / draft deliverable | CampusTutor |
| --- | --- | --- | --- |
| 1: Aug 22 | L1: Unix/Linux and reproducible setup | Run a provided C example; record commands and environment; diagnostic | Coming soon |
| 2: Aug 29 | L2: C and data representation | Small program, boundary tests, and concise technical explanation | Coming soon |
| 3: Sep 5 | L3A: SystemVerilog combinational simulation | Compile, simulate, inspect waveforms, and check an adder independently | Coming soon |
| 4: Sep 12 | L3B: sequential design and PunyC | State/clock trace, testbench, and report draft; revision after feedback | Coming soon |
| 5: Sep 19 | L4A: ISA simulation | Instruction encodings and execution traces | Coming soon |
| 6: Sep 26 | L4B: procedure calls and stack | Explain register/stack behavior; select CPU research topic | Coming soon |
| 7: Oct 3 | L5: FPGA ALU | Simulation before board test; timing/resource evidence | Coming soon |
| 8: Oct 10 | L7-1: single-cycle baseline | Datapath/control review and reference execution tests | Coming soon |
| 9: Oct 17 | L7-2: pipelined execution | Stage registers and cycle trace; CPU research draft on ISA/pipeline by Oct 20; memory analysis added after Week 10 | Coming soon |
| 10: Oct 24 | L7-3: hazards | Stall and branch-handling behavior with directed dependency tests; forwarding is an optional alternative | Coming soon |
| 11: Oct 31 | L6: CPU research and presentation | Revised comparison, citations, and oral explanation | Coming soon |
| 12: Nov 7 | **Election Day — no laboratory** | No new mandatory submission or demonstration | — |
| 13: Nov 14 | L8: hardware threads and handshakes | Single-clock interface/handshake simulation and explanation of assumptions; CDC remains lecture analysis | Coming soon |
| 14: Nov 21 | L9 / L7-4: processor verification | Assertions, regression evidence, failure diagnosis, coverage summary | Coming soon |
| 15: Nov 28 | L7-5: capstone integration; optional FPGA extension | Complete archival processor tasks and regression; report draft | Coming soon |
| 16: Dec 5 | L7-6: final demonstration and defense | Reproducible project, revised report, and individual explanation | Coming soon |

These are proposed checkpoint dates, not released submission deadlines. Exact hand-in times and accommodations for different lab sections will accompany the final timetable. The CPU research assignment is developed between Weeks 6 and 11; it is not an additional two-week hardware build. The original SingleLite homework stages are incorporated into Lab 7 instead of being assigned again as a separate large project.

The core capstone concludes with integration and simulation of the documented SingleLite/PipeLite tasks. FPGA deployment is an optional extension pending validation and board access. The existing QtSPIM memory-mapped I/O exercise and I/O lectures provide peripheral context. Historical PIC experiments remain optional background. A new peripheral/interrupt harness is a possible later alignment activity, not a required task or an existing capability of the teaching CPU.

## Technical writing and course continuity

Reports should state the design contract, methods, evidence, limitations, and sources. Each student will receive writing feedback and revise selected work. CPU research and the final processor report provide written and oral communication evidence; individual demonstrations establish each student's contribution.

The [Pico W laboratory sequence](../../projects/x96_intro_ceng_pico/) supplies useful embedded-system context, and ECE 260 supplies RTL, FSM, timing, and FPGA foundations. Prior Pico W participation is not an added prerequisite. ECE 361L deepens processor design, verification, system interfaces, and engineering explanation. A synthesis/timing/resource discussion can introduce the connection to ASIC design; chip fabrication is an optional future extension, not a promised course deliverable.

# Material preparation status

The lecture and laboratory indexes record the inherited materials and their proposed use. The verification lab listed in the 2022 syllabus has no separate handout in the supplied archive and must be authored. RISC-V conversion, refreshed tool instructions, processor starter/test packages, and current grading rubrics remain development tasks. Historical exams, answer keys, and completed reference implementations belong in instructor storage rather than the public course materials.
