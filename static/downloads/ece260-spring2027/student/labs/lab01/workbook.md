# Lab 01 — First FPGA design

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab01-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab01/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab01/report-template.md)

**Editable RTL templates:** [`rtl/lab01_core.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab01/rtl/lab01_core.sv)  
**Testbench:** [`sim/tb_lab01.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab01/sim/tb_lab01.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 1 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_01/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

A Pico program reads inputs and sets an output. In this lab, a configuration implements the input-to-output relationship as a continuously active circuit.

**Transfer checkpoint:** Sketch the input, computation and output in both systems. Identify what executes instructions and what is combinational hardware.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027. One 165-minute meeting. Student workbook.

Build a two-input decision circuit, prove its behavior in simulation, and load it onto a Basys 3. The starter deliberately implements the wrong function. Your first useful result is a test failure that you can explain.

## Outcomes and preparation

By checkoff, identify a design module, a testbench and pin constraints; distinguish simulation from synthesis and programming; modify one combinational function; and demonstrate all its input cases. No prior FPGA, Vivado, Apio or ECE 161 experience is assumed.

In the proposed 161 lab, a Pico program reads inputs and chooses an LED state. Here the configuration creates a circuit whose inputs continuously affect its output. No processor repeatedly executes this HDL assignment. Read START_HERE before class and confirm the selected simulator opens on your computer. Allow 30–45 minutes for setup and the predictions below; ask the TA for a prepared lab computer if setup is incomplete.

## Specification and files

The output y is one exactly when a and b differ. There is no clock, reset or stored state in the core. The board wrapper uses the clock only for the supplied display scanner.

| Item | Meaning |
| --- | --- |
| rtl/lab01_core.sv | Your edit: replace one incorrect assignment |
| rtl/lab01_top.sv | Supplied mapping: a=SW1, b=SW0; y=LED0 |
| sim/tb_lab01.sv | Four independent expected answers and a watchdog |
| LED2, LED1 | Copies of a and b, to help diagnose mapping errors |
| Four-digit display | Hexadecimal value of the three-bit pattern {a,b,y} |
| BTN center | Reset the display scanner; it does not change the core truth table |

The editable template is intentionally small:

```systemverilog
module lab01_core(input wire a,b,output wire y);
  // TODO: y is one exactly when a and b differ.
  assign y = a & b;  // Deliberate starter bug.
endmodule
```

Do not change the port names or edit the supplied wrapper to hide an incorrect core.

## Prelab predictions

Complete this table before running a tool. Write both the required result and the starter's result. Mark the rows that distinguish the two functions.

| a | b | Required y | Starter y | Distinguishes? |
| --- | --- | --- | --- | --- |
| 0 | 0 | ______ | ______ | ______ |
| 0 | 1 | ______ | ______ | ______ |
| 1 | 0 | ______ | ______ | ______ |
| 1 | 1 | ______ | ______ | ______ |

Explain in one sentence why a single all-zero test is insufficient.

## Laboratory procedure

1. Open the lab folder in a text editor. Locate the core, wrapper and testbench. Find the module instantiated as dut in the testbench. Identify which source describes the circuit and which source generates stimulus.
2. From the student package root run `python scripts/run_lab.py --lab 1` (or `python3` on macOS). With tools supplied through Apio, append `--apio`. The unmodified starter should compile and then fail. Record the input, expected value and observed value reported by the failure. A compiler error is a different problem; do not treat it as the intended failure.
3. Replace the incorrect expression with a circuit that meets every row. Save the source and rerun the same test. Require the printed PASS lab01 result and a successful process exit.
4. Request a waveform with `--waves`. Open build/lab01/student/wave.vcd using GTKWave or another VCD viewer. Locate a transition in a or b, and explain when the combinational result becomes visible in this ideal simulation. Testbench delays describe the experiment, not hardware delay elements.
5. Export the current design with `python scripts/export_project.py --lab 1`. Follow START_HERE to build and upload the generated projects/lab01 project using Apio/openXC7. The optional Vivado Tcl creates a project from these same files. Simulation passing does not itself produce a bitstream.
6. On the board, set SW1 and SW0 to all four combinations. Verify LED1 and LED2 first, then LED0. Fill the observation table. If the inputs look correct but y is wrong, compare source revision and bitstream timestamp before rewiring anything.
7. In a copy, temporarily restore the starter's wrong function and run the test again. Confirm that the checker rejects it. Restore your correct circuit and rerun before submission. Explain which test detected the mutation.

## Evidence and results

| Input a,b | Predicted y | Simulated y | Board LED0 | Matches? |
| --- | --- | --- | --- | --- |
| 00 | ______ | ______ | ______ | ______ |
| 01 | ______ | ______ | ______ | ______ |
| 10 | ______ | ______ | ______ | ______ |
| 11 | ______ | ______ | ______ | ______ |

Record your simulator version, build-tool version, source revision, and one failure message. Keep the final passing log and one labeled waveform. If no board is available, finish simulation and arrange the required board checkoff with the TA; do not report a simulated result as a physical observation.

## Explain and demonstrate

1. What does synthesis produce that the behavioral simulator does not?
2. If a correct simulation accompanies a wrong board output, name two checks that distinguish a source error from a pin/project error.
3. Would replacing this assignment with a software while loop describe the same kind of machine? Explain the role of concurrency.

Show all four cases and explain one deliberately failing case individually. Submit changed RTL, passing test log, the completed table and approximately 150–250 words. Score: specification/prediction 3, correctness evidence 4, board demonstration 2, clear explanation and reproducibility 1. Optional extension: recreate the project from the supplied source and constraints without the export script.

The concepts build on the XUP HDL introduction; this workbook and code are original course exercises. Pin mapping follows the official Digilent Basys 3 master constraints linked in START_HERE.
