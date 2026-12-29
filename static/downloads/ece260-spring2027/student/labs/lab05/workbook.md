# Lab 05 — A hierarchical channel selector

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab05-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab05/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab05/report-template.md)

**Editable RTL templates:** [`rtl/lab05_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab05/rtl/lab05_core.sv)  
**Testbench:** [`sim/tb_lab05.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab05/sim/tb_lab05.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 5 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_05/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/) · [Pico W Lab 4: OLED Display](https://gustybear.github.io/docs/labs/picow/lab_04/).

The Pico display exercise separates a value from its screen representation. Here selection, encoding and display decoding are distinct hardware blocks.

**Transfer checkpoint:** Draw a boundary between selecting a channel, representing its index and converting a hexadecimal digit into segment outputs.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260 · February 9, 2027 · Basys 3 · 165-minute meeting**  
Preparation: 30–45 minutes; routine cleanup target: at most one hour. Start from this lab's independent starter. Edit only `rtl/lab05_core.sv`, which contains the core and three child modules. Use Start Here for simulation, build and programming in the course open toolchain or the Vivado alternative.

## 1. Purpose and preparation

Build a circuit from three reusable ideas: priority, data selection and representation. You will specify no-request behavior, connect named ports correctly, cover a complete decoder table, and verify interactions rather than testing only isolated pieces.

**161 refresher.** A Pico application may select which sensor value to show. This FPGA circuit routes a value continuously. Requests can arrive together, so a priority rule resolves competition. The seven-segment display replaces an application-level display call with a binary-to-segment mapping. Display scanning is provided; neither an OLED nor previous display experience is needed.

Before class, list the winner for request masks 0000, 0001, 0010, 0101, 1010 and 1111. Distinguish a channel's **index** from the **value** stored on that channel. Write a block diagram with request encoder → index → data mux → decoder. Add the valid signal and explain how it determines no-request behavior. Predict which test catches two swapped data wires.

## 2. Exact interface and display contract

`lab05_core` inputs are `req[3:0]` and four independent four-bit data words `data0` through `data3`. Outputs are `valid`, `index[1:0]`, `selected[3:0]` and `segments[6:0]`. All logic is combinational. There is no remembered selection and no handshake or fairness promise.

| Condition | Required result |
| --- | --- |
| req[3]=1 | valid=1; index=3; selected=data3 |
| Otherwise req[2]=1 | valid=1; index=2; selected=data2 |
| Otherwise req[1]=1 | valid=1; index=1; selected=data1 |
| Otherwise req[0]=1 | valid=1; index=0; selected=data0 |
| req=0000 | valid=0; index=0; selected=0; segments=1111111 |

When valid=1, segments encodes the selected hexadecimal value. Segment outputs are **active low**, ordered `{g,f,e,d,c,b,a}`. Segment a is top, b upper right, c lower right, d bottom, e lower left, f upper left, and g middle. A zero lights that segment. The required glyphs use lowercase b and d to avoid ambiguity:

| Value | Lit segments | Value | Lit segments |
| --- | --- | --- | --- |
| 0 | a b c d e f | 8 | a b c d e f g |
| 1 | b c | 9 | a b c d f g |
| 2 | a b d e g | A | a b c e f g |
| 3 | a b c d g | b | c d e f g |
| 4 | b c f g | C | a d e f |
| 5 | a c d f g | d | b c d e g |
| 6 | a c d e f g | E | a d e f g |
| 7 | a b c | F | a e f g |

Child interfaces are given in the source: `lab05_priority` maps requests to valid/index; `lab05_mux4` maps index and four data inputs to a value; `lab05_hex_decoder` maps a nibble to segments. The core forces the selected default and blanks an invalid display. Complete every decoder entry and include a default assignment for unexpected simulation inputs; X/Z behavior is outside the binary acceptance specification.

On the board, SW3:0 are requests. Channel constants are data0=2, data1=5, data2=A and data3=E. LD15 shows valid, LD9:8 show index, and LD3:0 show selected; all others are off. The wrapper uses the shared scanner, displays your decoder only on the rightmost digit, and blanks the other three digits. Its decimal point is off. Center reset affects scanner timing only. The decoder is therefore assessed even though you do not build the scanner.

## 3. Implement and test the hierarchy

**Primer, 20 minutes.** Walk through a two-request example, drawing the path from requests to visible glyph. Explain why `index=0` cannot by itself distinguish channel zero from no request. Compare complete combinational assignment with accidental storage.

**Implementation, 75 minutes.** Run the unmodified starter and identify the first failed contract. Complete the priority encoder, including a defined no-request value. Complete the four-way mux and repair the two crossed named-port connections in the supplied core. Signal names are clues, not proof: trace each source channel to its matching child input. Finish the decoder from the lit-segment table. Use a complete `case` or explicit defaults; if assigning outputs in an `always @*` block, change the corresponding output declaration to `reg`. Here `reg` means a procedural variable; it does not automatically imply a physical register.

Simulate after each component is finished. A correct encoder cannot compensate for a wrong mux connection. A correct selected nibble with an incorrect glyph points to decoder order/polarity or wrapper wiring. Do not change the checker to accept whichever glyph your implementation happens to produce.

**Verification, 35 minutes.** Inspect the testbench's independent priority calculation and literal glyph table. It covers all 16 request masks, each hexadecimal value on every channel, rotating distinct data words, changed losing channels, and no-request blanking. The board constants cover only four glyphs; simulation must cover all sixteen. Add a named test with two competing requests and distinct data. Predict the winner and output before running it.

Temporarily give channel zero highest priority and observe a failing competing-request test. Restore the required priority. Save a waveform that shows one request rising while another remains asserted, then the higher-priority request falling. Include req, valid, index, selected and segments. Watch the combinational result change; do not describe it as a captured transaction.

**Board and recovery, 35 minutes.** Build/program the supplied top. Demonstrate no request, each single request, all requests and a transition between winners. Keep switches stable before reading the display; mechanical switching can briefly create intermediate input combinations. Verify the LED nibble before diagnosing a glyph problem. Record actual observations, including which digit lights. Retain scanner and pin constraints unchanged.

## 4. Evidence and interpretation

Fill this table before and after simulation. Enter index/data in hex; record the exact seven segment bits for at least one valid row.

| req | data0/data1/data2/data3 | Predicted valid/index/data | Observed valid/index/data | Segment bits or glyph |
| --- | --- | --- | --- | --- |
| 0000 | 2/5/A/E | | | |
| 0010 | 2/5/A/E | | | |
| 0110 | 2/5/A/E | | | |
| 1011 | 2/5/A/E | | | |
| Your added case | | | | |

| Verification record | Your evidence |
| --- | --- |
| Initial starter failure | |
| Connection repaired and test exposing it | |
| Deliberate priority bug counterexample | |
| Full checker result and revision | |
| Board requests and observed winner/glyph | |

Answer in your short explanation: Why does blanking on no request require valid information even when selected defaults to zero? What prevents a latch in your encoder/mux? Which test would catch a decoder that accidentally uses `{a,b,c,d,e,f,g}` order? If a receiver stops accepting data while requests change, will this selector preserve the previous word? Explain using the absence of storage; a later lab adds a defined transfer protocol.

## 5. Checkoff and submission

At checkoff, show your block diagram, the passing checker, the injected-bug counterexample and the board competition case. Each partner traces a different channel through the hierarchy and explains one active-low segment. Submit source changes, checker output, one waveform, completed results tables and 150–250 words describing a debugging decision. Identify the revision and record any AI suggestion with the independent evidence used to evaluate it.

| Criterion | Points |
| --- | ---: |
| Complete priority/default design, hierarchy and decoder | 3 |
| Independent combination/data coverage, added case and bug diagnosis | 4 |
| Reproducible board selection/display demonstration | 2 |
| Clear individual explanation and submission | 1 |
| Total | 10 |

**Optional extension:** build a hierarchical 16-request selector from four-request blocks. Define priority between groups and within a group, then test all single requests and group-boundary competitions. Do not add a new display driver to the required core.

Conceptual inspiration: [AMD/XUP HDL Design using Vivado](https://www.amd.com/en/corporate/university-program/vivado/vivado-teaching-material/hdl-design.html), multi-output combinational blocks and hierarchical modeling. This specification, exercise and implementation are original.
