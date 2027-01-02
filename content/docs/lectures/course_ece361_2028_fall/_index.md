---
title: "ECE 361 Fall 2028 Lecture Plan"
summary: "Draft semester plan for computer organization, processor design, SystemVerilog, memory, and I/O."
date: 2026-12-30
draft: true
type: book
commentable: false
toc: true
weight: 1
---

[Course page](../../../teaching/course_ece361_2028_fall/) · [Laboratory plan](../../labs/ece361-fall2028/)


This draft organizes the Fall 2022 materials supplied by Galen Sasaki into a Fall 2028 lecture sequence coordinated with ECE 361L. It preserves the MIPS worked examples and the separately defined SingleLite/PipeLite educational processors. RISC-V comparisons connect the course to ECE 260; a complete RISC-V conversion is a proposed future revision.

The entries below are a teaching plan and source map. Updated lecture notes, readings, quizzes, and assignment handouts will be released after review. Midterm dates are proposed. Meeting times, rooms, final-exam time, and other offering details remain to be confirmed.

## Learning objectives

By the end of the course, students should be able to:

- Trace a high-level program through assembly, instruction encoding, processor execution, and memory access.
- Design and explain a processor datapath and hardwired controller, then analyze the effects of pipelining and hazards.
- Model digital systems in SystemVerilog and use simulation, directed tests, and assertions to evaluate their behavior.
- Quantify performance using execution time, CPI, timing constraints, and cache behavior.
- Explain arithmetic circuits, floating-point representation, memory technologies, and memory hierarchy.
- Analyze hardware handshakes and I/O interfaces, including memory-mapped I/O, interrupts, and DMA.
- Support a design decision with test results, performance evidence, and a clear technical explanation.

## Lecture schedule

The laboratory column identifies the preparation supplied by lectures; the separate laboratory schedule defines the lab activities and deliverables. A processor milestone is submitted through its assigned course component once.

| Week and lecture dates | Topics and notes | Practice and intended outcome | Preparation for ECE 361L |
|---|---|---|---|
| **1 · Aug 21, 23, 25** | Course map and diagnostic; data representation, logic and sequential-design review; computer organization and performance; Unix/C bridge. Sources: Review 1–4, Overview 1–2. | Explain the software–hardware layers; check binary/hex, signed values, overflow, registers and basic C. Use the diagnostic to select refresher reading. | Establish a working environment and basic command-line/programming workflow. |
| **2 · Aug 28, 30; Sep 1** | C to BarelyC; SystemVerilog modules, combinational logic, hierarchy, simulation and debugging. Sources: ISA 1–2; SystemVerilog I parts 1–2. | Translate a small C fragment into simple operations; simulate a combinational module and compare expected and observed results. | SystemVerilog starter experiments and repeatable testbench execution. |
| **3 · Sep 6, 8** | Sequential RTL, blocking/nonblocking assignments, FSMs, resets and timing; parameters, types and arrays; self-checking testbenches. Sources: SystemVerilog I parts 3–4 and selected Testing Part A. | Explain clocked behavior and write a test that exposes a state-transition error. Monday Sep 4 is Labor Day. | Sequential design and the introductory SystemVerilog lab. |
| **4 · Sep 11, 13, 15** | MIPS instruction execution, assembly, R/I/J formats, addressing, loads/stores and branches. Sources: ISA 2–5. | Trace register and memory state; encode and decode selected instructions; distinguish instructions from assembler directives. | Assembly and simulator exercises. |
| **5 · Sep 18, 20, 22** | Stacks, procedures, register conventions and recursion; assembler/compiler/linker; execution time and CPI; introduction to single-cycle datapaths. Sources: ISA 5–7, Overview 1–2, Processors 1. | Trace a procedure call and its stack frame; relate instructions to datapath components and performance. | Complete assembly exercises and begin processor architecture planning. |
| **6 · Sep 25, 27, 29** | Integer ALU and shifters; multiplication and signed arithmetic; floating-point representation; single-cycle datapath. Sources: ALU 1–2 and Floating; Processors 1. | Explain arithmetic tradeoffs, represent a floating-point value, and map an instruction to ALU, register, memory and PC operations. | SingleLite-style processor milestones and arithmetic test cases. |
| **7 · Oct 2, 4, 6** | Single-cycle hardwired control, resource sharing and critical paths; review; **Midterm I, proposed Oct 6**. Sources: Processors 1; SystemVerilog II part 1; review selections. | Derive control behavior for a bounded instruction set and justify the limiting clock period. | Validate the single-cycle design before extending it. |
| **8 · Oct 9, 11, 13** | Pipeline stages and registers; data hazards, forwarding, stalls and software scheduling. Sources: Processors 2–5. | Draw cycle-by-cycle execution, identify a dependency, and explain how forwarding or a stall preserves the program result. | PipeLite pipeline construction and hazard tests. |
| **9 · Oct 16, 18, 20** | Control hazards, flushes, static/dynamic branch prediction; pipeline performance; basic assertions. Sources: Processors 6–7 and selected SystemVerilog III. | Compare predicted and actual control flow, calculate CPI effects, and state an invariant that a test should check. | Pipeline regression, design review and performance evidence. |
| **10 · Oct 23, 25, 27** | Locality, cache mapping, blocks, replacement and write policies; average memory access time and memory-stall effects. Sources: Memory 1–2. | Derive address fields, trace hits/misses and explain a cache-design tradeoff using quantitative evidence. | Processor/memory analysis and CPU research. |
| **11 · Oct 30; Nov 1, 3** | SRAM, DRAM and memory organization; multilevel caches; virtual memory, page tables and TLBs; introduction to memory-mapped I/O. Sources: Memory 2–3; I/O A. | Distinguish cache misses, TLB misses and page faults; explain the path from a processor address to storage or an I/O register. | Memory/interface preparation and interpretation of current processor designs. |
| **12 · Nov 6, 8** | Hardware threads as FSMs with datapaths; clock domains, timing and retiming; synchronous producer/consumer interaction. Sources: SystemVerilog II parts 1–2. | Identify a clock-domain boundary and describe the control/data relationship in a hardware transaction. Friday Nov 10 is the observed Veterans Day holiday. | Hardware-thread lab and handshake design. |
| **13 · Nov 13, 15, 17** | Interlocked handshakes, buffering, SV interfaces and APB timing; review; **Midterm II, proposed Nov 17**. Sources: SystemVerilog II parts 2–3; I/O C. | Trace a complete transaction and explain how data remains stable until the receiver accepts it. | Interface verification and system integration. |
| **14 · Nov 20, 22** | Testbench organization, randomized stimulus and constraints; assertions/sequences; verification plans and functional coverage. Sources: SystemVerilog III A–C and Functional Coverage. | Build a verification plan around requirements, corner cases and observable evidence; distinguish coverage from correctness. No instruction Nov 23–24. | Complete a bounded verification extension; preserve holiday-week workload. |
| **15 · Nov 27, 29; Dec 1** | I/O systems: polling, interrupts, context switching and system calls; SPI, I2C, APB and DMA; processor-research synthesis. Sources: I/O A–C. | Explain one end-to-end peripheral transaction and compare polling, interrupts and DMA for a stated workload. | Final demonstrations, technical reports and interface discussion. |
| **16 · Dec 4, 6** | System integration, individual design defense, course connections and comprehensive review. Sources: selected processor, memory, verification and I/O materials. | Explain a design from program behavior to hardware execution, using test and performance evidence. | Complete demonstrations and reflection; prepare for the final examination. |

The official final-examination period is Dec 11–15, 2028. The course's examination day and time will be added when the applicable timetable is available.

## Source modules and reading plan

Galen Sasaki's Fall 2022 archive supplies the main instructional foundation. The source names below identify the material used to develop the revised notes. They are not a claim that every historical handout is assigned or already updated.

| Module | Source decks and supporting materials | Disposition for this draft |
|---|---|---|
| **Digital-design bridge** | Review 1: Data; Review 2: Logic Operations; Review 3: Combinational Circuits; Review 4: Sequential Circuits | Targeted review in Week 1; remaining elementary material is preparation or reference. |
| **SystemVerilog I** | Combinational Circuits; Simulation; Sequential Circuits; More SystemVerilog; FPGA | Core in Weeks 2–3. FPGA architecture and FPGA/ASIC comparison support the lab and final integration discussion. |
| **Computer overview** | Overview 1: Introduction and Performance; Overview 2: Design | Core performance framework introduced early and reused for processor and memory analysis. |
| **Instruction set architecture** | BarelyC; CPU; Assembly; Instruction Format; Stacks; Subroutine; System | Core in Weeks 2 and 4–5. MIPS reference cards remain explicitly MIPS-specific. |
| **Processors** | Single Cycle; Pipelining; Pipeline Implementation; Hazards; Forwarding; Control Hazard; Dynamic Prediction; Out of Order | Single-cycle and in-order pipeline design form the core. Basic prediction is included; detailed out-of-order execution and Tomasulo are extension reading. |
| **SystemVerilog II** | Hardware Threads and Clock Domain; Hardware Thread Interaction; Hardware Thread Interfaces | FSM/datapath ideas support processor work; full handshake/interface treatment precedes the hardware-thread lab in Weeks 12–13. |
| **Memory** | Basics; Blocks; Technology | Core in Weeks 10–11, including caches, virtual memory and physical memory technologies. |
| **Arithmetic** | Integer Arithmetic; Multiplication; Division; Floating Point | Integer ALU and representation are core. Full divider implementation, advanced multipliers and deeper floating-point hardware are extensions. |
| **SystemVerilog III** | Testing Part A; randomization and assertions in Parts B/C; Functional Coverage | Basic testing starts with the first RTL exercise. Week 14 develops assertions and coverage; advanced simulator-dependent features are extensions. |
| **I/O** | Part A: Introduction; Part B: Applications; Part C: Interfaces | Core in Weeks 11, 13 and 15; preserves MMIO, interrupts, system calls, APB, SPI, I2C and DMA. |
| **Processor design support** | SingleLite assignment and its staged starter/testbench files; PipeLite laboratory material | Reuse staged build/test milestones in the coordinated lecture/lab sequence. Each processor retains its documented ISA identity. |
| **Practice and assessment** | Topic quizzes, homework, two midterms, final exam and reference-card variants | Source pool for revised practice and assessment. Instructor keys and historical answers remain separate from student materials. |

The archive refers to Patterson and Hennessy's *Computer Organization and Design: The Hardware/Software Interface — MIPS Edition* and Donald Thomas's *Logic Design and Verification Using SystemVerilog (Revised)*. The required editions and chapter-level reading assignments for Fall 2028 remain to be confirmed. Source chapter/page references must be checked against the selected editions.

## Connections to ECE 260 and future RISC-V work

ECE 260 provides the gate-level, combinational, sequential and introductory FPGA foundation. ECE 361 extends that work to program execution, processor organization, memory, interfaces and systematic verification. Introductory review is used to resolve preparation gaps; it does not replace the processor-design portion of the course.

A short comparison will relate the archived MIPS examples to RISC-V register conventions, instruction encoding and control flow. Moving the main processor project to RV32I would require a coordinated revision of the instruction specification, examples, RTL, assembler/simulator workflow, tests and reference cards. That conversion is a development item for a later draft.

The FPGA-to-ASIC discussion introduces synthesis, timing, area and implementation tradeoffs. Fabrication or a chip submission is an optional future extension, subject to a tested flow and available resources.
