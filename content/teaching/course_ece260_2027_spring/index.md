---
title: "ECE260: Introduction to Digital Design"

subtitle: "Spring, 2027"

summary: "Digital design from specification, number systems, CMOS and Boolean logic through arithmetic circuits, sequential logic, timing, FSMs, interfaces and verified RTL; then RISC-V and Arm architectures, pipelining, memory systems, out-of-order and multicore processors, and AI accelerators. Verilog/FPGA laboratories and an integrating capstone connect the design layers."

date: 2026-12-21T00:00:00-10:00
featured: false
draft: false

authors:
  - Yao Zheng
  - cho-hao-yu

tags:
  - digital circuit
  - hardware synthesis
  - verilog
  - fpga
  - xilinx
  - combinational logic
  - sequential logic
  - finite state machine
  - high level finite state machine
  - van neumann architecture
  - princeton architecture
  - offered course
  - current semester

categories: []

image:
  filename: featured.png
  caption: ""
  focal_point: Center
  preview_only: true

projects: []

links:
  - name: CRN
    url: "#logistics"
  - name: Textbook
    url: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027
---

# Executive Summary

ECE 260 develops a connected view of digital hardware: represent information, build circuits, coordinate state and data, then organize complete computing systems. The final third extends the classical digital-design foundation into modern processor and AI accelerator architecture.

## Logic and arithmetic foundations

We begin with specifications, hardware abstraction and verification, then develop number systems, signed arithmetic, fixed-point representation and quantization. Topics include transistors, CMOS gates and modern foundry technology; Boolean algebra, minimization, hazards and equivalence; and hierarchical combinational design using multiplexers, encoders, comparators, adders and arithmetic/logic units (ALUs).

## State, timing and RTL systems

We study latches, flip-flops, clocks, setup/hold timing, reset and metastability; finite state machines (FSMs), algorithmic state machines (ASMs) and high-level state machines; registers, counters, serial links, SPI and clock-domain crossing. These lead to controller/datapath design, streaming interfaces, ready/valid flow control, FIFOs and memory, followed by RTL optimization, power/performance/area trade-offs and practical FPGA/ASIC implementation.

## Processors, memory and advanced architecture

RISC-V introduces instruction-set architecture, single-cycle and multicycle datapaths, control and memory-mapped accelerator interfaces. An Arm AArch64 comparison shows how the same hardware reasoning transfers to another ISA. We then cover pipelining, hazards, forwarding and flushing; memory technologies, caches, locality and bandwidth; and out-of-order execution, dependencies, register renaming and in-order retirement.

The advanced sequence continues with multicore systems, hardware multithreading/SMT, cache coherence and synchronization, SIMD/SIMT and GPUs, and AI accelerators, systolic arrays and dataflow. Students connect these concepts to arithmetic precision, data movement and system throughput.

## Integration and learning approach

The EdgeDot-4 capstone compares serial and parallel dot-product hardware under one specification, bringing together signed widths, state/control, latency, initiation interval, backpressure and independent verification. AI-assisted design and verification are paired with explicit specifications and independent checks throughout the course.

The associated laboratories use Verilog HDL and FPGAs to model, implement and test digital circuits. Optional books connect the technical material to the semiconductor and AI industries; announced eligible seminars provide additional context and the [seminar attendance bonus](#seminar-bonus).

**Prerequisites:** 160 or 110 or ICS 111 or consent.

# Logistics {#logistics}

**CRN**

| ECE260 001 | ECE260 002 |
| --- | --- |
| 56487 | 56488 |

**Personnel**

| Role / Personnel | Assigned Section | Office Hours / Notes |
| --- | --- | --- |
| Lecturer: [Yao Zheng](mailto:yao.zheng@hawaii.edu) | Both sections | [Office hours](https://calendly.com/yaozheng-hawaii/30min) |
| TA: Cho-Hao Yu ([chyu@hawaii.edu](mailto:chyu@hawaii.edu)) | Sections 001 and 002 | Mondays, 12:00–2:00 p.m., Holmes Hall 451 (HOLM 451) |

**Classroom**

| Time | Location | Textbook/HW | HW/Exam Effort |
| --- | --- | --- | --- |
| MWF 9:30–10:20 a.m. | Kuykendall Hall 210 (KUY 210) | [ECE260: Introduction to Digital Design](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Individual |

**Laboratory**

| Section | Time | Location | Report Effort |
| --- | --- | --- | --- |
| 001 | Tuesday 9:00–11:45 a.m. | Holmes Hall 451 (HOLM 451) | Group |
| 002 | Tuesday 1:30–4:15 p.m. | Holmes Hall 451 (HOLM 451) | Group |

All times are Hawaiʻi Standard Time (HST). Section assignments are listed in [UH Mānoa's Spring 2027 Class Availability](https://www.sis.hawaii.edu:9350/crseavail/202730/MAN/ECE).

# Grading

## Breakdown

The course grade uses the following weights.[^grading-note]

| Participation | Challenge Activities | Labs | Midterms (2) | Final Exam |
| --- | --- | --- | --- | --- |
| 5% | 15% | 25% | 30% (15% each) | 25% |

**Participation** combines zyBooks participation and in-person quizzes with equal weight:

**Participation percentage = (zyBooks participation percentage + average in-person quiz percentage) / 2.**

Compute the quiz average from each quiz's percentage score. A missing quiz submission counts as zero; if there are multiple submissions for a quiz, use the highest score. Thus, zyBooks participation and in-person quizzes each contribute 2.5% of the final course grade.

The five categories above total 100%, matching Fall 2026.

## Seminar Attendance Bonus {#seminar-bonus}

Attend an instructor-announced eligible seminar to earn **2.5 percentage points added to your final course grade per seminar**. This bonus is separate from the regular 100% grading breakdown.

For example, a final course score of 78% becomes 80.5% after one eligible seminar, or 83% after two. Eligible seminars and the attendance-recording instructions will be announced in class or through course announcements.

## Cutoffs

Each threshold is the minimum final course percentage required for that grade.

| Letter Grade | Minimum Final Course Percentage |
| --- | --- |
| A | 90% |
| A- | 87% |
| B+ | 83% |
| B | 80% |
| B- | 77% |
| C+ | 73% |
| C | 70% |
| C- | 67% |
| D+ | 63% |
| D | 60% |
| D- | 57% |
| F | Below 57% |

**Proscribed Conduct:** Copying or otherwise cheating on homework, lab reports, or exams will result in a failing grade for the course. More details can be found in the student conduct code policies, [III.C.](http://studentaffairs.manoa.hawaii.edu/policies/conduct_code/proscribed_conduct.php)

# Schedule

The lecture sequence retains the classical digital-design foundations and expands them with modern semiconductor implementation, AI-collaborative RTL/verification, and processor/AI accelerator architecture. The laboratory sequence uses 15 individual Basys 3 workbooks aligned with the lectures and the proposed ECE 161 laboratory, adjusted to the [Spring 2027 academic calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/). Instruction begins January 11 and ends May 5. There is no instruction on January 18, February 15, March 15–19 (spring recess), or March 26 (Kūhiō Day and Good Friday).

Topics, assignment deadlines, and midterm dates below are tentative. Midterm format and submission instructions will be announced in class. All deadlines are in HST.

## Lecture

**Lecture handouts:** The linked weekly [lecture notes][lecture notes index] replace slide handouts. They contain worked examples, HDL, suggested practice, and modern extensions. zyBooks reading/homework retains the listed deadlines; the revised laboratory sequence is below. Textbook assignments may revisit material introduced in an earlier lecture.

| TIME | TOPIC AND NOTES | READING/HW/EXAM | DEADLINE |
| --- | --- | --- | --- |
| Week 1 (1/11, 1/13, 1/15) | [Digital Design and AI-Collaborative Engineering][handout 01 url] | [Read/HW 01][read 01 url] | 1/17, 11:59 p.m. |
| Week 2 (1/18) | **NO INSTRUCTION — Martin Luther King Jr. Day** | -- | -- |
| Week 2 (1/20, 1/22) | [Number Systems, Arithmetic and Quantization][handout 02 url] | [Read/HW 02][read 02 url] | 1/24, 11:59 p.m. |
| Week 3 (1/25, 1/27, 1/29) | [Logic Gates, CMOS and Modern Foundry Technology][handout 03 url] | [Read/HW 03][read 03 url] | 1/31, 11:59 p.m. |
| Week 4 (2/1, 2/3, 2/5) | [Boolean Algebra, Minimization and Equivalence][handout 04 url] | [Read/HW 04][read 04 url] | 2/7, 11:59 p.m. |
| Week 5 (2/8, 2/10, 2/12) | [Combinational Building Blocks and Hierarchical Design][handout 05 url] | [Read/HW 05][read 05 url] | 2/14, 11:59 p.m. |
| Week 6 (2/15) | **NO INSTRUCTION — Presidents’ Day** | -- | -- |
| Week 6 (2/17, 2/19) | [Arithmetic Circuits, ALU and Midterm I Review][handout 06 url] | [Read/HW 06][read 06 url] | 2/21, 11:59 p.m. |
| Week 7 (2/22, 2/24) | [Sequential Logic: Clocks, Latches, Flip-Flops and Timing][handout 07 url] | -- | -- |
| Week 7 (2/26) | **Midterm I (tentative)** | Format and instructions TBD | TBD |
| Week 8 (3/1, 3/3, 3/5) | [Finite State Machines and Protocol Control][handout 08 url] | [Read/HW 07][read 07 url] | 3/7, 11:59 p.m. |
| Week 9 (3/8, 3/10, 3/12) | [Registers, Counters, Shifters, SPI and Synchronization][handout 09 url] | [Read/HW 08][read 08 url] | 3/14, 11:59 p.m. |
| Week 10 (3/15–3/19) | **SPRING RECESS — No instruction** | -- | -- |
| Week 11 (3/22, 3/24) | [RTL Datapaths, FIFO and Midterm II Review][handout 11 url] | [Read/HW 09][read 09 url] | 3/28, 11:59 p.m. |
| Week 11 (3/26) | **NO INSTRUCTION — Kūhiō Day and Good Friday** | -- | -- |
| Week 12 (3/29, 3/31) | [RTL Optimization and ASIC Physical Implementation][handout 12 url] | -- | -- |
| Week 12 (4/2) | **Midterm II (tentative)** | Format and instructions TBD | TBD |
| Week 13 (4/5, 4/7, 4/9) | [RISC-V Datapath/Control and Arm AArch64 Comparison][handout 13 url] | [Read/HW 11][read 11 url] | 4/11, 11:59 p.m. |
| Week 14 (4/12, 4/14, 4/16) | [Pipelined Processors, Hazards and Branch Prediction][handout 14 url] | [Read/HW 12][read 12 url] | 4/18, 11:59 p.m. |
| Week 15 (4/19, 4/21, 4/23) | [Memory Technologies, Cache and Data Movement][handout 15 url] | [Read/HW 13][read 13 url] | 4/25, 11:59 p.m. |
| Week 16 (4/26, 4/28, 4/30) | [Out-of-Order Processors, Multicore and AI Accelerators][handout 16 url] | [Read/HW 14][read 14 url] | 5/2, 11:59 p.m. |
| Week 17 (5/3, 5/5) | [Accelerator Integration and Final Review][handout 17 url] | [Read/HW 15][read 15 url] | 5/9, 11:59 p.m. |
| Study Period (5/6–5/7) | **Study Period — No instruction** | -- | -- |
| Finals (5/14) | **Friday, 9:45–11:45 a.m. — Final Exam** | Room TBD | 5/14, 11:45 a.m. |

The final exam time follows the [official Spring 2027 final examination schedule](https://manoa.hawaii.edu/undergrad/schedule/final-exams/spring/) for MWF classes beginning at 9:30 a.m.

## Laboratory

Both sections meet on Tuesdays and use the same **15 individual workbooks across 16 meetings**. Each downloadable starter includes its Markdown workbook, editable RTL solution templates, self-checking testbench, shared board support, Basys 3 pin constraints, and open-source simulation/build scripts. Start with the setup guide; no prior FPGA experience is required.

**[All lab workbooks](../../docs/labs/ece260-spring2027/)** · **[Setup and bitstream workflow](../../docs/labs/ece260-spring2027/setup/)** · **[Download all starter source files](../../downloads/ece260-spring2027/ece260-all-starters.zip)**

The [proposed ECE 161: Introduction to Computer Engineering Laboratories](../course_ece161_proposed/) provides application context through its Pico W activities. ECE 260 implements the corresponding digital hardware; ECE 161 is helpful preparation, not an additional prerequisite. Each workbook links the relevant 161 activities and lecture notes. Use the supplied RTL templates to develop your own implementation, and submit completed work privately through the course submission channel.

Functional simulation precedes the board demonstration. Labs 12–14 retain simulation as the core architecture evidence and include optional on-board demonstrations; Lab 15 has two meetings. A `.bit` file configures the Basys 3 FPGA. The setup guide distinguishes functional validation, synthesis, place-and-route/timing, and physical board testing.

| Meeting | Workbook | Starter files | Tentative deadline (HST) |
| --- | --- | --- | --- |
| 1/12 | [Lab 01: First FPGA design](../../docs/labs/ece260-spring2027/lab01/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab01-starter.zip) | 1/17, 11:59 p.m. |
| 1/19 | [Lab 02: Bits, signedness and verification](../../docs/labs/ece260-spring2027/lab02/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab02-starter.zip) | 1/24, 11:59 p.m. |
| 1/26 | [Lab 03: Sensor-alarm decisions](../../docs/labs/ece260-spring2027/lab03/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab03-starter.zip) | 1/31, 11:59 p.m. |
| 2/2 | [Lab 04: Boolean equivalence](../../docs/labs/ece260-spring2027/lab04/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab04-starter.zip) | 2/7, 11:59 p.m. |
| 2/9 | [Lab 05: Selection and display decoding](../../docs/labs/ece260-spring2027/lab05/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab05-starter.zip) | 2/14, 11:59 p.m. |
| 2/16 | [Lab 06: ALU arithmetic and flags](../../docs/labs/ece260-spring2027/lab06/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab06-starter.zip) | 2/21, 11:59 p.m. |
| 2/23 | [Lab 07: Registers, reset and input events](../../docs/labs/ece260-spring2027/lab07/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab07-starter.zip) | 2/28, 11:59 p.m. |
| 3/2 | [Lab 08: Binary Simon FSM](../../docs/labs/ece260-spring2027/lab08/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab08-starter.zip) | 3/7, 11:59 p.m. |
| 3/9 | [Lab 09: Night-lamp PWM](../../docs/labs/ece260-spring2027/lab09/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab09-starter.zip) | 3/14, 11:59 p.m. |
| 3/16 | **Spring recess — no laboratory** | — | — |
| 3/23 | [Lab 10: Shift-add multiplier](../../docs/labs/ece260-spring2027/lab10/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab10-starter.zip) | 3/28, 11:59 p.m. |
| 3/30 | [Lab 11: Ready/valid streams and timing](../../docs/labs/ece260-spring2027/lab11/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab11-starter.zip) | 4/4, 11:59 p.m. |
| 4/6 | [Lab 12: Instructions through a processor](../../docs/labs/ece260-spring2027/lab12/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab12-starter.zip) | 4/11, 11:59 p.m. |
| 4/13 | [Lab 13: Pipeline interlock and CPI](../../docs/labs/ece260-spring2027/lab13/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab13-starter.zip) | 4/18, 11:59 p.m. |
| 4/20 | [Lab 14: Cache locality and conflicts](../../docs/labs/ece260-spring2027/lab14/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab14-starter.zip) | 4/25, 11:59 p.m. |
| 4/27 and 5/4 | [Lab 15: EdgeDot-4: serial and parallel hardware](../../docs/labs/ece260-spring2027/lab15/) | [ZIP](../../downloads/ece260-spring2027/ece260-lab15-starter.zip) | 5/9, 11:59 p.m. |

Lab 15 checkpoint: serial engine and verification plan by May 2; final comparison by May 9. The dates above are tentative; follow instructor announcements for changes. The remaining lecture, exam and grading policies are unchanged.

# Optional Reading: Chips, Computing and AI {#optional-reading}

These books connect the course to the people, companies and decisions shaping computing. These selections have been recognized by the Financial Times; the individual entries identify the award or reading-list recognition. They are optional industry and societal background; technical work continues to use the lecture notes, assigned textbook sections and labs.

## Chip War — Chris Miller (2022)

[*Chip War: The Fight for the World’s Most Critical Technology*](https://www.simonandschuster.com/books/Chip-War/Chris-Miller/9781982172008) connects semiconductor manufacturing with global supply chains and strategic competition. Start here for context alongside **Week 3’s devices and foundries** and **Week 12’s chip implementation**. [2022 FT award confirmation](https://www.simonandschuster.co.uk/books/Chip-War/Chris-Miller/9781398504110).

## The Everything Blueprint — James Ashton (2023) {#everything-blueprint}

[*The Everything Blueprint: The Microchip Design that Changed the World*](https://www.hachette.co.uk/titles/james-ashton-2/the-everything-blueprint/9781529394054/) tells the story of **Arm**, its chip-design business and its role in the computing industry. A **Financial Times Best Summer Book of 2023**, it is the closest companion to **Week 13’s RISC-V/Arm comparison** and **Week 16’s processor systems**. Use it for the company and industry context alongside the technical AArch64 notes.

## The Thinking Machine — Stephen Witt (2025)

[*The Thinking Machine: Jensen Huang, Nvidia, and the World’s Most Coveted Microchip*](https://www.penguinrandomhouse.com/books/757558/the-thinking-machine-by-stephen-witt/) follows Nvidia’s development and its role in AI computing. Pair it with **Weeks 13–16’s processors, memory and parallelism** to connect hardware choices with the industry around them. [2025 FT award announcement](https://www.ft.com/content/ee20e718-eb1e-4eb9-aeaf-275b90153a56).

## Supremacy — Parmy Olson (2024)

[*Supremacy: AI, ChatGPT, and the Race That Will Change the World*](https://academic.macmillan.com/academictrade/9781250337740/supremacy/) examines the competition behind generative AI. Read it alongside **Week 12’s AI-assisted engineering** and **Weeks 16–17’s AI systems** to discuss incentives, oversight and responsible use. [2024 FT award coverage](https://www.ft.com/content/c19b3120-aae5-443a-a594-48d7543daa6b).

[^grading-note]: The grading breakdown is subject to change at the discretion of the instructor and in accordance with the University grading system and policies.

[recording urls]: # (recording urls)

[read urls]: # (reading urls)
[read 01 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/1/section/1
[read 02 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/2/section/1
[read 03 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/3/section/1
[read 04 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/4/section/1
[read 05 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/5/section/1
[read 06 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/6/section/1
[read 07 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/7/section/1
[read 08 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/8/section/1
[read 09 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/9/section/1
[read 10 url]: # (reading urls)
[read 11 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/10/section/1
[read 12 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/11/section/1
[read 13 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/12/section/1
[read 14 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/13/section/1
[read 15 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/14/section/1


[vlabs urls]: # (vlabs urls)
[vlab00 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/1
[vlab01 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/2
[vlab02 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/3
[vlab03 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/4
[vlab04 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/5
[vlab05 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/6
[vlab06 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/7
[vlab07 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/8
[vlab08 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/9
[vlab09 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/10
[vlab10 url]: https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027/chapter/15/section/11


[lab video urls]: # (lab video urls)
[lab video 00 url]: https://youtu.be/zd7QDoAOB5M
[lab video 01 url]: https://youtu.be/zd7QDoAOB5M
[lab video 02 url]: https://youtu.be/aKAWfHtch7E
[lab video 03 url]: https://youtu.be/j1XKgbZsiyQ
[lab video 04 url]: https://youtu.be/Iy2d9AWodQk
[lab video 05 url]: https://youtu.be/anNbjOznNO8
[lab video 06 url]: https://youtu.be/9vp-RKdkr5I
[lab video 07 url]: https://youtu.be/J_4rpI6FpI0
[lab video 08 url]: https://youtu.be/frvdQcka0x0
[lab video 09 url]: https://youtu.be/xhgT7T8U130
[lab video 10 url]: https://youtu.be/4Fg3OoCjEho


[handout urls]: # (handout urls)
[lecture notes index]: ../../docs/lectures/course_ece260_2027_spring/
[handout 01 url]: ../../docs/lectures/course_ece260_2027_spring/week_01/
[handout 02 url]: ../../docs/lectures/course_ece260_2027_spring/week_02/
[handout 03 url]: ../../docs/lectures/course_ece260_2027_spring/week_03/
[handout 04 url]: ../../docs/lectures/course_ece260_2027_spring/week_04/
[handout 05 url]: ../../docs/lectures/course_ece260_2027_spring/week_05/
[handout 06 url]: ../../docs/lectures/course_ece260_2027_spring/week_06/
[handout 07 url]: ../../docs/lectures/course_ece260_2027_spring/week_07/
[handout 08 url]: ../../docs/lectures/course_ece260_2027_spring/week_08/
[handout 09 url]: ../../docs/lectures/course_ece260_2027_spring/week_09/
[handout 11 url]: ../../docs/lectures/course_ece260_2027_spring/week_11/
[handout 12 url]: ../../docs/lectures/course_ece260_2027_spring/week_12/
[handout 13 url]: ../../docs/lectures/course_ece260_2027_spring/week_13/
[handout 14 url]: ../../docs/lectures/course_ece260_2027_spring/week_14/
[handout 15 url]: ../../docs/lectures/course_ece260_2027_spring/week_15/
[handout 16 url]: ../../docs/lectures/course_ece260_2027_spring/week_16/
[handout 17 url]: ../../docs/lectures/course_ece260_2027_spring/week_17/

