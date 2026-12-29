# Lab 15: EdgeDot-4 accelerator

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab15-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab15/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab15/report-template.md)

**Editable RTL templates:** [`rtl/lab15_serial.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab15/rtl/lab15_serial.sv) · [`rtl/lab15_parallel.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab15/rtl/lab15_parallel.sv)  
**Testbench:** [`sim/tb_lab15.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab15/sim/tb_lab15.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 16 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_16/) · [Week 17 integration](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_17/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 6: Internet and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A software loop forms a dot product on one processor. Here the same arithmetic contract becomes either a reused serial datapath or parallel arithmetic hardware.

**Transfer checkpoint:** Compare identical vectors and exact signed results before measuring latency, initiation interval and resource use; explain which measurements describe the kernel and which describe the human-operated board wrapper.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027. Two meetings: Tuesday, April 27 and Tuesday, May 4, 20 points. Work in your assigned pair; each student must explain the arithmetic and a transaction waveform. Submit one measured comparison and your own reflection.

Build two circuits that calculate the same four-term signed dot product. One reuses a multiplier over four clocks; the other evaluates four products in parallel. Complete three bounded expressions, prove the interface under backpressure, load new vectors on Basys 3 at run time, and compare separately built implementations. This final lab joins arithmetic, state machines, registers, interfaces, and architecture measurement.

## Outcomes and course bridge

After this lab, you should be able to choose exact signed widths, distinguish latency from initiation interval, explain why ready/valid transfers happen only on clock edges, and support a hardware tradeoff with functional and implementation evidence.

In the proposed ECE 161 course, programs run a loop on a fixed processor. Here, that loop becomes either a sequenced datapath or concurrent arithmetic. Earlier ECE 260 labs provide the ALU, register, FSM, button conditioning, and display foundations. Labs 12–14 distinguish instruction execution, overlap, and memory effects. This lab measures a fixed-function datapath; processor integration and software interfaces belong to later ECE 361 work.

Before the first Tuesday session, the instructor gives a 20-minute primer on resource sharing, sign extension, and transfer timing. It supplies the concepts needed before the later-week architecture lecture. Before the second session, review implementation reports and the difference between a clock constraint and achieved timing. A faster simulation response is not evidence of a faster routed circuit.

## Files and bounded edits

| File | Responsibility |
|---|---|
| `rtl/lab15_serial.sv` | Complete L15A: index advance and sign-extended accumulation. Keep the supplied FSM and handshake. |
| `rtl/lab15_parallel.sv` | Complete L15B: combine the two signed pair sums at the correct width. |
| `rtl/lab15_top.sv` | Supplied runtime loader, snapshots, display, and three board tops. Read it; do not rewrite it. |
| `sim/tb_lab15.sv` | Independent arithmetic scoreboard, directed cases, stalls, throughput, and reset checks. |

The initial expressions compile but deliberately compute incorrect results. A failing starter test is expected. Edit only the TODO expressions; do not relax the checker. From the student package directory, run `python scripts/run_lab.py --lab 15`; add `--waves` for a waveform or `--apio` when using Apio's bundled tools. Follow the package README for installation. No C compiler, external model, processor program, or network service is required.

## Exact arithmetic and transaction contract

The input ports each contain four bytes: element 0 occupies bits 7:0, element 1 bits 15:8, element 2 bits 23:16, and element 3 bits 31:24. Each byte represents a signed two's-complement integer from −128 to 127. Compute `result = a0*b0 + a1*b1 + a2*b2 + a3*b3` exactly, without saturation or truncation.

A product needs 16 signed bits. A sum of two products needs 17 signed bits. The four-term result needs 18 signed bits: its attainable range is −65024 through +65536. In particular, four copies of −128 times −128 produce +65536, which does not fit in signed 17 bits. Sign extension must occur before addition. Assigning an already truncated sum to a wider register cannot recover the lost bit.

An input transfers on a rising edge when both `in_valid` and `in_ready` are high before that edge. The source holds the entire vector and `in_valid` stable until acceptance. An output transfers on a rising edge when `out_valid` and `out_ready` are both high before that edge. While valid is high and ready is low, both valid and the result remain stable. Each engine retains at most one accepted but unconsumed vector; the parallel engine can consume and replace that vector on one edge. Reset cancels outstanding work and clears output validity.

Label the input-acceptance edge E0. Observe registered outputs just after each edge, after nonblocking assignments settle. Latency here means edge intervals from E0 to the first post-edge valid result. Initiation interval (II) means edge intervals between successive input acceptances under continuously available input and ready output.

| Engine | First valid result | Earliest output transfer | Steady input II |
|---|---|---|---|
| Serial | After E4: products accumulate at E1, E2, E3, E4 | E5 | 6 clocks: next acceptance E6 |
| Parallel | After E0: combinational arithmetic is captured on acceptance | E1 | 1 clock with simultaneous consume and replace |

Parallel latency zero in this convention means the arithmetic is before the accepting register. It does not mean zero propagation delay. Its multiply/add path must settle before E0 and satisfy setup timing. Output backpressure can delay consumption arbitrarily; it does not change when a completed result first becomes valid. The serial engine intentionally has a separate HOLD and IDLE transition, so it does not accept a replacement on its output-consumption edge.

## Prelab predictions

Write each decimal element as an 8-bit hexadecimal byte. Pack the vectors with element 3 on the left and element 0 on the right. Predict every product and the final signed 18-bit result. Do this before running the testbench.

| Case | A elements, order 0 to 3 | B elements, order 0 to 3 | Predicted sum |
|---|---|---|---|
| Zero | 0, 0, 0, 0 | 127, −128, 1, −1 | |
| Positive extreme | −128, −128, −128, −128 | −128, −128, −128, −128 | |
| Negative extreme | −128, −128, −128, −128 | 127, 127, 127, 127 | |
| Mixed signs | 2, −4, 1, 3 | −3, 5, 1, 2 | |
| Last term only | 0, 0, 0, 7 | 0, 0, 0, −3 | |

Draw E0 through E6 for the serial engine with output ready continuously high. Mark acceptance, each index, each partial sum, first validity, and transfer. Then draw a parallel engine whose output is held for three clocks. Identify which input signal changes would violate the contract during those stalled clocks.

## Meeting 1: arithmetic and protocol

1. **Establish the baseline, 20 minutes.** Commit the starter and run its test. Record the first failure and explain why syntactically legal HDL can implement the wrong circuit. Read the independent scoreboard; locate the signed-byte conversion and confirm it does not copy the DUT's reduction tree.

2. **Complete the serial datapath, 35 minutes.** Implement index advance and accumulation. Explain the width of the product and its extension. At index 3, the supplied control stores the updated sum, including the fourth product. Trace the last-term-only case; it catches an implementation that returns the old accumulator. Keep the supplied state transitions and output holding behavior.

3. **Complete the parallel datapath, 25 minutes.** Combine both 17-bit pair sums as an 18-bit signed value. Check the positive and negative extreme cases before interpreting any performance result. Trace one product with a negative operand and identify every sign-extension bit.

4. **Verify the transfer contract, 40 minutes.** Run the entire testbench. Inspect one always-ready sequence, a prolonged output stall, and the reset scenario. The checker tests 6 initial vectors per engine, 16 further vectors under stalled output, cancellation of active work, and a new transaction after reset. It checks ordering, stable output, no duplication, and at most one outstanding vector. Record measured acceptance edges and first-valid edges, not only the final PASS line.

5. **Prepare independent evidence, 25 minutes.** Add two directed vectors to a copy of the test or document a manual waveform experiment: one cancellation case whose four nonzero products sum to zero, and one case of your choice. State which plausible bug each would detect. Commit the passing RTL and your evidence. End the meeting with a partner explanation of why an 18-bit output alone is insufficient if an intermediate expression is too narrow.

## Meeting 2: runtime board experiment

The shared wrapper captures all eight staged bytes at launch, so later switch changes cannot alter an accepted vector. The staging registers remain editable while computation or a held response is active. Loading has priority over launch if both button pulses coincide. A second launch is ignored while busy. Reset clears staging, captured operands, arithmetic state, display state, and validity.

| Control | Action |
|---|---|
| SW7:0 | Signed byte value, entered as hexadecimal or two's complement |
| SW9:8 | Element index 0, 1, 2, or 3 |
| SW10 | Select A when 0, B when 1 |
| SW11 | Select serial when 0, parallel when 1, for the interactive top only |
| Center, BTN0 | Reset |
| Up, BTN1 | Load selected staged byte |
| Left, BTN2 | Launch a snapshot if idle |
| Right, BTN3 | Consume the held result; a press before validity has no effect |
| Down, BTN4 | Cycle display pages 0 through 3 |

Display page 0 shows the selected staged byte sign-extended to 16 bits. Page 1 shows the result's low 16 bits. Page 2 shows bits 17:16 as a value 0–3. Page 3 shows measured validity latency. Combine pages 1 and 2 to interpret the complete signed 18-bit result: +65536 displays low 0000 and upper 0001. The display retains the last captured result until another result arrives or reset occurs.

LED7:0 show the selected staged byte; LED9:8 show its index; LED10 selects A/B; LED11 is busy; LED12 is output valid; LED13 identifies the selected engine; LED14 indicates a pending input; LED15 is the saved result's sign. A computation may finish too quickly to see transitions by eye; the held result and recorded latency remain observable.

6. **Load and demonstrate, 40 minutes.** Export `python scripts/export_project.py --lab 15`, then follow its generated project instructions for simulation, build, timing inspection, and upload. Use the interactive `lab15_top`. Load all eight bytes of the mixed-sign vector, launch serial, and verify the full result and latency pages. Repeat in parallel. Hold each output without pressing consume; show that the result stays unchanged. Edit staging while busy and show that the held result still corresponds to the earlier snapshot. Consume, launch the new vector, then demonstrate reset cancellation.

7. **Build a controlled comparison, 45 minutes.** Export two separate projects with `python scripts/export_project.py --lab 15 --top lab15_serial_top` and the same command with `lab15_parallel_top`. Each fixed top elaborates one kernel and the same loader/display; SW11 is ignored. Build both using identical tool version, device, clock constraint, and optimization settings. Record LUT, flip-flop, and DSP counts and the timing result. Do not compare resources using the interactive top, which contains both kernels. Note that wrapper registers contribute overhead; report whole-design counts and identify kernel-only counts separately only if the tool supplies them.

8. **Interpret the evidence, 40 minutes.** Fill the results table. If either build fails timing, record that result and avoid claiming operation at the requested frequency. For a timing-closed clock frequency f, the ideal kernel input rate is f/II; human button entry and output consumption are much slower. Do not infer DSP use from the number of multiplication expressions: synthesis mapping decides the implementation. Explain why the serial engine may trade lower arithmetic resources for more clocks and why the parallel arithmetic path can be longer.

## Results and explanation

| Measurement | Serial-only | Parallel-only |
|---|---|---|
| Extreme-case signed results | | |
| Measured validity latency, clocks | | |
| Measured always-ready II, clocks | | |
| LUTs, flip-flops, DSPs from reports | | |
| Clock constraint and achieved timing | | |
| Ideal input rate at a validated clock | | |
| Tool version and report filenames | | |

Answer in complete sentences: Why can the parallel engine replace a consumed result on the same edge? Why does output stalling reduce throughput without changing arithmetic? Which test catches an unsigned multiplication error, a missing fourth product, and a result that changes while stalled? How would a processor deliver operands and retrieve results without a human loader? Name one addition that belongs in a later processor-interface lab and identify which contract it must preserve.

## Checkoff, submission, and rubric

Show passing simulation, one extreme signed waveform, stable output during a stall, a runtime-loaded board vector, and two separate implementation reports. Submit the two edited RTL files, test log, annotated waveforms, completed tables, report excerpts, Git commits, and an individual explanation of one failed attempt. If board or build access is unavailable, label the missing measurement and submit reproducible simulation evidence; do not invent resource or timing numbers. The package's supplied code has simulation checks and board elaboration checks; these do not establish routed timing or a physical board demonstration.

| Evidence | Points |
|---|---|
| Exact signed arithmetic and explained bounded RTL edits | 6 |
| Correct protocol, corner cases, waveform evidence, and runtime demonstration | 8 |
| Controlled implementation comparison and honest interpretation | 4 |
| Reproducible submission and individual explanation | 2 |

## Runtime checkoff record

Use both engines with the same vectors. Fill the expected result before programming the board; identify output pages as hexadecimal. A screenshot or photograph should identify the loaded vector and the selected display page. If this is completed in simulation because hardware is unavailable, label the evidence accordingly.

| Experiment | Expected invariant | Observed evidence |
|---|---|---|
| All four pairs −128 × −128 | Full signed result +65536; low page 0000, upper page 0001 | |
| Mixed-sign vector | Full signed result −19 for either engine | |
| Change staging while output is held | Current result and valid status remain unchanged | |
| Consume, then launch modified staging | Next result uses the new snapshot exactly once | |
| Reset with outstanding work | Busy and valid clear; canceled result never returns | |

Record the source revision used for each build and the tool version. Explain one mismatch between a prediction and observation, or one deliberate mutation caught by your checker. Each partner signs off on a different transaction waveform and explains where data is stored while the consumer stalls.
