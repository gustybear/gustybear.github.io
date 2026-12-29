# Lab 07 — State, reset, enable and input events

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab07-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab07/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab07/report-template.md)

**Editable RTL templates:** [`rtl/lab07_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab07/rtl/lab07_core.sv)  
**Testbench:** [`sim/tb_lab07.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab07/sim/tb_lab07.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 7 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_07/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A program can remember a value and react to an event. A register remembers state on a clock edge; a physical button must become one clean event before it updates that state.

**Transfer checkpoint:** Distinguish a held input level from one press event, and explain what reset, enable and event priority mean when they coincide.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260 · February 23, 2027 · Basys 3 · 165-minute meeting**  
Preparation: 30–45 minutes; routine cleanup target: at most one hour. Edit `rtl/lab07_core.sv`. This lab includes its own working board infrastructure and does not depend on a previous submission. Follow Start Here for simulation, waveform viewing and board programming using the course open tools or Vivado alternative.

## 1. Purpose and preparation

Build a register that captures a switch value once per accepted button event. You will distinguish transparency from edge-triggered storage, specify reset/enable priority, detect an event from a sampled level, and verify held inputs and counter wraparound.

**161 refresher.** A Pico button callback hides several mechanisms. A physical button is asynchronous to the FPGA clock and can bounce. A synchronizer reduces the probability that metastability propagates into the design; a debouncer waits for a stable level; an edge detector turns a sampled low-to-high transition into one event. These are different functions. The supplied `button_conditioner` performs the first two. You implement the last function and the application state. No raw button or switch is used as a fabric clock.

Before class, draw a clock with five rising edges and a level that stays high for three of them. Predict the number of rising events. Then add an enable that is low at the first high sample and becomes high while the level remains high. Predict whether that should capture data under the contract below. Review nonblocking `<=` assignment: right-hand sides use values from before the edge, then state updates together. Read the supplied latch/flip-flop comparison and mark which block can change between clock edges.

## 2. Exact sequential contract

`lab07_core` inputs are `clk`, active-high synchronous `rst`, `enable`, conditioned `capture_level`, and `data[7:0]`. Outputs are `captured[7:0]`, `event_count[3:0]`, and `event_pulse`. Every state update occurs only on a rising edge of clk.

The design remembers the previously sampled capture level. A rising event at an edge means the current level is 1 and the remembered level is 0. The remembered level tracks on **every non-reset edge, including when enable=0**. This prevents a disabled held button from becoming a new event merely because enable later rises.

| Rising-edge condition | Required post-edge behavior |
| --- | --- |
| rst=1 | captured=0, event_count=0, event_pulse=0; previous-level history=0 |
| rst=0, rising event, enable=1 | captured=data; count increments modulo 16; pulse=1 |
| rst=0, rising event, enable=0 | captured/count hold; pulse=1 |
| rst=0, no rising event | captured/count hold; pulse=0 |

Reset has priority over all other conditions. It is synchronous: asserting it between rising edges must not immediately change state. `event_pulse` reports detection, including a disabled event; the count reports **accepted** events only. A high level held across several edges produces one pulse and at most one capture. A new event requires a sampled low level followed by a sampled high level. Four-bit count wraps from 15 to 0. Incrementing wraps; it does not saturate.

Reset explicitly clears level history. Therefore if capture_level remains high on the first non-reset edge, that edge is a fresh event. This choice is part of this lab's contract, not a universal button-interface rule. At the board boundary, the conditioner also resets, so its filtered level may take time to rise again for a physically held button.

Board clock is the supplied 100 MHz oscillator. SW7:0 supply data and SW8 is capture enable. Up button is conditioned capture; center requests reset through the supplied reset synchronizer. Its output reaches the core after three clock samples and also asserts at startup. LD7:0 show captured, LD11:8 count, LD12 event pulse, LD13 conditioned level, LD14 enable, LD15 reset. The display shows `C0DD`: one hex count digit, zero, then the captured byte. A one-clock pulse lasts 10 ns and is not reliably visible on an LED; use the waveform for pulse-width evidence. LD13 lets you observe the held level. Keep data switches stable before pressing capture; this exercise does not provide an atomic asynchronous multi-bit data-transfer protocol.

## 3. Observe, implement and test

**Opening primer, 20 minutes.** Run/read the supplied `lab07_storage_demo` in the testbench. Its latch follows d while gate is high and holds while gate is low. Its flip-flop samples d only at a rising edge. The intentionally inferred latch is for simulation comparison and is absent from the board hierarchy. Do not “repair” it into a flip-flop or copy its incomplete assignment into your core.

**Implementation, 75 minutes.** Run the starter; its legal zero-output behavior must fail. Add the remembered-level state and implement the sequential contract using the board clock. Treat event detection as an enable for capturing/counting, never as a generated clock. Ensure the history register updates even when captures are disabled. Use a clear reset branch, then set the next pulse every non-reset edge so it returns low after a single event. Use old history to determine the current event; updating history and then testing a blocking-assignment value would erase the transition you are trying to detect.

**Verification, 35 minutes.** The self-checking testbench first contrasts latch and flip-flop behavior, then checks reset, held input with changing data, successive events, disabled events, re-enable while held, high level after reset, every captured byte and repeated count wraparound. It also observes state after input changes but before the active edge, so an accidental asynchronous reset or transparent data path fails. Inputs change on falling edges; comparisons occur after rising-edge updates settle.

Add a named trace from your prelab covering disable → press → re-enable while held → release → press. Explain which edges generate pulses and which accept data. Temporarily put history updates inside `if(enable)` and find a counterexample. Restore the unconditional history update. Save a waveform including clk, rst, enable, capture_level, data, captured, count and pulse; annotate one detected-but-not-accepted event.

**Board/checkoff/recovery, 35 minutes.** Build/program the supplied top. Hold reset, enable capture, set a recognizable byte, release reset, then press up. Change the data while continuing to hold up; captured should remain stable. Release and press again to accept a new byte. Repeat with enable low, then re-enable while still holding up. Release before the next accepted press. Finally demonstrate the count's F→0 wrap. Count releases/presses deliberately; do not expect mechanical button timing to match nanosecond simulation timing.

## 4. Record the evidence

Fill predictions before simulation. The listed steps are consecutive after a completed reset. Each row represents one rising edge; unspecified reset is 0. Count and captured values start at zero.

| Edge | Enable | Level | Data hex | Predicted pulse | Predicted count | Predicted captured |
| ---: | ---: | ---: | --- | --- | --- | --- |
| 1 | 1 | 0 | 12 | | | |
| 2 | 1 | 1 | A5 | | | |
| 3 | 1 | 1 | 3C | | | |
| 4 | 0 | 0 | 00 | | | |
| 5 | 0 | 1 | EE | | | |
| 6 | 1 | 1 | DD | | | |
| 7 | 1 | 0 | 00 | | | |
| 8 | 1 | 1 | 5A | | | |

| Experiment | Observation and supporting trace |
| --- | --- |
| Latch changes while gate open, between clock edges | |
| Flip-flop changes only on rising edge | |
| Synchronous reset priority | |
| Held input with changing data | |
| Disabled event and later re-enable | |
| Counter transition F→0 | |
| Intentional history-gating bug | |
| Final checker and board results | |

Discuss: Why is debounce not a substitute for synchronization? Why must the remembered level update while enable is low? Why can a pulse be 1 while the accepted-event counter does not change? How does the specified reset behavior determine what happens when the level is high immediately afterward? Does a passing ideal RTL simulation establish a metastability failure rate? Explain the limit without inventing a hardware timing measurement.

## 5. Checkoff and submission

Show the passing checker, latch/flip-flop waveform, your added disabled-event case, the restored history bug and the board held-button demonstration. Each partner explains one edge using pre-edge state and post-edge values. Submit changed source, checker output, one annotated waveform, completed prediction table and 150–250 words on an observed failure and its cause. Identify your revision and document AI assistance with an independent test.

| Criterion | Points |
| --- | ---: |
| Correct reset/enable/event design and state explanation | 3 |
| Independent edge cases, wrap/reset evidence and bug diagnosis | 4 |
| Board capture/hold/disable demonstration | 2 |
| Clear explanation and reproducible submission | 1 |
| Total | 10 |

**Optional extension:** implement a stability-counter debouncer behind the supplied conditioner interface. Keep the two-stage synchronizer, define the exact stable-sample threshold, and test bounce patterns with reduced simulation parameters. Preserve the core event contract. Never move the pushbutton onto a clock port.

Conceptual inspiration: [AMD/XUP HDL Design using Vivado](https://www.amd.com/en/corporate/university-program/vivado/vivado-teaching-material/hdl-design.html), latches, flip-flops, registers and counters. The application, timing contract and implementation here are original.
