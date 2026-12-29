# Lab 03 — Digital decisions

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab03-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab03/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab03/report-template.md)

**Editable RTL templates:** [`rtl/lab03_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab03/rtl/lab03_core.sv)  
**Testbench:** [`sim/tb_lab03.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab03/sim/tb_lab03.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 3 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_03/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 2: Circuits](https://gustybear.github.io/docs/labs/picow/lab_02/) · [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

A sensor-driven Pico program makes decisions from input conditions. Here switches model those conditions and two concurrent Boolean outputs implement the decisions.

**Transfer checkpoint:** Trace one condition from a physical input through its named port to an LED; distinguish an incorrect equation from an incorrect pin mapping.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027. One 165-minute meeting. Student workbook.

Translate a small sensor-alarm specification into two simultaneous hardware outputs. Prove all 16 cases with an independent truth table, then separate logic errors from board mapping errors.

## Outcomes and the 161 bridge

Derive Boolean expressions from a written requirement, represent multiple outputs, use exhaustive testing, and trace a signal from switch to RTL port to LED. A Pico conditional selected actions in the proposed freshman lab. A combinational circuit continuously evaluates the specified relationship. Switches replace physical sensors today, so no sensor library or 161 experience is needed.

Spend 30–45 minutes filling the truth table and drawing a block diagram. Each input is active-high: 1 means the condition is true. Both outputs are active-high. There is no priority statement that suppresses one output when the other is true.

## Exact specification

alarm is true if fire is true, regardless of armed. It is also true when armed is true and at least one entry sensor is open. entry_warning is true whenever the system is unarmed and at least one entry sensor is open, even during a fire. Thus both outputs may be one.

| Signal | Meaning | Board mapping |
| --- | --- | --- |
| fire | Fire detected | SW3 |
| armed | Security system armed | SW2 |
| door | Door open | SW1 |
| window | Window open | SW0 |
| alarm | Audible-alarm request represented by LED | LED0 |
| entry_warning | Unarmed open-entry warning | LED1 |

The actual exercise generates no sound. The display shows the packed six-bit status {fire,armed,door,window,entry_warning,alarm} as hexadecimal. Ignore unused switches. BTN center resets only the supplied scanner.

Edit rtl/lab03_core.sv. The board wrapper and sim/tb_lab03.sv are supplied. Keep the module interface unchanged:

```systemverilog
module lab03_core(input wire fire,armed,door,window,
  output wire alarm,entry_warning);
  // TODO: two combinational assignments.
endmodule
```

## Prelab truth table

Complete every row without copying the testbench. Input order is {fire,armed,door,window}; output columns are listed separately to prevent bit-order confusion.

| Input | alarm | entry_warning | Short reason |
| --- | --- | --- | --- |
| 0000 | ____ | ____ | ____ |
| 0001 | ____ | ____ | ____ |
| 0010 | ____ | ____ | ____ |
| 0011 | ____ | ____ | ____ |
| 0100 | ____ | ____ | ____ |
| 0101 | ____ | ____ | ____ |
| 0110 | ____ | ____ | ____ |
| 0111 | ____ | ____ | ____ |
| 1000 | ____ | ____ | ____ |
| 1001 | ____ | ____ | ____ |
| 1010 | ____ | ____ | ____ |
| 1011 | ____ | ____ | ____ |
| 1100 | ____ | ____ | ____ |
| 1101 | ____ | ____ | ____ |
| 1110 | ____ | ____ | ____ |
| 1111 | ____ | ____ | ____ |

## Laboratory procedure

1. Draw a block diagram with four inputs and two outputs. Derive one Boolean expression for each output. Circle the part of the specification that permits both outputs to be asserted.
2. Run `python scripts/run_lab.py --lab 3` from the package root, adding `--apio` if appropriate. The starter ties both outputs low and must fail. Compare its first failure to your table.
3. Implement the two expressions using continuous assignments or a fully assigned combinational block. Do not add a clock, latch, delay or remembered alarm state. Re-run the test and resolve any mismatches against the written specification first.
4. Compare your table with the checker table. The checker packs {alarm,entry_warning}; the board display packs a different six-bit status. Explain why these choices are compatible when their meanings are documented. Run all 16 cases to completion.
5. Add one named check for fire asserted while unarmed with an open entry. In a temporary copy, incorrectly gate the fire term with armed and confirm that a test fails. Restore the design and save the final log.
6. Export Lab 03 and follow START_HERE for synthesis and board programming. Observe at least inputs 0000, 0001, 0101, 1000 and 1001. Then change one input at a time and trace which output should respond. Record any difference between prediction and observation.
7. Diagnose a board mapping fault: in a copy of the wrapper swap the two LED assignments. The core test should still pass, but board meaning changes. Explain which verification level detects that error, then restore the wrapper. Do not submit the mutated version.

## Results and reasoning

| Evidence | Your record |
| --- | --- |
| First functional failure | ____________________ |
| Final simulation result and tool version | ____________________ |
| Mutation and input that detected it | ____________________ |
| Source revision programmed | ____________________ |
| One mapped LUT observation after synthesis | ____________________ |

Inspect the synthesized circuit or resource report using your selected tool. A source-level AND or OR is not necessarily a separate physical LUT, and a LUT is not one transistor. Explain what optimization might do to equivalent expressions. No transistor-level estimate is required.

## Checkoff and submission

Demonstrate a normal case, an armed-entry case, a fire-only case and a case with both outputs one. Explain one equation and one mapping fault individually. Submit RTL, completed truth table, passing log, one added check and 150–250 words. Score: specification/design 3, correctness evidence 4, board demonstration 2, explanation/reproducibility 1.

Optional extension: implement the same table with a case statement in a separate module and compare every input against the expression-based design. Save physical glitch analysis for a model with specified delays; zero-delay RTL cannot establish real hardware hazard behavior.
