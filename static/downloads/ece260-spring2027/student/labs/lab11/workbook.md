# Lab 11 — Reliable Streams and Arithmetic Timing

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab11-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab11/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab11/report-template.md)

**Editable RTL templates:** [`rtl/lab11_buffer.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab11/rtl/lab11_buffer.sv)  
**Testbench:** [`sim/tb_lab11.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab11/sim/tb_lab11.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 12 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_12/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 5: Client–Server Communication](https://gustybear.github.io/docs/labs/picow/lab_05/) · [Pico W Lab 6: Internet and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A producer and consumer may run at different rates. A ready/valid buffer uses an edge-based transfer contract to preserve data when a consumer pauses.

**Transfer checkpoint:** State when a transfer is accepted, what must remain stable while waiting, and how latency differs from sustained throughput. This hardware protocol is an analogy, not an implementation of TCP or a network stack.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260; March 30, 2027; One 165-minute meeting; 10 points**

## The engineering task

Complete one registered storage slot between a producer and a consumer. The producer offers an unsigned byte x; the supplied arithmetic block computes **3x+7**. The consumer may stop accepting data at any time. Your buffer must preserve every accepted item, its order, and its value, even when both sides act on the same edge.

You will edit only `rtl/lab11_buffer.sv`. The arithmetic, board adapter, and two separate timing specimens are complete. The second part is an experiment: compare an arithmetic chain with a pipelined version under the same implementation settings. You do not build a FIFO, cross clock domains, or design another processor in this meeting.

## Connection to ECE 161, without a prerequisite

A Pico program may put a message in a queue while another task processes earlier work. In this circuit, there is exactly one slot and an explicit agreement about when data change owners. You do not need a network or the earlier multitasking lab. A useful analogy is a single tray: an arriving item can occupy an empty tray, or replace an item being removed at that same instant; it cannot overwrite an item still waiting.

A software function call can hide waiting and storage. Here `valid`, `ready`, and the rising clock edge expose that behavior. Both sides use the same clock. A ready/valid interface by itself does not solve asynchronous clock-domain crossing.

## Preparation — 30–45 minutes

1. Read the common **Start Here** tool route. Review a register's enable and synchronous reset behavior.
2. Compute 3x+7 for x=0, 5, 128, and 255. Explain why the output needs ten bits.
3. For an empty/full tray, list what happens when no item arrives, an item arrives, an item leaves, or arrival and departure coincide.
4. Predict whether an empty slot can accept an item while the consumer is not ready. Explain why a stalled producer must keep its offered data unchanged.

## Exact interface contract

| Signal | Meaning |
| --- | --- |
| `in_valid`, `in_data[7:0]` | Producer offers a byte; valid and data remain stable until acceptance |
| `in_ready` | Buffer can accept the offered byte on the next rising edge |
| `out_valid`, `out_data[9:0]` | Buffer holds a transformed result for the consumer |
| `out_ready` | Consumer can accept the result on the next rising edge |
| `rst` | Synchronous active-high reset, cancelling stored work |

A transfer occurs **only** on a rising edge with reset inactive and that interface's valid and ready both high immediately before the edge. A valid signal alone is not a transfer. Reset masks `in_ready` and `out_valid` low, clears the occupied flag and stored data at the edge, and discards any unconsumed item. There is no stale result after reset.

Let `full` describe whether the slot currently contains an item. The interface equations are `out_valid = !rst && full` and `in_ready = !rst && (!full || out_ready)`. These equations permit removal and replacement on one edge. Derive the register-update conditions rather than treating the equations as a substitute for a state table.

| Before the edge | Event at the edge | After the edge |
| --- | --- | --- |
| Empty | No input accepted | Empty |
| Empty | Input accepted, regardless of consumer readiness | Full with transformed input |
| Full | Consumer not ready | Hold old value; reject a new input |
| Full | Output accepted, no input accepted | Empty |
| Full | Output and input accepted | Full with new transformed input |

The slot is **registered**, with no combinational bypass from the input to output. With an empty buffer, a newly offered value cannot be consumed on that same edge: `out_valid` was low before it. The stored value becomes visible just after the acceptance edge; its earliest output transfer is the following rising edge. When full and stalled, output valid and data must remain unchanged. Output data when invalid is not a transaction and need not be cleared on ordinary removal. The supplied reset contract does clear it.

The arithmetic is unsigned and exact: 3×255+7=772, which fits ten bits. The student buffer receives the already transformed ten-bit value from `lab11_core`; it should not repeat or alter the arithmetic.

## In-lab procedure

1. **Contract walkthrough — 20 minutes.** Run `tb_lab11`. The unmodified template cannot accept data and must fail. Draw a trace with one accepted item, three stalled edges, and simultaneous removal/replacement. Mark input and output transfers separately.
2. **Complete the slot — 45 minutes.** Implement readiness and occupied/data updates. Use a single clocked storage process. Ensure replacement wins over clearing when removal and arrival coincide. Keep reset priority and avoid a combinational data path around the register.
3. **Verify with a queue — 35 minutes.** Run the supplied testbench. Its reference queue records only accepted inputs, computes expected values using integer arithmetic, and removes only accepted outputs. It checks every possible input byte in a continuous stream plus deterministic randomized backpressure. Inspect the first failure before changing code.
4. **Add a stall pattern — 10 minutes.** Add a producer that offers 5, 9, and 128 in order while the consumer alternates a long stall with one-cycle openings. Hold each offer until acceptance. Predict outputs 22, 34, and 391, and show their order. Do not remove existing checks.
5. **Compare supplied timing specimens — 30 minutes.** Run both arithmetic variants, then build the matched tops separately as described below. Record real reports and clock assumptions. Their arithmetic correctness and valid timing are also checked by `tb_lab11`.
6. **Board check and recovery — 25 minutes.** Demonstrate the stalled-output experiment and explain a transfer from your waveform. Use any remaining time for an earlier tool skill that needs practice.

## The two supplied arithmetic specimens

These are separate from the 3x+7 buffer exercise. Both compute the exact ten-bit unsigned sum **a+b+c+d**, with each operand eight bits. Each has input registers and a valid path; there is no output backpressure. Every edge with input valid and reset inactive accepts an item, including back-to-back items.

| Specimen | Module / board top | First output-valid after acceptance E0 | Initiation interval |
| --- | --- | --- | --- |
| Registered arithmetic chain | `lab11_arith_chain` / `lab11_chain_top` | E1: one clock period | One clock period |
| Two-level registered pipeline | `lab11_arith_pipe` / `lab11_pipe_top` | E2: two clock periods | One clock period |

The chain has an input-register stage followed by a registered three-add expression. The pipelined variant adds pairs into intermediate registers before its final registered addition. The displayed cycle counts are exact RTL contracts. They do **not** guarantee a smaller or faster physical implementation. Synthesis can restructure the combinational expression; placement, routing, control fanout, and FPGA arithmetic resources affect the result.

From the student-package root, use `python scripts/export_project.py --lab 11 --top lab11_chain_top` and the corresponding command with `lab11_pipe_top`. Follow the common guide to build each exported project. Preserve the first top's report before exporting/building the second if they share an output directory. On an Apio installation, the common route uses `apio build`; on the optional Vivado route, use the same part and clock constraint for both. Do not compare reports from different devices or tool settings.

Use a 100 MHz clock target for both, retaining the common constraints. Report the actual tool's timing slack or clock-limit result with its name and units. If no timing result is available, report it as unavailable; do not replace it with a fabricated measurement. At a met 100 MHz clock, first-valid latency is nominally 10 ns versus 20 ns, but both can accept one item each 10 ns. This illustrates latency versus throughput. Do not infer maximum operating frequency from functional simulation.

The timing tops use runtime-loadable operand registers so constants do not eliminate the arithmetic. Optional board operation: SW9:8 select operand a/b/c/d, SW7:0 select its value, and the up button loads it. The left button launches one sum; SW15 enables continuous valid inputs. The display shows the last result; LED15 identifies the pipelined top. These controls are supplied and are not another required design task.

## Required buffer board demonstration

Build/program the normal `lab11_top`. Center resets. SW7:0 set an input byte; up submits it. SW15 controls downstream readiness. LED0 shows output valid, LED1 input ready, LED2 a pending request in the **supplied producer adapter**, and LED3 a sticky adapter-overflow warning. LED11:4 count consumed outputs; LED15 shows synchronized downstream readiness. The display shows the last stored transformed value in hex, even when invalid.

Set SW15=0 and submit x=5. The buffer holds 22, displayed as 0016, with output valid high. Submit x=9: the adapter holds that offer because the core is full. Turn SW15 on. The old result leaves and the new one replaces it at the same core edge, then drains on the following edge. The core still contains only one slot; the adapter has its own pending input register. Do not submit a third item before the adapter is free; if you do, it intentionally records overflow and drops that button request. This is a board-adapter limit, not permission for the assessed core to lose accepted data.

## Results, questions, and assessment

| Evidence | Prediction / required property | Observed result |
| --- | --- | --- |
| Empty capture while output stalled | Accept one input and hold its result | |
| Full slot under backpressure | No overwrite or change | |
| Simultaneous pop/push | Old item consumed; new item retained | |
| All 256 byte values | Results 7 through 772, correct order | |
| Reset with a full slot | Item cancelled, no stale output | |
| Added 5,9,128 stall test | 22,34,391 in order | |
| Chain / pipeline functional latency | 1 / 2 periods to first valid | |
| Chain / pipeline initiation interval | 1 / 1 periods | |
| Resource counts and timing, same settings | Record tool outputs; no assumed winner | |

Submit the buffer, added test, complete checker output, a transfer waveform, both actual implementation reports or a clearly stated tool limitation, and 150–250 words. Explain why ready may be high on a full slot, why input changes while stalled would violate the producer contract, and why additional pipeline latency can coexist with unchanged initiation interval. Record any AI suggestion and independent evidence used to assess it.

| Assessment | Points |
| --- | ---: |
| State/update derivation and correct storage implementation | 3 |
| Scoreboard tests, independent addition, and timing interpretation | 4 |
| Board demonstration and reproducible arithmetic experiment | 2 |
| Explanation and source/report reproducibility | 1 |

**Optional extension:** a two-entry FIFO, with a newly specified full/empty boundary contract. A multi-clock crossing requires additional design beyond this lab's ready/valid interface and is not an informal wiring change.
