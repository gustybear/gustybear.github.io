# Lab 06 — Eight-bit ALU and arithmetic flags

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab06-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab06/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab06/report-template.md)

**Editable RTL templates:** [`rtl/lab06_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab06/rtl/lab06_core.sv)  
**Testbench:** [`sim/tb_lab06.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab06/sim/tb_lab06.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 6 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_06/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

Software arithmetic usually hides the underlying width and status flags. This lab makes the eight-bit arithmetic result, carry and signed overflow visible.

**Transfer checkpoint:** Use an unbounded Python integer or a hand calculation as a reference, then explain which information is lost in an eight-bit result.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260 · February 16, 2027 · Basys 3 · 165-minute meeting**  
Preparation: 30–45 minutes, including the arithmetic primer; routine cleanup target: at most one hour. Edit `rtl/lab06_core.sv` in this independent starter. Use the course Start Here simulation/build/program workflow; the open toolchain and Vivado alternative use the same lab RTL. A structural ripple adder is not required.

## 1. Purpose and preparation

Implement four useful ALU operations and distinguish an eight-bit result from the mathematical answer it represents. You will check arithmetic with a wider independent reference, define every flag for every operation, and use boundary values to reveal width and signedness mistakes.

**161 refresher.** Python usually lets integers grow. A Pico peripheral register or an FPGA signal has a fixed number of bits. Our circuit returns eight result bits even when the mathematical answer needs more. The same bit pattern can be interpreted as unsigned 0…255 or two's-complement signed −128…127. Neither interpretation changes the wires; the flag questions differ. No previous processor construction is assumed.

Before class:

1. Convert 00, 7F, 80 and FF to unsigned and signed decimal.
2. Predict the eight result bits for 127+1, 255+1, 0−1 and −128−1. Record both the full mathematical result and the encoded low byte.
3. Explain why unsigned carry and signed overflow need not agree.
4. Read the operation table below. Write one arithmetic and one logic test that produce zero. Give all expected flags before simulation.

## 2. Exact ALU and board contract

Inputs are `a[7:0]`, `b[7:0]`, `op[1:0]`. Outputs are `result[7:0]`, `carry`, `overflow`, `zero`. This core is combinational, with no clock, state or reset. For arithmetic, result is the mathematical answer modulo 256. Arithmetic flags refer to the original inputs and that operation, not a previous operation.

| op | Operation | carry | overflow |
| --- | --- | --- | --- |
| 00 | ADD: a+b | 1 if unsigned a+b exceeds 255 | 1 if signed a+b is outside −128…127 |
| 01 | SUB: a−b | **1 if no unsigned borrow is needed**, equivalently a≥b | 1 if signed a−b is outside −128…127 |
| 10 | Bitwise AND | 0 | 0 |
| 11 | Bitwise XOR | 0 | 0 |

For every operation, `zero=1` exactly when `result==8'h00`. A zero subtraction therefore has no-borrow=1. The single signal named carry has operation-dependent meaning for SUB; document that convention rather than silently reversing it. AND/XOR operate independently on corresponding bits. This is not logical `&&` or logical inequality.

Use explicit width extension before arithmetic. A nine-bit temporary can preserve the extra unsigned bit; a result that was already truncated to eight bits cannot recover carry afterward. Signed overflow is a different predicate. You may derive it from operand/result signs in the circuit, but the checker deliberately uses signed mathematical range limits. A complete combinational block assigns all outputs on every path.

Board inputs use every switch: A=SW7:0 and B=SW15:8. The supplied wrapper sets `op={right button,up button}`: release both for ADD; hold up for SUB; hold right for AND; hold both for XOR. Buttons are only combinational operation selectors, never clocks. Their transition bounce may briefly select another operation; observe stable held settings. LD7:0 show result, LD8 carry/no-borrow, LD9 overflow, LD10 zero, LD13:12 op; remaining LEDs are off. The display shows `00RR` in hexadecimal. Center reset only resets display scanning.

## 3. Implementation and independent verification

**Opening primer, 20 minutes.** Work a nine-bit addition and an eight-bit signed interpretation together. Compare the questions “did unsigned addition exceed 255?” and “is the signed answer representable?” The Tuesday primer supplies what this lab needs before the rest of the week's arithmetic lectures.

**Implementation, 75 minutes.** Run the starter checker and record its first mismatch. Complete the arithmetic and selection logic in `lab06_core.sv`. If using `always @*`, declare procedurally assigned outputs as `reg`, give defaults, then handle all four operations. Explain why a procedural declaration alone does not request storage. Keep synthesizable code free of `#` delays and testbench-only constructs.

Implement ADD first and test both signed and unsigned boundaries. Add SUB with the stated no-borrow rule. Then implement AND and XOR and explicitly clear arithmetic flags. Compute zero from the final result so it is consistent across operations. Make one change at a time when a flag disagrees with the checker.

**Verification, 35 minutes.** The checker starts with named boundaries and then tests **256×256×4 = 262,144** input combinations. It converts each operand to a larger signed integer when appropriate, calculates full mathematical answers, and compares range limits. It does not call a copy of your RTL overflow expression. The checker drives on a falling testbench edge and samples after the following rising edge; this is a test schedule, not latency imposed on the combinational ALU.

Add two named checks from your prelab, one with differing carry/overflow flags and one logic zero. Use the exhaustive sweep as coverage evidence, and the named cases as readable explanations. Temporarily implement SUB carry as “borrow occurred” and identify a failing case. Restore the specified convention. Also examine a transition from arithmetic overflow to a logic operation; a stale overflow flag indicates missing assignments.

**Board/recovery, 35 minutes.** Build/program `lab06_top`. Demonstrate 7F+01, FF+01, 00−01 and a logic zero using the stable switch/button settings. Record low-byte result and flags separately. Do not interpret hexadecimal FF as inherently positive or negative. Center reset cannot clear a combinational arithmetic result while the inputs remain unchanged. Use waveform capture for exact transitions, and stable observations for the board check.

## 4. Results and questions

Complete predictions before reading the checker output. Interpret arithmetic operands as both signed and unsigned where needed.

| A hex | B hex | op | Full signed answer | Result hex | C/no-borrow | V | Z |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7F | 01 | ADD | | | | | |
| FF | 01 | ADD | | | | | |
| 80 | 80 | ADD | | | | | |
| 00 | 01 | SUB | | | | | |
| 80 | 01 | SUB | | | | | |
| 2A | 2A | SUB | | | | | |
| FF | 00 | AND | N/A | | | | |
| FF | FF | XOR | N/A | | | | |

| Evidence | Observation |
| --- | --- |
| Initial starter failure | |
| Added independent named cases | |
| Wrong-borrow bug counterexample | |
| Final checker count/result | |
| Board case and observed result/flags | |

Discuss in the short explanation: Why must width extension happen before addition? For a concrete case, explain how carry and overflow can disagree. Why does a subtraction result of FF alone not tell you whether signed overflow occurred? How could an implementation pass all ADD tests but retain a stale flag during XOR? What evidence makes the mathematical checker more independent than copying the same sign-bit formula into both DUT and testbench?

Save one waveform spanning a boundary arithmetic operation and a subsequent logic operation. Include inputs, op, result and every flag. A passing exhaustive binary test does not establish analog timing or behavior under unknown inputs; it establishes this finite functional contract.

## 5. Checkoff and submission

Show the passing full sweep, your two named tests, the restored flag-bug experiment and the four board cases. Each partner explains a different flag without relying only on the LED state. Submit changed source, checker log, one waveform, completed arithmetic table and 150–250 words on a discrepancy you resolved. Identify the submitted revision and document any AI suggestion with an independent validation.

| Criterion | Points |
| --- | ---: |
| Four operations, explicit width and complete flag specification | 3 |
| Independent exhaustive evidence, named cases and bug diagnosis | 4 |
| Reproducible board boundary demonstration | 2 |
| Clear explanation and reproducible submission | 1 |
| Total | 10 |

**Optional extension:** add signed saturation as a separate mode or module. Preserve the wrapping contract above. Derive expected saturation from full integer arithmetic, then compare the two behaviors at range boundaries. A structural ripple-adder comparison is another option after the core passes.

Conceptual inspiration: [AMD/XUP HDL Design using Vivado](https://www.amd.com/en/corporate/university-program/vivado/vivado-teaching-material/hdl-design.html), numeric representation and arithmetic circuits. This ALU contract, checker and teaching implementation are original.
