---
title: "ECE 361L Laboratory — Fall 2028"
summary: "Draft laboratory sequence connecting C, SystemVerilog, assembly, FPGA design, processor implementation, verification, and technical communication."
date: 2026-12-30
draft: true
type: book
commentable: false
toc: true
weight: 20
---

[Course page](../../../teaching/course_ece361_2028_fall/) · [Lecture plan](../../lectures/course_ece361_2028_fall/)


# Laboratory

**Planning draft.** This page organizes Galen Sasaki’s Fall 2022 materials for Fall 2028. The entries below are draft lab briefs, not completed or tested workbooks. Section times, rooms, personnel, equipment access, submission links, grading weights, and current writing-intensive approval remain to be confirmed.

The sequence carries programming and embedded-system experience from ECE 160/161 into the RTL and FPGA skills developed in ECE 260L, then builds a processor and tests its behavior in ECE 361L. Students work in pairs on implementation, rotate responsibilities, and submit individual explanations and reports unless a brief identifies a group deliverable. Each student must be able to explain and demonstrate the submitted work.

## Design approach and tools

The draft retains Galen’s **PunyComputer**, **SingleLite**, and **PipeLite** as explicitly named teaching architectures. PunyComputer uses a different instruction set from SingleLite/PipeLite; SingleLite and PipeLite share their documented teaching ISA. None is a standard RV32I implementation. The supplied assembly lab uses **MIPS and QtSPIM**. A coordinated RISC-V migration is recommended, but it requires revised instructions, ABI examples, simulator behavior, RTL, test programs, and reference results before release. Until those items are validated together, students must follow the architecture named in each lab.

SystemVerilog simulation is required throughout the sequence. The 2022 materials use EDA Playground. The final simulator and version will be tested against all required language features before the semester. The FPGA source material targets Basys 3 and Vivado; current installation instructions, constraints, and a tested access path must replace the old tool screenshots. A working FPGA board and programmed bitstream are required for the FPGA ALU lab once equipment access is confirmed. The capstone’s required acceptance is simulation; FPGA deployment is an extension pending validation.

## Semester laboratory schedule

Dates are the Tuesday anchors used for planning. Work and demonstrations will be aligned with each registered lab section. Deadlines and holiday arrangements will be checked against the final university calendar and section schedule before publication. There are 15 planned lab meetings; November 7 has no lab.

| Week | Tuesday | Laboratory work | Lecture connection and evidence |
|---|---|---|---|
| 1 | Aug 22 | **L1 — UNIX/C setup and diagnostic** | Files, compilation, execution, and reproducible results; demonstrate a clean build and explain a short trace. |
| 2 | Aug 29 | **L2 — C model of a tiny computer** | Bit operations, instruction execution, and state; repair and test the Puny model; submit report draft. |
| 3 | Sep 5 | **L3A — SystemVerilog components and simulation** | Combinational logic, hierarchy, and testbenches; demonstrate mux/adder behavior and edge cases. |
| 4 | Sep 12 | **L3B — Sequential design and PunyComputer v2** | Apply the preceding Friday’s sequential-design material; trace state, modify the small CPU, and prepare the combined L3 report draft; revise after feedback. |
| 5 | Sep 19 | **L4A — ISA and assembly simulation** | MIPS/QtSPIM source exercises: machine versus pseudo-instructions, register/memory tracing, branches and strings. |
| 6 | Sep 26 | **L4B — Calls, stack, and assembly debugging**; launch **L6 CPU research** | Trace nested/recursive calls; demonstrate stack balance and parameter/return conventions. Submit research topic and sources. |
| 7 | Oct 3 | **L5 — FPGA ALU and register system** | Map RTL to Basys 3 hardware; show simulation, implementation reports, pin mapping, and hardware behavior. |
| 8 | Oct 10 | **L7.1 — Single-cycle reference and capstone plan** | Establish the SingleLite baseline and instruction contract; test plan and task schedule due. |
| 9 | Oct 17 | **L7.2 — Pipeline registers and staged execution** | Compare SingleLite/PipeLite architectural state; show reset and instruction-flow traces. L6 research draft due Oct 20. |
| 10 | Oct 24 | **L7.3 — Data and control hazards** | Use the supplied staged tests and additional cases; explain stalls and correct results. Receive L6 draft feedback. |
| 11 | Oct 31 | **L6 — CPU research presentations** | Compare implementation, pipeline, and memory choices; each student presents and answers questions; revise report after feedback. |
| 12 | Nov 7 | **No lab — Election Day** | No new required lab task is scheduled. |
| 13 | Nov 14 | **L8 — Interfaces and hardware threads** | Talker/listener interfaces, addressing, and valid-data behavior; use these ideas to organize capstone test interfaces. |
| 14 | Nov 21 | **L9 / L7.4 — Verification and capstone regression** | **New brief required:** the archive lists L9 but supplies no handout. Check reset, hazards, branches, and interface behavior with self-checking tests. |
| 15 | Nov 28 | **L7.5 — Capstone integration; optional FPGA extension** | Complete the documented archival processor tasks and regression; prepare the report draft. FPGA deployment remains optional. |
| 16 | Dec 5 | **L7.6 — Final demonstration and individual defense** | Run the regression, explain an unfamiliar trace, present limitations, and submit final report and reproducible project. |

The processor project spans six scheduled sessions when the integrated L9 verification session is included. L6 research runs alongside implementation work rather than occupying four additional laboratory meetings. The instructor will size the presentation session to the actual enrollment; an additional presentation slot may be needed.

## Laboratory briefs

### L1 — UNIX, C, and simulation setup

**Source:** Galen’s 2022 Linux lab, UNIX introduction, and the two practice archives.

Before lab, review navigation, editing, compilation, and basic shell use. During lab, create a course workspace, build a small C program, use a makefile, run a simulation, and preserve the commands and output needed to reproduce the result. Use the exercise as a diagnostic: experienced students proceed to the extension while students who need review receive guided practice.

**Evidence:** a clean build/run demonstration, a short diagnostic explanation, and a working project folder. Refresh departmental accounts, safety instructions, support channels, and submission instructions for 2028. The historical Discord and server instructions are references until confirmed.

### L2 — C models, bit operations, and instruction execution

**Source:** Lab 2 C Programming, Puny Computer simulator, C support code, EDA Playground tutorial, and reporting examples.

Trace the tiny machine’s instruction cycle, repair the assigned call/return behavior, explain the limit of a single return-address register, and test bit-manipulation functions. Connect the software state variables to hardware registers and control. Complete the simulation tutorial and distinguish the design under test from its testbench.

This draft compresses the original two-week lab into one meeting because C and basic bit operations are prerequisites. Supply a preparatory exercise and a short readiness check; retain the original arithmetic examples as optional practice. Move prerequisite remediation to supported preparation rather than adding unplanned work to the processor project.

**Evidence:** trace before/after the repair, a table of normal and boundary test cases, source code, and an individual report draft followed by revision. Do not grade a successful run alone as evidence of understanding.

### L3 — SystemVerilog components and a small CPU

**Source:** Lab 3A probing, multiplexers, ripple adders, sequential XOR/controller; Lab 3B PunyComputer v2, diagrams and SystemVerilog starter files.

In L3A, compare behavioral and structural descriptions and test the resulting behavior. Use hierarchical signal observation where helpful, then make the tests check their own expected results. In L3B, trace a sequential controller and the supplied PunyComputer v2, modify the assigned function, and test reset, state updates, and representative programs.

**Evidence:** component checks, clock-by-clock state trace, CPU program results, and one individual report covering both parts. Explain the difference between PunyComputer v2’s teaching instruction format and the ISA used in the assembly lab. Review old diagrams and field labels against the actual starter before issuing the workbook.

### L4 — Assembly, procedure calls, and memory-mapped I/O

**Source:** Galen’s QtSPIM/MIPS lab, tutorial, example assembly programs, and C reference programs.

L4A covers registers, loads/stores, branches, pseudo-instructions, data layout, and string operations. L4B covers parameters, return values, nested calls, recursion, and stack discipline. Preserve the original memory-mapped console exercise as the preparation for the later peripheral module.

**Evidence:** annotated register/memory traces, a tested string routine, a stack diagram for a nested call, and a two-part individual report. The corrected 2028 brief must fix the historical load/store description and polling pseudocode before use. If the lab migrates to RISC-V, replace and test the simulator-specific environment calls and I/O addresses; changing instruction names alone is insufficient.

### L5 — FPGA ALU, registers, and input handling

**Source:** Galen’s 2022 Basys 3 ALU/register lab and board tutorial.

Reuse the ALU/register system as the required hardware task. Students who completed ECE 260L use the decoder tutorial only as a setup check. Simulate the design, create and inspect constraints, synthesize and implement it, then demonstrate it on the board. Retain the original ALU/register assignment for this first version. A later revision may add explicit reset, input synchronization, button-handling, and timing-evidence requirements after the prerequisite coverage and supported implementation are established.

**Evidence:** test results, constraint file, implementation/timing summary, working board demonstration, and an individual report. Equipment booking and a supported software environment must be ready before this becomes a one-meeting assignment. If the setup diagnostic shows a substantial gap, use the tutorial as preparatory supported work and reduce the ALU extension.

### L6 — CPU research and technical communication

**Source:** Galen’s CPU research assignment, overview slides, oral-evaluation form, writing guide, and IEEE reference guidance.

Pairs choose a processor or processor family, establish its ISA, and explain selected implementation choices: pipeline, branch handling, memory hierarchy, and performance tradeoffs. Use primary technical sources where available. Distinguish documented facts from inferences and avoid treating unrelated processors in a product family as one implementation.

**Milestones:** topic and initial sources in Week 6; outline/source check before the draft; initial ISA/pipeline draft on October 20, adding the memory analysis after Week 10; written feedback before the October 31 presentation; revised report afterward. Every member contributes identifiable writing and speaks. Preserve Galen’s individual writing contribution and draft-feedback-revision process; finalize presentation duration after section enrollment is known.

**Evidence:** cited report, presentation slides, a contribution statement, responses to questions, and a revision note explaining how feedback was addressed. This is a lab communication activity; it does not replace the course’s lecture sequence.

### L7 — Processor capstone

**Source:** SingleLite reference, PipeLite handout and block diagrams, supplied processor starter, and the current staged testbench series identified by Galen’s README.

1. Establish the teaching ISA and single-cycle reference. Record expected results and divide the project into dated tasks.
2. Introduce pipeline stages and registers. Demonstrate reset and a program that does not require hazard handling.
3. Handle arithmetic dependencies and control hazards. Explain each stall or bubble and show that unnecessary stalls are avoided within the chosen design.
4. Run the integrated L9 regression and report failures with reproducible cases.
5. Integrate the documented archival processor tasks, complete the regression, and prepare the report draft. A validated FPGA deployment may be offered as an optional extension.
6. Demonstrate the final system and defend it individually.

**Required evidence:** architectural-state comparisons, cycle traces, staged demonstrations, a test/result matrix, source and build instructions, and an individual final report. The supplied tests are a starting point; students must add cases for reset, branch outcomes, dependencies, and the zero-register behavior defined by the teaching ISA. Performance claims must specify the program and measurement method.

**Possible later peripheral/interrupt extension:** a bounded harness could model status/data registers, a pending event, interrupt request, acknowledgment/service, and recovery to idle. It would require a new handout, implementation, and reference traces. It is not part of this first version. The current teaching CPU must not be described as supporting traps, interrupt entry, saved processor state, or return-from-interrupt. Preserve the existing QtSPIM memory-mapped I/O exercise and lecture coverage of polling and interrupts; use the historical PIC experiments as optional background.

### L8 — Interfaces and hardware threads

**Source:** Galen’s interface exercise based on Donald Thomas, Section 6.5.3.

Study the assigned textbook example and its talker/listener organization. Extend listener identification and valid-data behavior, then test both addressed and unaddressed listeners. Separate the interface contract from the implementation and connect it to the structure of the capstone’s test environment.

**Evidence:** the interface diagram, demonstration, and checks for correct destination and valid data. This is the source’s single-clock interface exercise; it is not a clock-domain-crossing implementation lab. The source relies on textbook code; provide access through the assigned text and confirm simulator support before release. This draft does not supply a replacement textbook code listing.

### L9 — Verification and regression

**Source status:** listed in the Fall 2022 syllabus, but no standalone L9 handout is present in the supplied archive. This is a new brief to be written, not a recovered lab.

Use a documented plan to turn the capstone demonstrations into repeatable checks. Cover initialization/reset, arithmetic dependencies, branch outcomes, and the interface scenarios introduced in L8. Include a deliberately introduced fault, show a test that detects it, then restore the working design. Add assertions or equivalent self-checking mechanisms supported by the selected simulator.

**Evidence:** test plan, regression results, fault-detection example, and a short verification section in the capstone report. A passing supplied example alone is not sufficient. Scope the checks to the documented teaching processor and implemented peripherals.

## Reports and feedback

Retain the writing sequence from Galen’s materials: L2 draft and revision; L3 combined report and revision; L4 report; L5 report; L6 research draft, feedback, and revision; L7 final report. L1, L8, and L9 emphasize demonstrations and concise technical evidence, with L9 written evidence incorporated into L7.

A planning target is the source collection’s 19 pages of substantive individual writing across L2, L3, L4, L5, L6, and L7, with identifiable individual contributions to the research report. The revised syllabus will give clear word/page expectations, feedback dates, and a consistent rubric. Historical grade totals and writing percentages conflict across source versions and must be reconciled; they are not adopted by this draft. Current writing-intensive approval and requirements must be confirmed before describing the Fall 2028 section as approved WI.

## Source disposition and preparation status

| Source family | Use in the Fall 2028 draft | Work required before students receive it |
|---|---|---|
| L1 UNIX and C environment | Setup, diagnostic, reproducible workflow | Refresh accounts, safety, platforms, and supported commands. |
| L2 C/Puny model | Software-to-hardware bridge | Compress prerequisites, define core tasks, check starter and expected results. |
| L3 SystemVerilog/Puny v2 | Components, controller, small CPU | Reconcile diagrams/field labels; add meaningful automated tests. |
| L4 MIPS/QtSPIM | Two-part assembly unit and later MMIO preparation | Correct source errors; test current simulator; coordinated RISC-V port remains future work. |
| L5 FPGA | Required ALU hardware checkpoint | Confirm the original setup and assignment scope. Propose tool/setup and input-handling changes only in a later revision. |
| L6 CPU research | Overlapping technical research and communication | Refresh source guidance, milestones, rubric, and presentation capacity. |
| L7 SingleLite/PipeLite | Semester capstone | Select canonical starter/tests and validate the original staged tasks; any new peripheral harness is a later proposal. |
| L8 interfaces/threads | Interface and testbench organization | Verify textbook access and simulator support; add acceptance cases. |
| L9 verification | Integrated regression session | Write and test the missing handout and starter support. |
| Historical PIC Parts 1–3 | Background for GPIO, traffic-controller behavior, interrupts, watchdog and sleep concepts | Preserve as optional references. A modern peripheral exercise is a possible later alignment proposal, not a current required task. Do not require old PIC hardware/tool installation in addition to the core sequence. |
| WI package and writing examples | Report instruction, feedback/revision, research and oral rubrics | Choose canonical versions, align grading and writing expectations, confirm current approval. |
| Earlier/duplicate teaching files | Instructor comparison and provenance | Keep one clearly identified student version of each activity. |

All source families are accounted for, but not every historical experiment becomes an additional required lab. The PIC sequence and older tool tutorials support adaptation and optional study; the required semester remains achievable alongside ECE 361 lectures.
