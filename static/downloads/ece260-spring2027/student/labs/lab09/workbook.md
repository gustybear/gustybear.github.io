# Lab 09 — Digital Night Lamp: Counters and PWM

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab09-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab09/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab09/report-template.md)

**Editable RTL templates:** [`rtl/lab09_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab09/rtl/lab09_core.sv)  
**Testbench:** [`sim/tb_lab09.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab09/sim/tb_lab09.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 9 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_09/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 2: Circuits](https://gustybear.github.io/docs/labs/picow/lab_02/) · [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

A Pico can use a peripheral to control an LED. Here a counter and comparison create the pulse-width modulation mechanism itself, using switches in place of a sensor.

**Transfer checkpoint:** Relate a digital duty ratio to observed brightness while keeping numeric sample value, threshold and PWM period distinct.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260; March 9, 2027; One 165-minute meeting; 10 points**

## The engineering task

Design a pulse-width-modulation channel that makes an LED brighter when an eight-bit ambient-light sample becomes smaller. A real sensor and analog-to-digital converter are not needed: switches supply the digital sample. Your circuit must produce an exact fully-off state, an exact fully-on state, and updates that begin only at a PWM period boundary.

You will implement a counter, a bounded arithmetic mapping, a registered setting, and an output comparison. You will then verify pulse duration by counting high time slots instead of judging an LED by eye. Edit `rtl/lab09_core.sv`; the top-level clock-enable generator, switch sampling, and display are supplied.

## Connection to ECE 161, without a prerequisite

The Pico night-lamp activity reads an ADC and calls a PWM library. This lab implements the digital mechanism behind that call. The input is a number representing brightness, not an analog voltage. A small number means dark; a large number means bright. If you did not take the freshman lab, imagine a lamp with a light meter: covering the meter should brighten the lamp. Do not connect an analog voltage or a 5 V signal to an FPGA pin.

An LED responds to a rapidly repeated on/off pattern. This lab assesses the digital fraction of high time; perceived brightness need not be linear in that fraction. No assumption about the eye or sensor calibration is needed to prove the circuit correct.

## Preparation — 30–45 minutes

1. Review the common **Start Here** simulation and board-build route. Draw the behavior of an enabled counter when its enable is 1, 0, 0, 1.
2. Compute the time for 256 slots if each slot lasts 1 microsecond. Compute the PWM frequency.
3. Explain why an eight-bit register cannot store the integer 256. Predict what goes wrong if a fully-on count is truncated to eight bits.
4. Complete the expected-duty column below for brightness 255, 127, 128, 1, and 0. Draw one 50%-duty period.

## Exact numeric and timing contract

| Signal | Meaning |
| --- | --- |
| `clk` | The only clock; 100 MHz on Basys 3 |
| `rst` | Synchronous active-high reset; takes priority over `ce` |
| `ce` | One-clock slot-advance enable |
| `brightness[7:0]` | Unsigned ambient sample, 0 darkest and 255 brightest |
| `phase[7:0]` | Current PWM slot, 0 through 255 |
| `active_duty[8:0]` | Number of high slots in the current 256-slot period |
| `pwm` | High for the first `active_duty` slots, then low |

First compute `darkness = 255 − brightness`. Convert darkness to the requested duty count as follows: darkness 255 maps to **256**; all other darkness values map to the same unsigned number. This deliberately simple endpoint rule produces counts 0 through 254 and 256; a count of 255 is not selected by this particular mapping. Do not silently replace the mapping with a different interpolation.

| Brightness | Darkness | High slots / period | Duty fraction |
| ---: | ---: | ---: | ---: |
| 255 | 0 | 0 | 0% |
| 254 | 1 | 1 | 1/256 |
| 128 | 127 | 127 | 127/256 |
| 127 | 128 | 128 | 50% |
| 1 | 254 | 254 | 254/256 |
| 0 | 255 | 256 | 100% |

On reset, set phase to 255 and active duty to zero, making the LED off. On the **first enabled edge after reset**, phase wraps to zero and samples the requested duty. Subsequent enabled edges advance phase by one. Every 255→0 transition samples the current request for the new period. All other edges retain active duty. If `ce=0`, phase and active duty hold even if the input changes. Reset overrides both.

After an enabled edge, the output corresponds to the new phase and active duty. Phase zero is the first slot of a period. Output must be low for all 256 slots when duty is zero, and high for all 256 slots when duty is 256. At duty 128, slots 0–127 are high and slots 128–255 are low. A setting changed in slot 50 cannot shorten or lengthen that current period; it takes effect at the next boundary.

The board wrapper generates a slot enable every 100 clock edges: 100 MHz / 100 = 1 MHz. Thus the ordinary board period is **256 microseconds**, or **3906.25 Hz**. Simulation advances slots on selected clock edges so it finishes quickly; the same core logic is used. A paused enable stretches a slot in wall-clock time and therefore also stretches that test period.

## In-lab procedure

1. **Inspect the baseline — 15 minutes.** Run `tb_lab09` unmodified. Its initial phase-advance check fails because the student template deliberately holds phase. Read the error and find the corresponding contract sentence.
2. **Plan widths and boundaries — 15 minutes.** Sketch the phase register, duty register, mapping, and comparison. Mark the register widths and the enable on each update. Identify the single condition under which active duty may change.
3. **Implement — 45 minutes.** Complete the marked mapping, phase, duty, and output sections. Keep the supplied reset values. A counter increment is one event per `ce`, not one event per arbitrary software delay. Do not create a derived clock.
4. **Count and inspect — 35 minutes.** Run the suite. Inspect an intermediate-duty waveform and a mid-period input change. Report high-slot count and total-slot count. A successful board LED demonstration does not replace these checks.
5. **Add a boundary test — 15 minutes.** Add brightness=64, with an independently calculated expectation of 191 high slots. Also add a change just before or just after a wrap and explain which period must use it. Record the sample's clock-edge placement.
6. **Build and demonstrate — 25 minutes.** Use the selected common tool route and top `lab09_top`. Demonstrate darkest, brightest, and intermediate settings. Reserve the remaining meeting time for review and recovery.

## Board procedure and interpretation

Center button resets the design. Switches SW7:0 supply brightness as an unsigned byte; SW15:8 and the other buttons are unused. LED0 is the PWM-driven lamp. LED8:1 show the sampled brightness byte; LED9 indicates active duty 256. LED15:10 expose upper phase bits but may appear continuously lit or blurred because they switch quickly. The seven-segment display shows active duty in hexadecimal: `0000` is off, `0080` is half on, and `0100` is fully on.

Set SW7:0 to FF, press and release reset, and confirm LED0 stays off. Set them to 00 and confirm it stays on after the next period boundary. Try 7F and 80. Their duty fractions differ by only one slot, so you may not see a brightness difference; the testbench must distinguish them numerically.

The wrapper samples switches through registers to reduce metastability exposure. It does not implement an atomic multibit transfer protocol. Set a desired switch pattern and leave it stable; transient intermediate patterns while flipping several switches are acceptable for this demonstration. The core contract and simulator use synchronous samples. A real sensor interface would need its own validity and clock-domain contract.

## Results to submit

| Case | Expected high slots / 256 | Observed count | Waveform or board evidence |
| --- | ---: | ---: | --- |
| Brightness FF | 0 | | |
| Brightness 00 | 256 | | |
| Brightness 7F | 128 | | |
| Brightness 80 | 127 | | |
| Brightness FE | 1 | | |
| Mid-period change from 7F to 00 | Current period 128; next 256 | | |
| Nine clocks with CE=0 | Phase and duty unchanged | | |
| Your brightness 40 test | 191 | | |
| Your just-before/after-wrap test | State your prediction | | |

Submit core changes, your test additions, complete checker output, one annotated waveform, and a 150–250-word explanation. Record a source revision. Do not invent oscilloscope measurements if you used only simulation; label counted simulation slots and observed LED behavior separately.

## Questions, checkoff, and rubric

Explain: (1) Why do phase and duty require different widths? (2) Why does latching duty only at wrap prevent a partially old/partially new pulse? (3) What changes when `ce` pauses: duty fraction in slots, period in seconds, or both? (4) Why can two visibly similar LED settings still be digitally different? Identify one AI suggestion, if used, and the independent check that accepted or rejected it.

At checkoff, show the exact endpoints, a failing test caused by an intentionally early duty update, and the corrected waveform. Explain where the 3906.25 Hz value comes from.

| Assessment | Points |
| --- | ---: |
| Width plan, mapping, and correct registered implementation | 3 |
| Existing checks, independent addition, and counted evidence | 4 |
| Board demonstration or approved reproducible fallback | 2 |
| Explanation and reproducible source revision | 1 |

**Optional extension:** implement three RGB channels, or a documented nonlinear brightness table. Reuse the core timing contract and verify every new endpoint. A supplied serial-interface demonstration may show how an external controller updates settings, but designing an SPI controller is not part of this required meeting.

**Adaptation note:** the application is derived from the instructor's Pico W night-lamp and RGB exercises. The digital period-boundary and endpoint contract is specific to this FPGA laboratory.
