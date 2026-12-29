# Lab 12 — Instructions through a processor

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab12-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab12/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab12/report-template.md)

**Editable RTL templates:** [`rtl/lab12_decode.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab12/rtl/lab12_decode.sv)  
**Testbench:** [`sim/tb_lab12.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab12/sim/tb_lab12.sv)

**Supplied board adapter:** [`rtl/lab12_top.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab12/rtl/lab12_top.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 13 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_13/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 1: Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) · [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/).

A Pico runs instructions on a fixed processor. Here a supplied instruction-step processor exposes how instruction fields control register, ALU and memory actions.

**Transfer checkpoint:** Connect one software-level operation to its instruction fields and resulting state updates. The educational RISC-V subset differs from the Pico W processor ISA.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027, Tuesday, April 6, 165 minutes, 10 points

## Purpose and preparation

A Pico W runs software on a processor. Today, complete one decoder case inside a supplied processor and connect instructions to changes in registers, memory, and the program counter. Review the Lab 6 ALU and Lab 10 controller/datapath. The instruction table below supplies the background if you have not taken the proposed ECE 161 lab.

By checkoff, decode ADDI, identify its sources and destination, explain which controls permit state changes, verify the supplied program against a hand trace, and distinguish instruction results from implementation cycles.

**Tuesday bridge.** Monday introduces instruction semantics; decoder/datapath lectures follow Wednesday. Read the fields/sign-extension primer before lab. The TA opens with a 15–20 minute ADDI walkthrough. Use the package README to prepare the Windows/macOS simulator. The required instruction trace uses simulation and needs no assembler. An optional Basys 3 demonstration is included; simulation alone establishes no FPGA timing result.

## Files and the bounded student task

| File | Role | Edit? |
| --- | --- | --- |
| `rtl/lab12_decode.sv` | Multi-output combinational instruction decoder | Yes: the ADDI case only |
| `rtl/lab12_cpu.sv` | Supplied instruction-step processor and data memory | No |
| `rtl/lab12_rom.sv` | Supplied instruction ROM | Inspect; use a separate copy for the extension |
| `program.hex` | Human-readable words matching the ROM, in increasing address order | Reference |
| `sim/tb_lab12.sv` | Self-checking testbench and trace output | Add tests; retain supplied tests |

The starter ADDI case compiles but deliberately remains illegal: the program stops early and the checker fails. Preserve the program and tests while correcting the decoder.

From the student package root, run `python scripts/run_lab.py --lab 12`; add `--apio` for Apio-managed tools. The simulation top is `tb_lab12`. The course runner compiles this lab’s RTL and testbench. A successful completed design prints `PASS lab12`; a discrepancy terminates with `$fatal`. Add `--waves` to write `build/lab12/student/wave.vcd`. Keep the log and inspect the waveform in the course viewer. The required architecture evidence remains the simulation trace. For a physical demonstration, use the optional board wrapper and the setup guide after completing the decoder.

## Exact machine contract

This is an educational subset with 32-bit instructions, 32 registers, byte-addressed memory and 32-bit arithmetic. Supported instructions are ADD, SUB, ADDI, LW, SW and BEQ with the encodings used by the supplied decoder and ROM. It is **not** a fully compliant RV32I implementation. There are no interrupts, exceptions, privileged instructions, compressed instructions, misaligned access emulation or operating system.

| Instruction | Architectural action |
| --- | --- |
| ADD rd,rs1,rs2 | rd receives the low 32 bits of rs1+rs2 |
| SUB rd,rs1,rs2 | rd receives the low 32 bits of rs1−rs2 |
| ADDI rd,rs1,imm | rd receives rs1 plus the sign-extended 12-bit immediate |
| LW rd,offset(rs1) | Read one aligned 32-bit word at byte address rs1+offset |
| SW rs2,offset(rs1) | Write rs2 at byte address rs1+offset; no register write |
| BEQ rs1,rs2,offset | If operands match, next PC is current PC+signed offset; otherwise PC+4 |

Reads of x0 return zero and writes to x0 are discarded. For reproducibility, this teaching model clears all other registers on reset. Data memory contains 64 words at byte addresses 0–252. All data accesses must be aligned and inside that range. The implementation’s word-array index is the byte address divided by four. Reset clears the memory except address 4, initialized to `0xA5A5A5A5` as a sentinel.

An unsupported encoding or invalid address stops the machine and raises `illegal_stop`, without a register or memory side effect from that instruction. The PC remains at the failing instruction. This is a teaching stop rule, not a complete architectural trap implementation. The test program uses a valid aligned branch target; a target must be a multiple of four.

Every rising edge with reset inactive and `halted=0` evaluates one instruction. `cycles` counts these evaluation edges, including the final unsupported-instruction attempt. `retired` counts supported, completed instructions only. Reset edges count neither. The instruction and data reads are combinational in this model; the same timing is not assumed for synchronous FPGA block RAM.

## Prelab: derive before editing

1. For `ADDI x5,x0,-1`, fill opcode, funct3, rs1, rd and the 12-bit immediate field. Explain why `0xFFF` must extend to `0xFFFFFFFF`.
2. Fill the ADDI control row: `regwrite`, `memread`, `memwrite`, `memtoreg`, `alusrc`, `branch`, `subtract`, `illegal`.
3. Explain why an opcode-only decoder could accidentally accept an instruction outside this subset. Which additional field distinguishes ADDI from other immediate operations?
4. Calculate `-7+3`, `3-(-7)` and their 32-bit hexadecimal representations.
5. Trace the following program before running the corrected implementation. Leave an explicit mark for each skipped instruction.

| Byte PC | Supplied operation | Prediction |
| --- | --- | --- |
| 0 | ADDI x1,x0,-7 | |
| 4 | ADDI x2,x0,3 | |
| 8 | ADD x3,x1,x2 | |
| 12 | SUB x4,x2,x1 | |
| 16 | SW x3,0(x0) | |
| 20 | LW x5,0(x0) | |
| 24 | ADDI x0,x0,99 | |
| 28 | BEQ x5,x3,+8 | |
| 32 | SW x2,4(x0) | |
| 36 | BEQ x4,x2,+8 | |
| 40 | ADDI x6,x0,42 | |
| 44 | SW x6,8(x0) | |
| 48 | Unsupported `0xFFFFFFFF` | |
| 52 | SW x2,12(x0) | |

The ROM and hex listing are supplied; no assembler is needed. The byte PC and a row number in a hex file are different quantities.

## In-lab procedure

**1. Establish the baseline, about 20 minutes.** Run the untouched starter. Save the failure and identify the instruction at which execution stopped. Inspect `instruction`, decoder control outputs, `pc`, `cycles` and `halted`. State why this is a meaningful expected failure rather than a tool installation problem.

**2. Complete one case, about 35 minutes.** In `lab12_decode.sv`, retain safe defaults. Accept opcode `0x13` only when funct3 is zero. Enable the ALU immediate path and register write, generate the sign-extended immediate, and clear `illegal`. Do not enable a data-memory read/write or a branch. Keep unsupported funct3 values illegal. The decoder is combinational: every output already receives a default, and this task should not create a latch.

**3. Check the instruction contract, about 30 minutes.** Rerun the full test. Explain the effect of `ADDI x0,x0,99`: the decoder recognizes a supported instruction, but the register-file write rule discards its destination write. Identify which component enforces x0 and why setting `illegal` for every instruction with rd=0 would be wrong.

**4. Reconcile the program trace, about 30 minutes.** Compare each predicted state update with the trace and waveform. Find the taken branch, the not-taken branch and the unsupported stop. Verify the sentinel at byte address 4 and the untouched location at byte address 12. Inspect a store and show why it cannot change a register. Record the exact cycle convention rather than describing the CPU as merely “one cycle.”

**5. Add independent evidence, about 25 minutes.** Add at least two decoder checks not copied from a DUT expression: one positive immediate and one negative boundary immediate, or one unsupported funct3 and a zero destination. Choose expected values manually. Preserve every supplied regression. A useful failure experiment changes sign extension to zero extension, records a counterexample, and then restores the correct design.

**6. Checkoff and recovery, about 25 minutes.** Demonstrate a clean run and answer one individual question. If extra debugging is necessary, prioritize the required case and tests; processor extensions are optional.

## Optional Basys 3 demonstration

The supplied `rtl/lab12_top.sv` exposes the processor's final state without adding another decoder exercise. Complete the ADDI TODO and pass the full required testbench before exporting. The program executes automatically at the board clock; it is too fast to observe instruction by instruction on LEDs. Press and release the center button after programming to reset and rerun the ROM.

| Control or output | Meaning |
| --- | --- |
| SW1:0 = 00, 01, 10, 11 | Select PC, instruction, cycles or retired count, respectively |
| SW2 = 0 / 1 | Show the selected value's low / high 16-bit half |
| Four-digit display | Selected half, in hexadecimal |
| LED0 | Processor halted |
| LED1 | Unsupported-instruction stop |
| Center button | Reset and restart the experiment |

Run `python scripts/export_project.py --lab 12` from the student directory, enter the printed project folder, then follow the setup guide to build and program it. Record the selected PC, instruction and two counts, including both halves where needed. Compare them with the final required simulation trace. LED1 is expected at the ROM's intentional unsupported stop, but the same indicator can also light if an incomplete decoder stops too early; the PC and counts distinguish those outcomes. Reset once more and confirm reproducibility.

The required assessment remains the instruction trace and decoder tests. This optional adapter does not convert the educational subset into a complete RISC-V processor. Its functional adapter simulation does not establish place-and-route timing or physical board operation; record the actual build reports and observed behavior separately.

## Results and interpretation

| Observation | Predicted | Measured | Evidence location |
| --- | --- | --- | --- |
| Stop PC and reason | | | |
| Retired instructions / evaluation cycles | | | |
| x1, x3 and x4 | | | |
| x0 after attempted write | | | |
| Words at byte addresses 0, 4, 8, 12 | | | |
| Negative-immediate decoder output | | | |
| Unsupported funct3 side effects | | | |

Answer briefly: Why does a taken branch use the current instruction PC? Why is memory address 8 array index 2? Why does the final unsupported word increase `cycles` but not `retired`? What would have to change before this single-cycle memory model could use synchronous BRAM? Name one defect that the final LED value alone could miss.

## Checkoff, submission and scoring

Submit the changed decoder, added tests, complete checker output, one annotated waveform and 150–250 words explaining one observed failure and its repair. Record the tool version and source revision. If AI assisted, identify one suggestion and the independent evidence used to accept or reject it. Do not use AI-generated agreement as the only reference.

The TA checks a clean `PASS lab12`, your original program trace, an explanation of the control signals for ADDI versus SW, and an individual sign-extension or branch question. Scoring: 3 points specification/control reasoning; 4 independent correctness evidence; 2 reproducible experiment and trace; 1 explanation/reproducibility. A copied solution without an explanation does not satisfy the design-reasoning part.

Optional: modify a separate program and predict its trace. Full processor construction belongs to later ECE 361 work.
