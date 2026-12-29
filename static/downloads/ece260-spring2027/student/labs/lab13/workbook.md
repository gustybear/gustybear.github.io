# Lab 13 — Pipeline hazards and performance

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab13-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab13/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab13/report-template.md)

**Editable RTL templates:** [`rtl/lab13_interlock.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab13/rtl/lab13_interlock.sv)  
**Testbench:** [`sim/tb_lab13.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab13/sim/tb_lab13.sv)

**Supplied board adapter:** [`rtl/lab13_top.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab13/rtl/lab13_top.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 14 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_14/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 6: Internet and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

Overlapping tasks can improve throughput only when dependencies are respected. A pipeline overlaps instruction stages and inserts a bubble when a needed load result is unavailable.

**Transfer checkpoint:** Separate useful completed work from elapsed cycles, then identify the producer and consumer that force a stall. This is a hardware scheduling comparison, not an operating-system scheduler.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027, Tuesday, April 13, 165 minutes, 10 points

## Why this lab follows Lab 12

Lab 12 evaluates one instruction per active edge. A pipeline overlaps phases of different instructions while preserving architectural results. Complete one load-use interlock condition in a supplied five-stage processor and measure its cost. The decoder, forwarding, branch flush, and independent sequential reference are supplied.

By checkoff, explain a load-use hazard, distinguish encoded fields from actually used sources, show how a bubble prevents a stale operand, and calculate CPI under an explicit counting boundary.

The proposed ECE 161 concurrent-task exercise introduces a useful dependency: consumers wait for producers. Here that dependency exists between hardware stages. Review Lab 7 enable/hold, Lab 8 validity, Lab 11 handshakes, and Lab 12 instructions. The table below supplies the stage model.

**Tuesday bridge.** Monday introduces pipeline structure; forwarding and hazard lectures follow Wednesday and Friday. Read the timing primer before lab and complete the opening 15–20 minute walkthrough. The required pipeline comparison uses simulation and needs no assembler. An optional Basys 3 demonstration complements the trace.

## Run and edit boundary

From the student package root, run `python scripts/run_lab.py --lab 13`. With the optional managed Apio tools, use the package README’s `--apio` instructions. The simulator top is `tb_lab13`. The checker prints `PASS lab13` only after both programs agree with the independent reference and all required counts match. Add `--waves` to write `build/lab13/student/wave.vcd` for waveform inspection. Keep the complete transcript.

| File | Purpose | Student action |
| --- | --- | --- |
| `rtl/lab13_interlock.sv` | The one missing load-use condition | Complete the TODO |
| `rtl/lab13_pipeline.sv` | Supplied five-stage processor | Inspect stage signals; do not replace |
| `rtl/lab13_reference.sv` | Independently coded instruction-step reference | Read its contract; retain unchanged |
| `rtl/lab13_decode.sv` | Supported operations and source-used flags | Inspect |
| `rtl/lab13_rom.sv`, `program0.hex`, `program1.hex` | Preassembled programs | Inspect; no compiler needed |
| `sim/tb_lab13.sv` | Architectural comparison, edge cases and counters | Retain all checks; add evidence |

The starter `stall=0` compiles but deliberately fails a dependent instruction. Correct the interlock while retaining the supplied reference and checker.

## Exact timing and architectural contract

The instruction subset and data types match Lab 12. The model uses separate instruction/data memories, aligned 32-bit word accesses, 32-bit byte addresses and a 256-byte data-memory region. Both models initialize all registers to zero. Memory words at byte addresses 32,36,40 contain 9,64,3; byte address 52 contains sentinel `0x13579BDF`; other words start at zero.

| Stage | Required behavior |
| --- | --- |
| IF | Fetch at the current byte PC |
| ID | Decode, read operands and record which sources are actually used |
| EX | ALU/address operation or branch comparison |
| MEM | Complete the modeled data access; stores update memory here |
| WB | Write a nonzero destination and increment the legal-instruction retirement counter |

An ALU result is available after EX. A load’s value is available after MEM. EX/MEM therefore contains a load **address**, not the loaded value. The supplied bypass never forwards that address as data. MEM/WB forwards the selected register result. If two completed producers match a consumer, the younger EX/MEM producer takes priority; a matching unavailable load must not allow an older value to masquerade as the newest one.

A same-edge WB-to-ID bypass is provided. x0 reads zero and ignores writes. Store data and branch operands use the supplied EX forwarding paths. An immediate load-to-store data dependence therefore needs the same one-cycle stall as an immediate load-to-ALU dependence in this particular design. A different store-forwarding architecture could have a different rule.

BEQ resolves in EX. A taken branch redirects the PC and invalidates the two younger entries, while older work proceeds. An unsupported word is a teaching stop: when it reaches EX, younger work is removed; older work drains; the machine halts when that stop reaches WB. It does not count as a retired legal instruction. These are documented educational assumptions, not a complete commercial processor model.

On a load-use stall, hold PC and IF/ID, inject an invalid ID/EX entry, and allow older stages to advance. The supplied front-end code performs those actions. You supply only the Boolean condition. Both instructions must be valid, EX must contain a load, its destination must be nonzero, and that destination must match a source actually read by ID.

## Prelab: trace a dependence

Start with x1=32 and memory[32]=9. Trace `LW x5,0(x1)` followed by `ADD x6,x5,x5`. The intended value of x6 is 18. Draw both instructions across IF/ID/EX/MEM/WB and place the required bubble. Identify the cycle in which the loaded word can reach the ADD’s EX inputs.

Now consider `LW x9,4(x1)` followed by `ADDI x10,x0,9`. The immediate instruction’s bit positions that would encode rs2 in another format contain 9. Does ADDI read x9? Explain why comparing both raw register-field positions without source-use masks creates a false stall.

Finally consider `LW x0,0(x1)` followed by `ADD x11,x0,x10`. Explain why a load destination of x0 cannot create a produced register value. Fill a small truth table for your stall condition, including invalid ID, invalid EX, non-load EX, rd=0, a real rs1 match and an unused rs2 match.

## Supplied programs and independent expectations

Program 0 stresses dependence and control cases. Program 1 retires the same number of legal instructions but has no load-use stalls or taken branches: eighteen independent ADDIs initialize x1–x18, ADD writes x19=x1+x2, and SW stores x19 at byte address 64. Both end with an unsupported stop word.

| Program 0 byte PC | Operation | Purpose |
| --- | --- | --- |
| 0 | ADDI x1,x0,32 | Base address |
| 4,8 | LW x5,0(x1); ADD x6,x5,x5 | Immediate load-use |
| 12,16 | LW x9,4(x1); ADDI x10,x0,9 | Unused-field alias must not stall |
| 20,24,28 | ADDI x0,x0,17; LW x0,0(x1); ADD x11,x0,x10 | x0 protection |
| 32,36 | LW x12,8(x1); SW x12,12(x1) | Load-to-store data |
| 40,44 | LW x13,4(x1); SW x6,0(x13) | Load-to-store base |
| 48,52,56 | ADDI x14,x0,1; ADDI x14,x14,2; ADD x15,x14,x0 | Newest-producer forwarding |
| 60 | BEQ x15,x14,+12 | Taken branch to 72 |
| 64,68 | SW x10,20(x1); LW x18,0(x1) | Wrong-path effects must disappear |
| 72 | BEQ x15,x10,+8 | Not taken |
| 76,80,84 | LW x20,0(x1); ADDI x21,x20,1; SW x21,24(x1) | Final load-use and forwarded store |
| 88 | Unsupported word | Stop after draining older work |

Before running the corrected design, predict x6,x11,x15,x18,x21 and memory at byte addresses 44, 52, 56, 64. Count legal instructions, expected load-use stalls and taken redirects separately.

## In-lab procedure

**1. Observe the failure, 20 minutes.** Run the starter and inspect the failing register. In the waveform locate `id_pc`, `ex_mr`, `ex_rd`, `load_stall`, `ex_valid`, the forwarded operand and the eventual result. Show that the wrong result follows a specific early consumer; do not attribute every mismatch to “a timing issue.”

**2. Derive and implement, 35 minutes.** Complete the interlock equation from the contract. Use the provided `id_uses_rs1` and `id_uses_rs2`, not guesses based only on opcode names. Keep the rest of the pipeline unchanged. Explain each validity and rd!=0 qualifier. The condition is combinational and should not introduce storage.

**3. Check the required edge cases, 35 minutes.** Rerun both programs. Inspect one actual stall and the immediate-alias case with no stall. Show load-to-store data and base behavior. Confirm that the sentinel at byte address 52 is untouched and x18 remains zero, even though those instructions were fetched on the wrong path. The supplied newest-producer sequence must leave x15=3.

**4. Measure, 30 minutes.** Read actual `cycles`, `retired`, `stalls` and `redirects` from the checker. Count from the first active fetch edge through the edge on which the unsupported stop reaches WB, including pipeline fill/drain. Divide total cycles by legal retired instructions. The stop contributes cycles but is excluded from the retirement denominator. Use that same convention for both programs; do not mix a steady-state ideal CPI with a short-run measurement.

**5. Add a counterexample, 20 minutes.** Add a bounded interlock-unit test or an annotated waveform demonstrating a source-mask case. A temporary mutation that removes the rd!=0 qualifier or source-use mask should fail an appropriate check. Restore the solution afterwards. Preserve the independent processor reference and all supplied regressions.

**6. Checkoff, 25 minutes.** Demonstrate the complete result and explain one individually assigned dependency. Extensions begin only after the required experiment passes.

## Optional Basys 3 demonstration

The supplied `rtl/lab13_top.sv` runs the dependent **Program 0** through the pipeline and exposes its final counters. Program selection is fixed in this adapter; the required simulation still compares both programs and checks architectural state. Complete the interlock TODO and pass those tests before exporting.

| Control or output | Meaning |
| --- | --- |
| SW1:0 = 00, 01, 10, 11 | Select cycles, retired instructions, stalls or redirects, respectively |
| SW2 = 0 / 1 | Show the selected counter's low / high 16-bit half |
| Four-digit display | Selected half, in hexadecimal |
| LED0 | Pipeline halted after draining the stop instruction |
| Center button | Reset and restart Program 0 |

Run `python scripts/export_project.py --lab 13` from the student directory, enter the printed project folder, then follow the setup guide to build and program it. Press and release the center button after programming. Read and record all four counters, then compare them with Program 0's simulation transcript using the same counting boundaries. Execution is too fast to observe the individual bubbles by eye; use the required waveform for that evidence. Reset and verify that the counters reproduce the same run.

The adapter's observable counters complement the simulation; they do not replace checks of register/memory results or prove every hazard case. The required assessment remains the two-program comparison. Functional adapter simulation does not establish place-and-route timing or physical board operation; record implementation and hardware evidence separately.

## Results, questions and assessment

| Measurement | Program 0 prediction | Program 0 actual | Program 1 actual |
| --- | --- | --- | --- |
| Legal retired instructions | | | |
| Total evaluation cycles | | | |
| Load-use stall cycles | | | |
| Taken redirects | | | |
| CPI under the stated boundary | | | |
| Architectural-state comparison | | | |

Why does forwarding alone not remove the immediate load-use stall? Why can an unnecessary stall preserve results yet still violate this lab’s performance contract? Which signal prevents a bubble from writing state? Why is a wrong-path store a stronger test than looking only at the last register? What changes if memory takes several cycles instead of one modeled MEM stage?

Submit the interlock, added evidence, full checker transcript, an annotated load-use waveform and 150–250 words explaining correctness and cycle cost. Scoring: 3 points condition/timing reasoning; 4 correctness and edge cases; 2 reproducible measurements; 1 explanation and revision record. Include any AI suggestion and the counterexample used to check it. A numerical CPI without its counting convention earns no performance-interpretation credit.

Optional: inspect forwarding priority or build an isolated predictor FSM. Processor construction and memory/peripheral integration are later ECE 361 work.
