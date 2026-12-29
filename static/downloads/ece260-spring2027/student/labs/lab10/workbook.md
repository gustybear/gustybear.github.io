# Lab 10 — Shift-Add Engine: Controller and Datapath

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab10-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab10/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab10/report-template.md)

**Editable RTL templates:** [`rtl/lab10_control.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab10/rtl/lab10_control.sv) · [`rtl/lab10_accumulate.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab10/rtl/lab10_accumulate.sv)  
**Testbench:** [`sim/tb_lab10.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab10/sim/tb_lab10.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 11 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_11/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A software loop repeatedly updates an accumulator. Here an FSM schedules an explicit shift-add datapath over several clock edges.

**Transfer checkpoint:** Identify the loop state, stored operands and completion event; explain why one accepted request must not be overwritten by a second request.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260; March 23, 2027; One 165-minute meeting; 10 points**

## The engineering task

Complete a multiplier that reuses one adder across eight cycles, following the XUP ASM controller/datapath approach. Two unsigned eight-bit operands produce a sixteen-bit unsigned result. Finish a controller and one datapath update, then verify arithmetic and timing independently.

Operand registers, shifts, iteration counter, and result storage are supplied. Edit `rtl/lab10_control.sv` for load/process timing and `rtl/lab10_accumulate.sv` for the accumulator's next value. Use multiplication (`*`) only in the **testbench reference**; the required DUT must use shift-add hardware.

## Connection to ECE 161, without a prerequisite

Pico Lab 6 compares addition and shift-based multiplication. Here storage and timing are explicit. For 13×11, multiplier 00001011 selects 13, 26, and 104; their sum is 143. No earlier freshman lab or Pico is required; the worked trace supplies the algorithm.

Each iteration uses the **current** least-significant multiplier bit, then shifts multiplicand left and multiplier right. Register updates occur together: nonblocking assignments use old register values, not a newly shifted value from the same edge.

## Preparation — 30–45 minutes

1. Review the common **Start Here** simulation/build route and the difference between combinational next-value logic and a clocked register update.
2. Calculate the largest unsigned 8×8 product. Determine the minimum result width.
3. Complete the trace for 5×6 on paper using the same columns as the worked example.
4. Draw two controller states, IDLE and RUN. Mark the start-acceptance condition and the transition after the eighth iteration. Predict whether start on the final busy edge is accepted.

## Exact functional and cycle contract

| Signal | Contract |
| --- | --- |
| `a[7:0]`, `b[7:0]` | Unsigned operands, captured on an accepted start |
| `start` | A level request, accepted only when IDLE and reset is inactive |
| `busy` | High while the engine is in RUN |
| `done` | One-clock pulse when the result becomes available |
| `product[15:0]` | Holds the last completed result until another completion or reset |
| `iteration[3:0]` | Zero on acceptance, then 1–8 after successive processing edges |
| `rst` | Synchronous active-high reset; cancels work and clears result/status |

Let **E0** be the rising edge accepting start. It captures operands, clears the accumulator, sets iteration=0, and enters RUN without processing. E1 through E8 perform eight iterations. After E8, product is valid, done=1, busy=0, and iteration=8. On E9, done returns to zero and a new start may be accepted.

A start sampled while RUN is ignored, including one on E8: the pre-edge state is still busy. There is no request queue. If start remains high through E9, it is accepted there as a **new** transaction. The physical board wrapper converts an up-button press into one pulse, so holding the physical button does not repeatedly request work.

External operands may change after E0 without affecting the accepted operation. Product must retain its previous completed value during the new calculation; partial sums are not exposed as results. Reset has priority over start and processing, clears all registers, and prevents a later stale done pulse. All DUT registers use `clk`; no new clocks or simulation delays belong in the implementation.

The required latency is **eight clock periods from E0 to E8**, which is 80 ns at 100 MHz if the design meets that clock constraint. The earliest next acceptance is E9, so minimum initiation interval is nine clock periods. Do not confuse latency with iteration index or with the slower human button rate.

## Worked datapath trace: 13×11

The values in each row are the values **after** that edge. Product is updated only on E8. `Ashift` is sixteen bits; `Bremain` is eight bits.

| Edge | Iteration | Accumulator | Ashift | Bremain | Busy / done |
| --- | ---: | ---: | ---: | ---: | --- |
| E0: accept | 0 | 0 | 13 | 11 | 1 / 0 |
| E1 | 1 | 13 | 26 | 5 | 1 / 0 |
| E2 | 2 | 39 | 52 | 2 | 1 / 0 |
| E3 | 3 | 39 | 104 | 1 | 1 / 0 |
| E4 | 4 | 143 | 208 | 0 | 1 / 0 |
| E5 | 5 | 143 | 416 | 0 | 1 / 0 |
| E6 | 6 | 143 | 832 | 0 | 1 / 0 |
| E7 | 7 | 143 | 1664 | 0 | 1 / 0 |
| E8: complete | 8 | 143 | 3328 | 0 | 0 / 1 |

Although the multiplier becomes zero after E4, all eight steps execute. Early termination requires a different latency contract.

## In-lab procedure

1. **Baseline and separation — 15 minutes.** Run `tb_lab10`. The starter's first acceptance check intentionally fails. Locate the two student modules and identify which logic is control and which is data computation.
2. **Derive the controller — 20 minutes.** Write load and step conditions using the pre-edge state. Determine how to produce a one-clock done pulse. Explain the significance of `last_step` being true when the current iteration register equals seven.
3. **Implement — 45 minutes.** Complete the controller and the selected accumulator update. Keep the supplied datapath's loading/shifting/result structure. In the accumulator module, compute a combinational next value. In the controller, use clocked state and done updates.
4. **Verify numbers and time — 35 minutes.** Run the full tests. The oracle uses integer multiplication rather than reproducing the shift-add algorithm. Inspect E0–E9 for one example. Confirm that changing input operands after capture cannot change the result.
5. **Add a request-boundary test — 15 minutes.** Add a non-symmetric product such as 43×187. Attempt start on E8 only; show that it does not launch a second operation. Then perform a separate start on E9 in a new trial and show acceptance. Record exact edge placement.
6. **Build and check off — 20 minutes.** Use common synthesis/programming instructions with top `lab10_top`. Demonstrate three products and explain why busy is too brief to see clearly on an LED. Use remaining meeting time for recovery.

## Board operation

| Board element | Meaning |
| --- | --- |
| SW7:0 | Operand A, unsigned |
| SW15:8 | Operand B, unsigned |
| Center button | Reset/cancel |
| Up button | One new start pulse |
| LED15 | Busy, usually too brief for human observation |
| LED14 | Latched completion indicator, cleared by reset or a new accepted button request |
| LED3:0 | Iteration count; final value 8 |
| Seven-segment display | Product in hexadecimal |

Set switches and leave them stable before pressing up. The core captures both operands in one start transaction; the board demonstration relies on the switches having settled, not on an atomic asynchronous bus protocol. Try A=03, B=05 for display 000F; A=0D, B=0B for 008F; and A=FF, B=FF for FE01. Press reset to clear the result and completion indicator. Reset-mid-operation is verified in simulation because the calculation is much faster than a human response.

## Results and evidence

| Case | Expected product | Expected E0→done | Observed / evidence |
| --- | ---: | ---: | --- |
| 0×255 | 0 | 8 clocks | |
| 1×1 | 1 | 8 clocks | |
| 13×11 | 143 | 8 clocks | |
| 128×128 | 16384 | 8 clocks | |
| 255×255 | 65025 | 8 clocks | |
| Inputs change after capture | Original product | 8 clocks | |
| Start during RUN, including E8 | Ignored; no queued work | No extra completion | |
| Reset after three processing steps | Result/status cleared | No stale done | |
| Start held through E9 | New operation accepted E9 | New completion eight clocks later | |
| Your non-symmetric boundary case | Calculate independently | State both trials | |

Submit both edited modules, the added test, complete checker output, an annotated cycle trace, and 150–250 words. Label the 80 ns value as a **nominal clock-based expectation**, not a measured implementation delay. If implementation timing fails the selected clock constraint, report that instead of claiming the expected frequency was achieved.

## Questions, checkoff, and rubric

Explain: (1) Why is the E8 result `next_accumulator`, not the previous accumulator? (2) Why does zero multiplication still take eight cycles? (3) How can a start be ignored on E8 but accepted on E9? (4) How would an early-exit optimization change tests and the interface? If AI was used, identify a suggestion and a check independent of that suggestion.

At checkoff, point to the captured operands, distinguish working accumulator from completed product, and explain one busy-request waveform.

| Assessment | Points |
| --- | ---: |
| Controller derivation, trace, and datapath update | 3 |
| Numerical and timing tests, including independent addition | 4 |
| Board results or approved reproducible fallback | 2 |
| Explanation and reproducible source revision | 1 |

**Optional extension:** terminate when no multiplier bits remain. First specify zero-input behavior, done timing, and request acceptance. Compare latency distributions; do not assume improved clock frequency or hardware size.
