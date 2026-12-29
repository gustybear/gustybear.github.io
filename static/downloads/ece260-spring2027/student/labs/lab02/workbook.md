# Lab 02 — Bits and meaning

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab02-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab02/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab02/report-template.md)

**Editable RTL templates:** [`rtl/lab02_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab02/rtl/lab02_core.sv)  
**Testbench:** [`sim/tb_lab02.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab02/sim/tb_lab02.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 2 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_02/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 4: OLED Display](https://gustybear.github.io/docs/labs/picow/lab_04/).

A displayed number is a representation of stored bits. Here the same eight switch bits feed both signed and unsigned interpretation circuits.

**Transfer checkpoint:** Explain which width and signedness must accompany a value before a display or comparison can be interpreted.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027. One 165-minute meeting. Student workbook.

Use the same eight physical bits as an unsigned number and a signed two's-complement number. Build extension and comparison circuits, then explain why the same switch pattern can produce different answers.

## Outcomes and the 161 bridge

Recognize the ranges 0–255 and −128–127; extend a bit pattern without changing its intended value; distinguish signed and unsigned comparisons; and repeat the source-to-board workflow independently. The Pico labs used binary values to control peripherals. In FPGA arithmetic, width and interpretation are part of the interface and must be specified explicitly.

Before class, spend 30 minutes on the prediction table and review your Lab 01 run commands. A completed 161 lab is not required. The short readiness rule is: for an eight-bit pattern with unsigned value u, its signed value is u when u<128, otherwise u−256.

## Core contract

The combinational module takes bits[7:0]. zero_ext is a 16-bit unsigned representation of the same unsigned value. sign_ext is a 16-bit two's-complement representation of the same signed value. lt_unsigned compares the unsigned eight-bit value with positive decimal 64; lt_signed compares the signed eight-bit value with positive decimal 64. Equality gives false for both strict comparisons. No state is required.

| File or board control | Role |
| --- | --- |
| rtl/lab02_core.sv | Four marked TODO assignments |
| sim/tb_lab02.sv | Exhaustive independent integer-reference checks |
| SW7:0 | bits[7:0] |
| SW8 | 0 displays zero_ext; 1 displays sign_ext |
| LED7:0 | Original bits |
| LED8 / LED9 | lt_unsigned / lt_signed |
| Display | Four hexadecimal digits; FFFF means −1 only under signed interpretation |

```systemverilog
module lab02_core(input wire [7:0] bits,
  output wire [15:0] zero_ext, sign_ext,
  output wire lt_unsigned, lt_signed);
  // Four assignments in the supplied file are TODOs.
endmodule
```

## Prelab

Do the conversion by hand before inspecting the checker. Write hexadecimal outputs and decimal interpreted values. Include 0x3F and 0x40 to test the comparison boundary.

| Input | Unsigned decimal | Signed decimal | zero_ext | sign_ext | Unsigned <64 | Signed <64 |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | ____ | ____ | ____ | ____ | ____ | ____ |
| 3F | ____ | ____ | ____ | ____ | ____ | ____ |
| 40 | ____ | ____ | ____ | ____ | ____ | ____ |
| 7F | ____ | ____ | ____ | ____ | ____ | ____ |
| 80 | ____ | ____ | ____ | ____ | ____ | ____ |
| FF | ____ | ____ | ____ | ____ | ____ | ____ |

## Build and verify

1. Run `python scripts/run_lab.py --lab 2` from the package root. Append `--apio` if using Apio's bundled tools. The placeholder should compile and fail a functional check. Record why that first check fails.
2. Complete zero extension and sign extension. Use concatenation/repetition with explicit widths. Rerun after each change; an unrelated comparison TODO may still fail. Use the test message to identify which outputs remain incorrect.
3. Complete both comparisons. Make the signed interpretation explicit; a vector named bits is not signed merely because you intend a negative value. Keep the comparison constant explicitly sized.
4. Read the integer oracle in the testbench. Explain why subtracting 256 for values above 127 is independent of the RTL bit-replication implementation. The test covers every one of the 256 input patterns and rejects unknown outputs with case inequality.
5. Add a directed assertion for an input you predicted. Deliberately remove the signed cast in a copy of the design. Find a pattern that catches the mistake. Restore and retest; a large test count is useful only if the expectations distinguish incorrect designs.
6. Export Lab 02 and build/program using the selected route in START_HERE. Test the six prelab patterns. Flip SW8 and compare the displayed hexadecimal word while the input LEDs stay unchanged. Compare the two condition LEDs for negative signed inputs.
7. On paper only, interpret 0x18 with four fractional bits: value = integer/16. State what information an interface must supply beyond a raw bit pattern. No fixed-point multiplier is required today.

## Measurements and explanation

Record tool versions and source revision. Attach the complete passing log and one waveform showing a positive-to-negative interpretation boundary. Fill in any disagreement between your prelab and observed results; do not erase the original prediction.

| Case | Observed display SW8=0 | Observed display SW8=1 | LED8, LED9 | Explanation |
| --- | --- | --- | --- | --- |
| 7F | ______ | ______ | ______ | ______ |
| 80 | ______ | ______ | ______ | ______ |
| FF | ______ | ______ | ______ | ______ |

Explain why zero-extending a negative signed number changes its mathematical value; why 0xFF can mean both 255 and −1; and why the literal width matters in an expression. Identify the test that caught your deliberate signedness bug.

## Checkoff and submission

Demonstrate one positive and two negative signed patterns and explain both comparison LEDs. Submit changed RTL, passing log, one added directed check, completed tables and 150–250 words. Score: specification/prediction 3, independent correctness evidence 4, demonstration 2, explanation/reproducibility 1. Reserve the final 15 minutes for tool-workflow remediation; an incomplete earlier lab does not block this clean starter.

Optional extension: write a separate combinational saturating conversion from signed nine-bit to signed eight-bit values and specify the limits before implementing it. This extension is not required for core credit.
