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
  filename_top: featured.png
  caption: ""
  focal_point: Center
  preview_only: true

projects: []

links:
  - name: CRN
    url: "#logistics"
  - name: Digital Lab
    url: "#virtual-digital-lab"
---

{{< course-workspace >}}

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

{{< course-ai title="Ask about course materials" scope="materials" course="ECE 260" url="https://gemini.google.com/gem/1x6ZXRm79IlMzlYaSTZ7FeOJgXvnohnz5" >}}
**Course sources:** [Lecture notes](../../docs/lectures/course_ece260_2027_spring/) · [Lab workbooks](../../docs/labs/ece260-spring2027/)

Assignment-specific support is planned for CampusTutor. Until the course workspace is ready, follow the teaching team's current submission instructions.
{{< /course-ai >}}

# Virtual Digital Lab {#virtual-digital-lab}

Try the **ECE 260 Digital Playground**: explore binary numbers, logic gates, registers, finite state machines, sequential arithmetic, and a tiny programmable processor. In the **FSM** tab, clock in a bit sequence, follow the state diagram, and discover how overlapping pattern detection works. In **Arithmetic**, step through an eight-bit shift-and-add multiplier to see an FSM coordinate registers and reuse an adder across clock cycles; the original four-bit adder remains available under **Adder & flags**. In the **Processor** tab, write a small program, compile it to assembly, then step or run the processor while following its registers, memory, and program counter. Choose **Explore**, **Predict**, or **Challenge** to work through a short experiment. No hardware or software installation is required.

{{< ece260-lab >}}

# Logistics {#logistics}

**CRN**

| ECE260 001 | ECE260 002 |
| --- | --- |
| 56487 | 56488 |

**Personnel**

| Role / Personnel | Assigned Section | Office Hours / Notes |
| --- | --- | --- |
| Lecturer: Yao Zheng ([Email](#email-bWFpbHRvOnlhby56aGVuZ0BoYXdhaWkuZWR1P3N1YmplY3Q9JTVCRUNFJTIwMjYwJTVE)) | Both sections | [Schedule office hours](https://calendly.com/yaozheng-hawaii/30min) |
| TA: Cho-Hao Yu ([Email](#email-bWFpbHRvOmNoeXVAaGF3YWlpLmVkdT9zdWJqZWN0PSU1QkVDRSUyMDI2MCU1RA==)) | Sections 001 and 002 | Mondays, 12:00–2:00 p.m., Holmes Hall 451 (HOLM 451) |

**Classroom**

| Time | Location | Textbook | Homework | HW/Exam Effort |
| --- | --- | --- | --- | --- |
| MWF 9:30–10:20 a.m. | Kuykendall Hall 210 (KUY 210) | TBD | CampusTutor | Individual |

**Laboratory**

| Section | Time | Location | Report Effort |
| --- | --- | --- | --- |
| 001 | Tuesday 9:00–11:45 a.m. | Holmes Hall 451 (HOLM 451) | Group |
| 002 | Tuesday 1:30–4:15 p.m. | Holmes Hall 451 (HOLM 451) | Group |

All times are Hawaiʻi Standard Time (HST). Section assignments are listed in [UH Mānoa's Spring 2027 Class Availability](https://www.sis.hawaii.edu:9350/crseavail/202730/MAN/ECE).

# Grading

The grading policies below remain public. Individual scores, feedback and class records are planned for private access in CampusTutor when the course workspace is ready.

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

Topics and midterm dates below are tentative. Midterm format and submission instructions will be announced in class.

## Lecture

**Lecture handouts:** The linked weekly [lecture notes][lecture notes index] replace slide handouts. They contain worked examples, HDL, suggested practice, and modern extensions. The Reading column will be updated when course readings are available. The CampusTutor assignment column will link to the relevant homework when available.

**Reading:** Coming Soon.

| Time | Topic and notes | Reading | CampusTutor assignment | Quiz |
| --- | --- | --- | --- | --- |
| Week 1 (1/11, 1/13, 1/15) | [Digital Design and AI-Collaborative Engineering][handout 01 url] | Coming Soon | Coming soon | [W01 quiz](https://docs.google.com/forms/d/e/1FAIpQLScixANoISSSUd4fryph0yQWEedKqiml5HoXiHijIeqVj0SJlw/viewform) |
| Week 2 (1/18) | **NO INSTRUCTION — Martin Luther King Jr. Day** | -- | -- | — |
| Week 2 (1/20, 1/22) | [Number Systems, Arithmetic and Quantization][handout 02 url] | Coming Soon | Coming soon | [W02 quiz](https://docs.google.com/forms/d/e/1FAIpQLSdJrFVfCJMOM8Q8S4oPWaZTc1bv9KA1qkgCdVchH0AXJpmn_A/viewform) |
| Week 3 (1/25, 1/27, 1/29) | [Logic Gates, CMOS and Modern Foundry Technology][handout 03 url] | Coming Soon | Coming soon | [W03 quiz](https://docs.google.com/forms/d/e/1FAIpQLSeJ4X741t0kwLEIl3VjEFmKnJFXdNNCDnDBtkhc7_sKwX2UwQ/viewform) |
| Week 4 (2/1, 2/3, 2/5) | [Boolean Algebra, Minimization and Equivalence][handout 04 url] | Coming Soon | Coming soon | [W04 quiz](https://docs.google.com/forms/d/e/1FAIpQLSdhoDjf8ai3bgIEl-IHbugf3TcdBwhCBUR3jYxfW3MOZ37PyA/viewform) |
| Week 5 (2/8, 2/10, 2/12) | [Combinational Building Blocks and Hierarchical Design][handout 05 url] | Coming Soon | Coming soon | [W05 quiz](https://docs.google.com/forms/d/e/1FAIpQLSejn8sr0RSh7_WNjoTphqw2H2wKQzNmyj6hN2T-0t2R7xynvQ/viewform) |
| Week 6 (2/15) | **NO INSTRUCTION — Presidents’ Day** | -- | -- | — |
| Week 6 (2/17, 2/19) | [Arithmetic Circuits, ALU and Midterm I Review][handout 06 url] | Coming Soon | Coming soon | [W06 quiz](https://docs.google.com/forms/d/e/1FAIpQLSekneLl_QSta4c7guDYZ7zDRWpxSBjoXJTW3Fq0WSfvLLYCOg/viewform) |
| Week 7 (2/22, 2/24) | [Sequential Logic: Clocks, Latches, Flip-Flops and Timing][handout 07 url] | Coming Soon | Coming soon | [W07 quiz](https://docs.google.com/forms/d/e/1FAIpQLSdGR8-tlxj7BBYC5Gkw9sxXGJoQt4Jm9dRK5u-FxxANI8NekQ/viewform) |
| Week 7 (2/26) | **Midterm I (tentative)** — Format and instructions TBD | -- | -- | — |
| Week 8 (3/1, 3/3, 3/5) | [Finite State Machines and Protocol Control][handout 08 url] | Coming Soon | Coming soon | [W08 quiz](https://docs.google.com/forms/d/e/1FAIpQLScW8M1wK13IBaNrZ-B8dajQfxycXr94kLHVymNJ_H73qmLjmQ/viewform) |
| Week 9 (3/8, 3/10, 3/12) | [Registers, Counters, Shifters, SPI and Synchronization][handout 09 url] | Coming Soon | Coming soon | [W09 quiz](https://docs.google.com/forms/d/e/1FAIpQLSfb7zj5KqK41EMjP7luXKQ3iYOeY6GuptSMg6yirMUPJsBP6A/viewform) |
| Week 10 (3/15–3/19) | **SPRING RECESS — No instruction** | -- | -- | — |
| Week 11 (3/22, 3/24) | [RTL Datapaths, FIFO and Midterm II Review][handout 11 url] | Coming Soon | Coming soon | [W11 quiz](https://docs.google.com/forms/d/e/1FAIpQLSdQ7ydEqMdgjgJ2sNE-cSp8rbjShMi2kTITfjMip98X9KrPWg/viewform) |
| Week 11 (3/26) | **NO INSTRUCTION — Kūhiō Day and Good Friday** | -- | -- | — |
| Week 12 (3/29, 3/31) | [RTL Optimization and ASIC Physical Implementation][handout 12 url] | Coming Soon | Coming soon | [W12 quiz](https://docs.google.com/forms/d/e/1FAIpQLSeY97QlxYJkGMn2wZo-4D9MLZvcCICjv3ZD9YudHAa736_drw/viewform) |
| Week 12 (4/2) | **Midterm II (tentative)** — Format and instructions TBD | -- | -- | — |
| Week 13 (4/5, 4/7, 4/9) | [RISC-V Datapath/Control and Arm AArch64 Comparison][handout 13 url] | Coming Soon | Coming soon | [W13 quiz](https://docs.google.com/forms/d/e/1FAIpQLSfWzOy1SNs7nxnezjnloYv9oXsAItw6R1Md9PixLBZPnXI3XQ/viewform) |
| Week 14 (4/12, 4/14, 4/16) | [Pipelined Processors, Hazards and Branch Prediction][handout 14 url] | Coming Soon | Coming soon | [W14 quiz](https://docs.google.com/forms/d/e/1FAIpQLSen3aNza_i8TgyFwX8OyZ-wWCFSvSqq9-ZPmSh6HFmpoVkSiQ/viewform) |
| Week 15 (4/19, 4/21, 4/23) | [Memory Technologies, Cache and Data Movement][handout 15 url] | Coming Soon | Coming soon | [W15 quiz](https://docs.google.com/forms/d/e/1FAIpQLSdzw73x7B1PmK67-AebJGfoxv4fWToZxOv98qDjMLMgSmo62A/viewform) |
| Week 16 (4/26, 4/28, 4/30) | [Out-of-Order Processors, Multicore and AI Accelerators][handout 16 url] | Coming Soon | Coming soon | [W16 quiz](https://docs.google.com/forms/d/e/1FAIpQLScnmmUwCHHoTIcWQxosJT8hlm-WDHMFMjqNPlIw62D958jP1g/viewform) |
| Week 17 (5/3, 5/5) | [Accelerator Integration and Final Review][handout 17 url] | Coming Soon | Coming soon | [W17 quiz](https://docs.google.com/forms/d/e/1FAIpQLScKKo_4vwJmXaqCzYYcuph9RZ-eajzCeaFQ2KyQWMZ9_g43mQ/viewform) |
| Study Period (5/6–5/7) | **Study Period — No instruction** | -- | -- | — |
| Finals (5/14) | **Friday, 9:45–11:45 a.m. — Final Exam** — Room TBD | -- | -- | — |

The final exam time follows the [official Spring 2027 final examination schedule](https://manoa.hawaii.edu/undergrad/schedule/final-exams/spring/) for MWF classes beginning at 9:30 a.m.

### Weekly quizzes {#weekly-quizzes}

Complete the Google Form linked in the **Quiz** column at the end of the weekly seminar. Each quiz has **five questions (10 points)** and takes about **8–10 minutes**. Sign in with your **UH Google account**. Enter your **full name as it appears on the class roster** and your **UH academic email address (@hawaii.edu)** so your submission can be matched for grading. Each quiz requires its own release password, announced during class. Follow the instructor's in-class opening and submission instructions.

There is no quiz during spring recess. During shortened teaching weeks, the quiz is planned for the final teaching session; no separate quiz is scheduled on a holiday or exam day. Any timing changes will be announced in class. These quizzes count toward the existing [in-person quiz component of participation](#grading).

## Laboratory

Both sections meet on Tuesdays and use the same **15 individual workbooks across 16 meetings**. Each downloadable starter includes its Markdown workbook, editable RTL solution templates, self-checking testbench, shared board support, Basys 3 pin constraints, and open-source simulation/build scripts. Start with the setup guide; no prior FPGA experience is required.

**[All lab workbooks](../../docs/labs/ece260-spring2027/)** · **[Setup and bitstream workflow](../../docs/labs/ece260-spring2027/setup/)** · **[Download all starter source files](../../downloads/ece260-spring2027/ece260-all-starters.zip)**

The current [Introduction to Computer Engineering Laboratories (x96 Pico W project)](../../projects/x96_intro_ceng_pico/) provides the application context and laboratory materials. ECE 260 implements the corresponding digital hardware; the Pico W activities are helpful preparation, not an additional prerequisite. Each workbook links the relevant 161 activities and lecture notes. Use the supplied RTL templates to develop your own implementation, and submit completed work privately through the course submission channel.

Functional simulation precedes the board demonstration. Labs 12–14 retain simulation as the core architecture evidence and include optional on-board demonstrations; Lab 15 has two meetings. A `.bit` file configures the Basys 3 FPGA. The setup guide distinguishes functional validation, synthesis, place-and-route/timing, and physical board testing.

The **CampusTutor assignment** column is a temporary placeholder for the assignment pages. Links will be added when those pages are ready. The two-meeting capstone has a checkpoint and final submission.

| Week / Tuesday meeting | Lab guide and starter files | CampusTutor assignment |
| --- | --- | --- |
| Week 1 (1/12) | [Lab 01: First FPGA design](../../docs/labs/ece260-spring2027/lab01/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab01-starter.zip) | Coming soon |
| Week 2 (1/19) | [Lab 02: Bits, signedness and verification](../../docs/labs/ece260-spring2027/lab02/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab02-starter.zip) | Coming soon |
| Week 3 (1/26) | [Lab 03: Sensor-alarm decisions](../../docs/labs/ece260-spring2027/lab03/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab03-starter.zip) | Coming soon |
| Week 4 (2/2) | [Lab 04: Boolean equivalence](../../docs/labs/ece260-spring2027/lab04/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab04-starter.zip) | Coming soon |
| Week 5 (2/9) | [Lab 05: Selection and display decoding](../../docs/labs/ece260-spring2027/lab05/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab05-starter.zip) | Coming soon |
| Week 6 (2/16) | [Lab 06: ALU arithmetic and flags](../../docs/labs/ece260-spring2027/lab06/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab06-starter.zip) | Coming soon |
| Week 7 (2/23) | [Lab 07: Registers, reset and input events](../../docs/labs/ece260-spring2027/lab07/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab07-starter.zip) | Coming soon |
| Week 8 (3/2) | [Lab 08: Binary Simon FSM](../../docs/labs/ece260-spring2027/lab08/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab08-starter.zip) | Coming soon |
| Week 9 (3/9) | [Lab 09: Night-lamp PWM](../../docs/labs/ece260-spring2027/lab09/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab09-starter.zip) | Coming soon |
| Week 10 (3/16) | **Spring recess — no laboratory** | — |
| Week 11 (3/23) | [Lab 10: Shift-add multiplier](../../docs/labs/ece260-spring2027/lab10/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab10-starter.zip) | Coming soon |
| Week 12 (3/30) | [Lab 11: Ready/valid streams and timing](../../docs/labs/ece260-spring2027/lab11/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab11-starter.zip) | Coming soon |
| Week 13 (4/6) | [Lab 12: Instructions through a processor](../../docs/labs/ece260-spring2027/lab12/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab12-starter.zip) | Coming soon |
| Week 14 (4/13) | [Lab 13: Pipeline interlock and CPI](../../docs/labs/ece260-spring2027/lab13/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab13-starter.zip) | Coming soon |
| Week 15 (4/20) | [Lab 14: Cache locality and conflicts](../../docs/labs/ece260-spring2027/lab14/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab14-starter.zip) | Coming soon |
| Week 16 (4/27) | [Lab 15A: EdgeDot-4 implementation and verification checkpoint](../../docs/labs/ece260-spring2027/lab15/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab15-starter.zip) | Coming soon |
| Week 17 (5/4) | [Lab 15B: EdgeDot-4 demonstration and final comparison](../../docs/labs/ece260-spring2027/lab15/) · [Starter ZIP](../../downloads/ece260-spring2027/ece260-lab15-starter.zip) | Coming soon |

Lab 15A checkpoint: serial engine and verification plan. Lab 15B final submission: serial/parallel comparison, completed tests and demonstration evidence. Both meetings use the same Lab 15 workbook and source package. The schedule is tentative; follow instructor announcements for changes.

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



