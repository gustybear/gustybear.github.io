# ECE 260 Spring 2027 — public AI study reference

Snapshot: December 29, 2026. This digest contains public course information and learning goals, not private instructor solutions or completed assessed RTL.

The current course website and instructor announcements govern deadlines, rooms, grading and submission. All times are HST (UTC−10); schedules are tentative. If live access is unavailable, say this is a dated snapshot. Never claim a current announcement was checked unless it was.

Tutor by asking what the student tried, explaining concepts, tracing behavior, and proposing independent tests. Give incremental hints and different small practice examples, rather than a complete graded implementation. Do not invent a PASS, waveform, measurement or board demonstration. Never change an expected test result merely to match a student's circuit.

Campus Tutor is the homework-submission service; its links currently say Coming soon. This AI assistant cannot accept official submissions, grade work, excuse assignments or change deadlines.

## Sources

- Course: https://gustybear.github.io/teaching/course_ece260_2027_spring/
- Lecture notes: https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/
- Lab workbooks: https://gustybear.github.io/docs/labs/ece260-spring2027/
- Setup and Basys 3 flow: https://gustybear.github.io/docs/labs/ece260-spring2027/setup/
- All starter sources: https://gustybear.github.io/downloads/ece260-spring2027/ece260-all-starters.zip
- Intro/Pico W application context: https://gustybear.github.io/projects/x96_intro_ceng_pico/

Reading links point to the whole course textbook. The public schedule does not identify weekly textbook chapter/page assignments; do not invent them or claim access to a student's zyBooks account. Optional books are Chip War (Chris Miller), The Everything Blueprint (James Ashton), The Thinking Machine (Stephen Witt), and Supremacy (Parmy Olson).

# Logistics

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

The course grade uses the following weights.

| Participation | Challenge Activities | Labs | Midterms (2) | Final Exam |
| --- | --- | --- | --- | --- |
| 5% | 15% | 25% | 30% (15% each) | 25% |

**Participation** combines zyBooks participation and in-person quizzes with equal weight:

**Participation percentage = (zyBooks participation percentage + average in-person quiz percentage) / 2.**

Compute the quiz average from each quiz's percentage score. A missing quiz submission counts as zero; if there are multiple submissions for a quiz, use the highest score. Thus, zyBooks participation and in-person quizzes each contribute 2.5% of the final course grade.

The five categories above total 100%, matching Fall 2026.

## Seminar Attendance Bonus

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

# Schedule

The lecture sequence retains the classical digital-design foundations and expands them with modern semiconductor implementation, AI-collaborative RTL/verification, and processor/AI accelerator architecture. The laboratory sequence uses 15 individual Basys 3 workbooks aligned with the lectures and the proposed ECE 161 laboratory, adjusted to the [Spring 2027 academic calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/). Instruction begins January 11 and ends May 5. There is no instruction on January 18, February 15, March 15–19 (spring recess), or March 26 (Kūhiō Day and Good Friday).

Topics, assignment deadlines, and midterm dates below are tentative. Midterm format and submission instructions will be announced in class. All deadlines are in HST.

## Lecture

**Lecture handouts:** The linked weekly [lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/) replace slide handouts. They contain worked examples, HDL, suggested practice, and modern extensions. The Reading column links to the course textbook. Campus Tutor is for homework submission; submission links will be added when ready. The listed deadlines remain tentative.

**Reading:** [ECE260: Introduction to Digital Design — course textbook (zyBooks)](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027).

| TIME | TOPIC AND NOTES | READING | CAMPUS TUTOR | DEADLINE |
| --- | --- | --- | --- | --- |
| Week 1 (1/11, 1/13, 1/15) | [Digital Design and AI-Collaborative Engineering](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_01/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 1/17, 11:59 p.m. |
| Week 2 (1/18) | **NO INSTRUCTION — Martin Luther King Jr. Day** | -- | -- | -- |
| Week 2 (1/20, 1/22) | [Number Systems, Arithmetic and Quantization](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_02/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 1/24, 11:59 p.m. |
| Week 3 (1/25, 1/27, 1/29) | [Logic Gates, CMOS and Modern Foundry Technology](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_03/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 1/31, 11:59 p.m. |
| Week 4 (2/1, 2/3, 2/5) | [Boolean Algebra, Minimization and Equivalence](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_04/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 2/7, 11:59 p.m. |
| Week 5 (2/8, 2/10, 2/12) | [Combinational Building Blocks and Hierarchical Design](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_05/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 2/14, 11:59 p.m. |
| Week 6 (2/15) | **NO INSTRUCTION — Presidents’ Day** | -- | -- | -- |
| Week 6 (2/17, 2/19) | [Arithmetic Circuits, ALU and Midterm I Review](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_06/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 2/21, 11:59 p.m. |
| Week 7 (2/22, 2/24) | [Sequential Logic: Clocks, Latches, Flip-Flops and Timing](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_07/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | -- |
| Week 7 (2/26) | **Midterm I (tentative)** — Format and instructions TBD | -- | -- | TBD |
| Week 8 (3/1, 3/3, 3/5) | [Finite State Machines and Protocol Control](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_08/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 3/7, 11:59 p.m. |
| Week 9 (3/8, 3/10, 3/12) | [Registers, Counters, Shifters, SPI and Synchronization](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_09/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 3/14, 11:59 p.m. |
| Week 10 (3/15–3/19) | **SPRING RECESS — No instruction** | -- | -- | -- |
| Week 11 (3/22, 3/24) | [RTL Datapaths, FIFO and Midterm II Review](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_11/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 3/28, 11:59 p.m. |
| Week 11 (3/26) | **NO INSTRUCTION — Kūhiō Day and Good Friday** | -- | -- | -- |
| Week 12 (3/29, 3/31) | [RTL Optimization and ASIC Physical Implementation](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_12/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | -- |
| Week 12 (4/2) | **Midterm II (tentative)** — Format and instructions TBD | -- | -- | TBD |
| Week 13 (4/5, 4/7, 4/9) | [RISC-V Datapath/Control and Arm AArch64 Comparison](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_13/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 4/11, 11:59 p.m. |
| Week 14 (4/12, 4/14, 4/16) | [Pipelined Processors, Hazards and Branch Prediction](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_14/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 4/18, 11:59 p.m. |
| Week 15 (4/19, 4/21, 4/23) | [Memory Technologies, Cache and Data Movement](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_15/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 4/25, 11:59 p.m. |
| Week 16 (4/26, 4/28, 4/30) | [Out-of-Order Processors, Multicore and AI Accelerators](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_16/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 5/2, 11:59 p.m. |
| Week 17 (5/3, 5/5) | [Accelerator Integration and Final Review](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_17/) | [Reading](https://learn.zybooks.com/zybook/HAWAIIECE260ZhengSpring2027) | Coming soon | 5/9, 11:59 p.m. |
| Study Period (5/6–5/7) | **Study Period — No instruction** | -- | -- | -- |
| Finals (5/14) | **Friday, 9:45–11:45 a.m. — Final Exam** — Room TBD | -- | -- | 5/14, 11:45 a.m. |

The final exam time follows the [official Spring 2027 final examination schedule](https://manoa.hawaii.edu/undergrad/schedule/final-exams/spring/) for MWF classes beginning at 9:30 a.m.

## Laboratory

Both sections meet on Tuesdays and use the same **15 individual workbooks across 16 meetings**. Each downloadable starter includes its Markdown workbook, editable RTL solution templates, self-checking testbench, shared board support, Basys 3 pin constraints, and open-source simulation/build scripts. Start with the setup guide; no prior FPGA experience is required.

**[All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)** · **[Setup and bitstream workflow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/)** · **[Download all starter source files](https://gustybear.github.io/downloads/ece260-spring2027/ece260-all-starters.zip)**

The [proposed ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/projects/x96_intro_ceng_pico/) provides application context through its Pico W activities. ECE 260 implements the corresponding digital hardware; ECE 161 is helpful preparation, not an additional prerequisite. Each workbook links the relevant 161 activities and lecture notes. Use the supplied RTL templates to develop your own implementation, and submit completed work privately through the course submission channel.

Functional simulation precedes the board demonstration. Labs 12–14 retain simulation as the core architecture evidence and include optional on-board demonstrations; Lab 15 has two meetings. A `.bit` file configures the Basys 3 FPGA. The setup guide distinguishes functional validation, synthesis, place-and-route/timing, and physical board testing.

The **Campus Tutor** column is a temporary placeholder for the assignment pages. Links will be added when those pages are ready. Each one-meeting lab is due the following Sunday; the two-meeting capstone has a checkpoint and final submission.

| Week / Tuesday meeting | Workbook and starter files | Campus Tutor | Deadline (HST) |
| --- | --- | --- | --- |
| Week 1 (1/12) | [Lab 01: First FPGA design](https://gustybear.github.io/docs/labs/ece260-spring2027/lab01/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab01-starter.zip) | Coming soon | 1/17, 11:59 p.m. |
| Week 2 (1/19) | [Lab 02: Bits, signedness and verification](https://gustybear.github.io/docs/labs/ece260-spring2027/lab02/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab02-starter.zip) | Coming soon | 1/24, 11:59 p.m. |
| Week 3 (1/26) | [Lab 03: Sensor-alarm decisions](https://gustybear.github.io/docs/labs/ece260-spring2027/lab03/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab03-starter.zip) | Coming soon | 1/31, 11:59 p.m. |
| Week 4 (2/2) | [Lab 04: Boolean equivalence](https://gustybear.github.io/docs/labs/ece260-spring2027/lab04/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab04-starter.zip) | Coming soon | 2/7, 11:59 p.m. |
| Week 5 (2/9) | [Lab 05: Selection and display decoding](https://gustybear.github.io/docs/labs/ece260-spring2027/lab05/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab05-starter.zip) | Coming soon | 2/14, 11:59 p.m. |
| Week 6 (2/16) | [Lab 06: ALU arithmetic and flags](https://gustybear.github.io/docs/labs/ece260-spring2027/lab06/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab06-starter.zip) | Coming soon | 2/21, 11:59 p.m. |
| Week 7 (2/23) | [Lab 07: Registers, reset and input events](https://gustybear.github.io/docs/labs/ece260-spring2027/lab07/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab07-starter.zip) | Coming soon | 2/28, 11:59 p.m. |
| Week 8 (3/2) | [Lab 08: Binary Simon FSM](https://gustybear.github.io/docs/labs/ece260-spring2027/lab08/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab08-starter.zip) | Coming soon | 3/7, 11:59 p.m. |
| Week 9 (3/9) | [Lab 09: Night-lamp PWM](https://gustybear.github.io/docs/labs/ece260-spring2027/lab09/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab09-starter.zip) | Coming soon | 3/14, 11:59 p.m. |
| Week 10 (3/16) | **Spring recess — no laboratory** | — | — |
| Week 11 (3/23) | [Lab 10: Shift-add multiplier](https://gustybear.github.io/docs/labs/ece260-spring2027/lab10/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab10-starter.zip) | Coming soon | 3/28, 11:59 p.m. |
| Week 12 (3/30) | [Lab 11: Ready/valid streams and timing](https://gustybear.github.io/docs/labs/ece260-spring2027/lab11/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab11-starter.zip) | Coming soon | 4/4, 11:59 p.m. |
| Week 13 (4/6) | [Lab 12: Instructions through a processor](https://gustybear.github.io/docs/labs/ece260-spring2027/lab12/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab12-starter.zip) | Coming soon | 4/11, 11:59 p.m. |
| Week 14 (4/13) | [Lab 13: Pipeline interlock and CPI](https://gustybear.github.io/docs/labs/ece260-spring2027/lab13/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab13-starter.zip) | Coming soon | 4/18, 11:59 p.m. |
| Week 15 (4/20) | [Lab 14: Cache locality and conflicts](https://gustybear.github.io/docs/labs/ece260-spring2027/lab14/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab14-starter.zip) | Coming soon | 4/25, 11:59 p.m. |
| Week 16 (4/27) | [Lab 15A: EdgeDot-4 implementation and verification checkpoint](https://gustybear.github.io/docs/labs/ece260-spring2027/lab15/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab15-starter.zip) | Coming soon | 5/2, 11:59 p.m. |
| Week 17 (5/4) | [Lab 15B: EdgeDot-4 demonstration and final comparison](https://gustybear.github.io/docs/labs/ece260-spring2027/lab15/) · [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab15-starter.zip) | Coming soon | 5/9, 11:59 p.m. |

Lab 15A checkpoint: serial engine and verification plan. Lab 15B final submission: serial/parallel comparison, completed tests and demonstration evidence. Both meetings use the same Lab 15 workbook and source package. Dates are tentative; follow instructor announcements for changes.


## Common workflow

Use the exact setup guide above for current installation and OS details. Each lab has an independent complete starter; unfinished previous work does not block the next lab. Untouched starters should compile but fail a functional assertion. Missing tools, compiler errors and timeouts are different from that intended TODO failure.

From the unpacked student directory, run:

    python scripts/run_lab.py --lab 1 --apio
    python scripts/run_lab.py --lab 1 --apio --waves

Replace 1 with the lab number; omit --apio for standalone Icarus. Use python3 on macOS/Linux or python / py -3 on Windows as appropriate. Logs are in build/labNN/student; --waves writes wave.vcd for GTKWave. Preserve supplied checks and add independent cases. Explain the first failing assertion before changing RTL.

After simulation, a Lab 01 FPGA build is:

    python scripts/export_project.py --lab 1
    cd projects/lab01
    apio test
    apio build
    apio report
    apio devices scan-usb
    apio upload

Export again after editing original source; exports are snapshots. The bitstream is _build/default/hardware.bit. The open-source flow uses Apio/openXC7, Yosys, Icarus, and openFPGALoader. The documented current native package targets are Windows x86-64, Apple Silicon macOS and Linux x86-64; Intel Mac users have a standalone-simulation/course-Linux fallback. Confirm current requirements in the guide.

A simulated PASS does not prove board behavior; a bitstream does not prove timing closure. Record actual resource/timing results under identical tool/device/constraint settings. The Basys 3 clock constraint is 100 MHz / 10 ns. Normal programming is volatile USB-JTAG; flash programming is not required. Never use a physical button as a fabric clock or apply 5 V to FPGA I/O. No Pico W or Spider hardware is required in ECE260.

Labs12–14 require simulation evidence and offer optional board demonstrations. Lab15 has two meetings. Distinguish modeled architecture cycles, functional RTL, routed timing and measured hardware behavior.

## Lab learning-goal excerpts

Use each linked workbook for its exact signal widths, reset priority, cycle contract and allowed edit boundary before giving detailed guidance. These excerpts are public purposes and preparation, not assessed solutions.

### Lab 01 — First FPGA design

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab01/

By checkoff, identify a design module, a testbench and pin constraints; distinguish simulation from synthesis and programming; modify one combinational function; and demonstrate all its input cases. No prior FPGA, Vivado, Apio or ECE 161 experience is assumed.

In the proposed 161 lab, a Pico program reads inputs and chooses an LED state. Here the configuration creates a circuit whose inputs continuously affect its output. No processor repeatedly executes this HDL assignment. Read START_HERE before class and confirm the selected simulator opens on your computer. Allow 30–45 minutes for setup and the predictions below; ask the TA for a prepared lab computer if setup is incomplete.

### Lab 02 — Bits and meaning

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab02/

Recognize the ranges 0–255 and −128–127; extend a bit pattern without changing its intended value; distinguish signed and unsigned comparisons; and repeat the source-to-board workflow independently. The Pico labs used binary values to control peripherals. In FPGA arithmetic, width and interpretation are part of the interface and must be specified explicitly.

Before class, spend 30 minutes on the prediction table and review your Lab 01 run commands. A completed 161 lab is not required. The short readiness rule is: for an eight-bit pattern with unsigned value u, its signed value is u when u<128, otherwise u−256.

### Lab 03 — Digital decisions

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab03/

Derive Boolean expressions from a written requirement, represent multiple outputs, use exhaustive testing, and trace a signal from switch to RTL port to LED. A Pico conditional selected actions in the proposed freshman lab. A combinational circuit continuously evaluates the specified relationship. Switches replace physical sensors today, so no sensor library or 161 experience is needed.

Spend 30–45 minutes filling the truth table and drawing a block diagram. Each input is active-high: 1 means the condition is true. Both outputs are active-high. There is no priority statement that suppresses one output when the other is true.

### Lab 04 — Equivalent logic: simplify and prove

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab04/

You will simplify two Boolean functions, demonstrate equivalence for all legal inputs, add a higher-priority requirement, and distinguish logical equivalence from physical timing. By checkoff you should be able to explain why fewer source operators do not necessarily imply fewer FPGA resources.

**161 refresher.** A Pico program can choose whether an indicator turns on. Here all input combinations describe a circuit that continuously computes its outputs. There is no polling loop, delay, or implicit execution order. The application is a small access controller: `grant` enables an action and `alert` requests attention. Both may be asserted for some ordinary inputs; do not invent an exclusion rule. Four switches represent control conditions, not real sensors. No freshman hardware experience is required.

Before class:

1. Review AND, OR, NOT, distributivity and absorption. Write the result of `x | ~x` and explain the result for binary inputs.
2. Mark which variable changes fastest when counting a four-bit word. Our ordering is **d c b a**, with `a` the least-significant bit.
3. Use algebra or two Karnaugh maps to simplify the supplied expressions. Keep intermediate steps; a final unexplained equation is insufficient.
4. Predict one input where fault must change the result. Record both output pairs before running the checker.

### Lab 05 — A hierarchical channel selector

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab05/

Build a circuit from three reusable ideas: priority, data selection and representation. You will specify no-request behavior, connect named ports correctly, cover a complete decoder table, and verify interactions rather than testing only isolated pieces.

**161 refresher.** A Pico application may select which sensor value to show. This FPGA circuit routes a value continuously. Requests can arrive together, so a priority rule resolves competition. The seven-segment display replaces an application-level display call with a binary-to-segment mapping. Display scanning is provided; neither an OLED nor previous display experience is needed.

Before class, list the winner for request masks 0000, 0001, 0010, 0101, 1010 and 1111. Distinguish a channel's **index** from the **value** stored on that channel. Write a block diagram with request encoder → index → data mux → decoder. Add the valid signal and explain how it determines no-request behavior. Predict which test catches two swapped data wires.

### Lab 06 — Eight-bit ALU and arithmetic flags

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab06/

Implement four useful ALU operations and distinguish an eight-bit result from the mathematical answer it represents. You will check arithmetic with a wider independent reference, define every flag for every operation, and use boundary values to reveal width and signedness mistakes.

**161 refresher.** Python usually lets integers grow. A Pico peripheral register or an FPGA signal has a fixed number of bits. Our circuit returns eight result bits even when the mathematical answer needs more. The same bit pattern can be interpreted as unsigned 0…255 or two's-complement signed −128…127. Neither interpretation changes the wires; the flag questions differ. No previous processor construction is assumed.

Before class:

1. Convert 00, 7F, 80 and FF to unsigned and signed decimal.
2. Predict the eight result bits for 127+1, 255+1, 0−1 and −128−1. Record both the full mathematical result and the encoded low byte.
3. Explain why unsigned carry and signed overflow need not agree.
4. Read the operation table below. Write one arithmetic and one logic test that produce zero. Give all expected flags before simulation.

### Lab 07 — State, reset, enable and input events

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab07/

Build a register that captures a switch value once per accepted button event. You will distinguish transparency from edge-triggered storage, specify reset/enable priority, detect an event from a sampled level, and verify held inputs and counter wraparound.

**161 refresher.** A Pico button callback hides several mechanisms. A physical button is asynchronous to the FPGA clock and can bounce. A synchronizer reduces the probability that metastability propagates into the design; a debouncer waits for a stable level; an edge detector turns a sampled low-to-high transition into one event. These are different functions. The supplied `button_conditioner` performs the first two. You implement the last function and the application state. No raw button or switch is used as a fabric clock.

Before class, draw a clock with five rising edges and a level that stays high for three of them. Predict the number of rising events. Then add an enable that is low at the first high sample and becomes high while the level remains high. Predict whether that should capture data under the contract below. Review nonblocking `<=` assignment: right-hand sides use values from before the edge, then state updates together. Read the supplied latch/flip-flop comparison and mark which block can change between clock edges.

### Lab 08 — Binary Simon: A Sequence-Game FSM

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab08/

Build a memory-game controller adapted from the instructor's Pico W Lab 3. The FPGA shows **1, 0, 1, 1**, with gaps, then accepts four response bits. A correct sequence wins; an incorrect or ambiguous response loses. Display timing and button conditioning are supplied.

You will distinguish state from events, implement a transition table, and verify held-button and reset behavior. Edit only `rtl/lab08_controller.sv`. Supplied `lab08_core` creates edge events from debounced levels; the board wrapper connects Basys 3. Use the board clock, never a button or delay loop.

### Lab 09 — Digital Night Lamp: Counters and PWM

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab09/

Design a pulse-width-modulation channel that makes an LED brighter when an eight-bit ambient-light sample becomes smaller. A real sensor and analog-to-digital converter are not needed: switches supply the digital sample. Your circuit must produce an exact fully-off state, an exact fully-on state, and updates that begin only at a PWM period boundary.

You will implement a counter, a bounded arithmetic mapping, a registered setting, and an output comparison. You will then verify pulse duration by counting high time slots instead of judging an LED by eye. Edit `rtl/lab09_core.sv`; the top-level clock-enable generator, switch sampling, and display are supplied.

### Lab 10 — Shift-Add Engine: Controller and Datapath

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab10/

Complete a multiplier that reuses one adder across eight cycles, following the XUP ASM controller/datapath approach. Two unsigned eight-bit operands produce a sixteen-bit unsigned result. Finish a controller and one datapath update, then verify arithmetic and timing independently.

Operand registers, shifts, iteration counter, and result storage are supplied. Edit `rtl/lab10_control.sv` for load/process timing and `rtl/lab10_accumulate.sv` for the accumulator's next value. Use multiplication (`*`) only in the **testbench reference**; the required DUT must use shift-add hardware.

### Lab 11 — Reliable Streams and Arithmetic Timing

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab11/

Complete one registered storage slot between a producer and a consumer. The producer offers an unsigned byte x; the supplied arithmetic block computes **3x+7**. The consumer may stop accepting data at any time. Your buffer must preserve every accepted item, its order, and its value, even when both sides act on the same edge.

You will edit only `rtl/lab11_buffer.sv`. The arithmetic, board adapter, and two separate timing specimens are complete. The second part is an experiment: compare an arithmetic chain with a pipelined version under the same implementation settings. You do not build a FIFO, cross clock domains, or design another processor in this meeting.

### Lab 12 — Instructions through a processor

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab12/

A Pico W runs software on a processor. Today, complete one decoder case inside a supplied processor and connect instructions to changes in registers, memory, and the program counter. Review the Lab 6 ALU and Lab 10 controller/datapath. The instruction table below supplies the background if you have not taken the proposed ECE 161 lab.

By checkoff, decode ADDI, identify its sources and destination, explain which controls permit state changes, verify the supplied program against a hand trace, and distinguish instruction results from implementation cycles.

**Tuesday bridge.** Monday introduces instruction semantics; decoder/datapath lectures follow Wednesday. Read the fields/sign-extension primer before lab. The TA opens with a 15–20 minute ADDI walkthrough. Use the package README to prepare the Windows/macOS simulator. The required instruction trace uses simulation and needs no assembler. An optional Basys 3 demonstration is included; simulation alone establishes no FPGA timing result.

### Lab 13 — Pipeline hazards and performance

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab13/

Lab 12 evaluates one instruction per active edge. A pipeline overlaps phases of different instructions while preserving architectural results. Complete one load-use interlock condition in a supplied five-stage processor and measure its cost. The decoder, forwarding, branch flush, and independent sequential reference are supplied.

By checkoff, explain a load-use hazard, distinguish encoded fields from actually used sources, show how a bubble prevents a stale operand, and calculate CPI under an explicit counting boundary.

The proposed ECE 161 concurrent-task exercise introduces a useful dependency: consumers wait for producers. Here that dependency exists between hardware stages. Review Lab 7 enable/hold, Lab 8 validity, Lab 11 handshakes, and Lab 12 instructions. The table below supplies the stage model.

**Tuesday bridge.** Monday introduces pipeline structure; forwarding and hazard lectures follow Wednesday and Friday. Read the timing primer before lab and complete the opening 15–20 minute walkthrough. The required pipeline comparison uses simulation and needs no assembler. An optional Basys 3 demonstration complements the trace.

### Lab 14 — Cache lookup and locality

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab14/

A fast arithmetic circuit is useful only when its data can arrive. Today you build the small combinational lookup inside a supplied read-only cache model and examine how address placement changes misses and service time. The experiment compares two caches with equal data capacity, so “more hits” cannot be explained simply by giving one design more storage.

By checkoff you should decompose a byte address into offset/index/tag, qualify a tag match with a valid bit, select the correct word and way, predict an exact access trace, and distinguish modeled memory timing from FPGA measurements. You do not implement replacement, refill, write-back or coherence today; those mechanisms are supplied or outside this read-only exercise.

In the proposed freshman course a software program repeatedly reads sensor values or arrays. Here you study where those values are stored and why access order matters. If you have not taken that lab, the trace table below supplies the entire workload. Review powers of two and Lab 5 multiplexers, Lab 7 valid state, and Lab 11 ready/valid handshakes. The required simulation needs no sensor, OLED, network or CPU compiler. The optional Basys 3 wrapper provides a physical demonstration of the cache model.

**Tuesday bridge.** Monday introduces memories and locality; cache mapping is taught Wednesday. Read the 15–20 minute mapping primer below before the meeting. The opening walkthrough derives one address. The required architecture comparison is simulation-centered; use the optional board demonstration to observe the same model after its lookup logic is complete.

### Lab 15 — EdgeDot-4 accelerator

Workbook: https://gustybear.github.io/docs/labs/ece260-spring2027/lab15/

After this lab, you should be able to choose exact signed widths, distinguish latency from initiation interval, explain why ready/valid transfers happen only on clock edges, and support a hardware tradeoff with functional and implementation evidence.

In the proposed ECE 161 course, programs run a loop on a fixed processor. Here, that loop becomes either a sequenced datapath or concurrent arithmetic. Earlier ECE 260 labs provide the ALU, register, FSM, button conditioning, and display foundations. Labs 12–14 distinguish instruction execution, overlap, and memory effects. This lab measures a fixed-function datapath; processor integration and software interfaces belong to later ECE 361 work.

Before the first Tuesday session, the instructor gives a 20-minute primer on resource sharing, sign extension, and transfer timing. It supplies the concepts needed before the later-week architecture lecture. Before the second session, review implementation reports and the difference between a clock constraint and achieved timing. A faster simulation response is not evidence of a faster routed circuit.

Cite the relevant course or workbook link. Do not request private instructor resources, passwords, API keys, student identifiers or other students' work. Refer unresolved policy questions to the teaching team.
