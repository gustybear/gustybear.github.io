---
type: book
commentable: false
title: "Setup: simulation, bitstream and Basys 3"
summary: "Install the open-source tools, test a design, build its FPGA bitstream, and program a Basys 3."
weight: 1
toc: true
---

[All workbooks](../) · [All starter files](../../../../downloads/ece260-spring2027/ece260-all-starters.zip) · [Download this guide as Markdown](../../../../downloads/ece260-spring2027/student/START_HERE.md)


Spring 2027 laboratory workbooks. Updated December 29, 2026. Basys 3, SystemVerilog and portable simulation. Read this guide before Lab 01.

## 1. What you will build

These 15 workbooks develop digital circuits from small decisions through state machines, arithmetic engines and an accelerator. The final three architecture experiments use supplied processor, pipeline and cache models. Lab 15 occupies two meetings. Each lab has its own complete starting point: unfinished work from one lab does not block the next.

No FPGA or Vivado experience is assumed. The proposed ECE 161 freshman lab is helpful preparation, not a prerequisite for this offering. The same application reappears at a different level: a Pico program uses a peripheral, a 260 circuit implements a mechanism, and a 361 processor controls a subsystem. Spider kit integration belongs to the later system course; no Spider hardware or Pico is required here.

| Lab | Core experiment | Meeting |
| --- | --- | --- |
| 01 | First FPGA: truth table, simulation and board | Jan 12 |
| 02 | Signed and unsigned bit patterns | Jan 19 |
| 03 | Sensor-alarm decisions | Jan 26 |
| 04 | Simplification and exhaustive equivalence | Feb 2 |
| 05 | Priority selection, hierarchy and decoding | Feb 9 |
| 06 | ALU arithmetic and flags | Feb 16 |
| 07 | State, reset and input events | Feb 23 |
| 08 | Binary Simon controller | Mar 2 |
| 09 | Night-lamp PWM | Mar 9 |
| 10 | Shift-add multiplication | Mar 23 |
| 11 | Reliable streams and timing comparison | Mar 30 |
| 12 | Instructions through a supplied processor | Apr 6 |
| 13 | Pipeline interlock and cycle measurements | Apr 13 |
| 14 | Cache locality and conflicts | Apr 20 |
| 15 | EdgeDot-4 serial and parallel hardware | Apr 27 and May 4 |

Dates are the proposed sequence; follow the instructor's published deadlines. There is no meeting on March 16. Labs 12–14 require simulation evidence and include optional Basys 3 showcases of their supplied architecture models.

## 2. A non-Vivado toolchain

The open-source build path is Apio with openXC7. Apio coordinates Yosys synthesis, the Xilinx 7-series place-and-route/bitstream tools supplied by openXC7, and openFPGALoader programming. Basys 3 is an explicitly supported Apio board. Icarus Verilog runs behavioral tests; GTKWave displays waveforms. An editor such as VS Code is optional and does not replace these tools.

| Computer | Assignment workflow | Board workflow |
| --- | --- | --- |
| Windows x86-64 | Apio package tools or standalone Icarus; Python runner | Native Apio/openXC7; install board driver if needed |
| Mac with Apple Silicon | Apio package tools or standalone Icarus; Python runner | Native Apio/openXC7; confirm USB access |
| Intel Mac | Standalone Icarus or course Linux remote computer | Course Linux machine or prepared x86-64 Linux environment; current Apio native bundles do not cover Intel Mac |
| Linux x86-64 | Apio or standalone Icarus; Python runner | Apio/openXC7; USB permissions may need setup |

The supplied starter modules and tests support functional simulation with Icarus. The Apio export follows the current official project format. Physical timing closure, USB programming and board operation must be checked on the actual lab setup; no hardware validation is claimed by the downloadable source package. The same source can be imported into Vivado with the supplied optional Tcl script.

Current official Apio packages target Windows x86-64, macOS ARM64 and Linux x86-64. Check current minimum OS requirements before installation. Do not assume a current Intel-Mac binary or Windows-on-ARM package exists. OSS CAD Suite by itself supplies useful simulation and synthesis tools but does not provide the complete Xilinx 7-series place-and-route flow; openXC7 is also needed.

## 3. Install and check the tools

1. Start with the [Apio 1.7.0 CLI release dated December 18, 2026](https://github.com/FPGAwars/apio/releases/tag/2026-12-18), or the version installed on the course lab machine. Select darwin-arm64 for an Apple Silicon Mac or windows-amd64 for a typical Windows PC. Follow the official installation page for that exact file, including any operating-system permission prompts. Open a new terminal after installation. The Apio bundle has its own Python, but the course scripts need a separately available Python 3 interpreter.
2. Install Python 3 if needed. In the examples below, use `python` on Windows, or `python3` on macOS/Linux. If Windows uses the Python launcher, `py -3` is equivalent. Use a short local folder path outside a cloud-synchronization folder for the working project.
3. Install the tool packages before class, with an internet connection. Run the following checks. The first package download can be large.

```text
apio --version
apio packages install
apio packages list --check
apio raw -- iverilog -V
apio raw -- vvp -V
python --version
```

4. Record the CLI and package versions in your notebook. Pinning the CLI alone does not freeze the tool packages: `apio packages install` obtains the package set selected by Apio's current remote configuration. Keep the same installed set throughout an assignment, especially for timing comparisons. If the package install fails, retain the error for the TA.
5. A standalone Icarus installation is sufficient for every required functional test. Make both `iverilog` and `vvp` available in the terminal. If they are elsewhere, the runner accepts the IVERILOG and VVP environment variables as absolute executable paths. GTKWave is optional for batch tests, but useful for waveforms.

On an Intel Mac, the official Icarus installation guide describes Homebrew and source-build routes. A course Linux account provides a consistent fallback for simulation and FPGA builds. USB passthrough in a virtual machine requires its own pilot; remote compilation does not automatically connect to a board on your desk.

## 4. Run one assignment

Unzip the package. Open a terminal in the `student` directory, the directory containing this guide, `labs`, `common` and `scripts`. Each lab folder contains its individual Markdown workbook, `rtl` starter files, a `sim` testbench and a JSON manifest. A single-lab download has the same layout and includes the shared support files and scripts it needs. Edit only the assigned RTL and any tests you add. The shared display and input wrappers are supplied infrastructure.

With Apio's tool packages:

```text
python scripts/run_lab.py --lab 1 --apio
python scripts/run_lab.py --lab 1 --apio --waves
```

With standalone Icarus, omit `--apio`. Replace 1 with your lab number. The untouched starter is supposed to compile and fail a functional check. Read the first failure, complete the marked TODO, then rerun until the test prints `PASS lab01` (or your lab number) and exits successfully. A compile error, missing tool or timeout is not the intended starter failure.

The runner saves compile and simulation logs in `build/labNN/student`. With `--waves`, it also saves `wave.vcd`. Open that file using GTKWave; with Apio you can use `apio raw -- gtkwave build/lab01/student/wave.vcd`. Select the DUT signals, zoom to the event, and label the accepted transaction or clock edge you are explaining.

Tests use independent tables, mathematical models or architectural scoreboards. Passing them is necessary but not a complete proof. Each workbook asks you to add a discriminating test or diagnose a deliberate fault. Never change an expected value merely to match the DUT. Submit a reproducible source revision, not just a screenshot saying PASS.

## 5. Build and program Basys 3

For any lab, export a snapshot of your current source. Labs 12–14 offer optional board demonstrations while retaining simulation as the required architecture experiment. Then enter the printed project directory. The following example is for Lab 01:

```text
python scripts/export_project.py --lab 1
cd projects/lab01
apio test
apio build
apio report
apio devices scan-usb
apio upload
```

The exporter creates `apio.ini`, copied RTL/testbench files, auxiliary input files and `basys3.xdc`. It reads only the student files inside this package. It renames testbench files to the suffix Apio expects. Edit the original lab source, then export again after a change. Re-exporting replaces the generated rtl/sim copies; do not use those copies as your only edited source. The exporter does not itself synthesize or program the FPGA.

A successful `apio build` produces **`_build/default/hardware.bit`** in that project directory. This `.bit` file is the FPGA configuration binary; it is not a Pico `.uf2` or a processor executable. `apio upload` builds as needed and loads it into volatile FPGA configuration memory through the board's USB-JTAG interface. It disappears when power is removed. You can load an already-built file directly with:

```text
apio raw -- openFPGALoader -b basys3 _build/default/hardware.bit
```

Do not add the flash-programming option for the normal lab checkoff.

Review warnings and the implementation report before uploading. The supplied constraint is a 100 MHz board clock, with a 10 ns period. Report actual resource use and constrained timing; a completed bitstream is not evidence that timing met the requirement. All compared variants must use the same tool versions, device, clock constraint and optimization settings. External switch/button paths are human-operated asynchronous interfaces, not a claim of a synchronous external timing specification.

Connect the Basys 3 using a data-capable USB cable. Use the official board reference for power and programming-jumper positions. On Windows, follow Apio's board-driver instructions for the FPGA interface if the device scan cannot access it; changing a USB driver may affect other FPGA software, so use the TA's tested setup. Do not alter unrelated USB devices. Linux may require the documented USB permission rule. Record the actual board observation independently from the simulation result.

Lab 11 and Lab 15 describe separate supplied top modules for fair hardware comparisons. Pass the specified name with `--top`, and enter the corresponding printed export directory. Labs 12–14 also have board tops that show selected status and cycle counters on the LEDs/display; follow each workbook for their reset and switch controls.

If a lab machine uses Vivado, run the generated `create_vivado.tcl` there using `vivado -mode batch -source create_vivado.tcl`. Open the resulting project, run behavioral simulation, synthesis, implementation and bitstream generation, then use Hardware Manager to program it. The Tcl creates the project; it does not complete those later stages. Use the board top for synthesis and tb_labNN for simulation.

## 6. Board conventions and HDL habits

| Signal or concept | Course convention |
| --- | --- |
| Clock | Basys 3 100 MHz oscillator; never a raw button as a clock |
| btn[0..4] | Center/reset, up, left, right, down |
| Reset | Supplied synchronizer; synchronous active-high core reset unless specified |
| Display | Active-low anodes and segments; seg[6:0]={g,f,e,d,c,b,a}; decimal point off |
| Button event | Synchronize, debounce, then produce one pulse; each solves a different problem |
| Combinational block | Assign every output on every path; avoid unintended latches |
| Clocked state | Nonblocking assignments; updates refer to old state at the active edge |
| Width and signedness | State both explicitly; widen before arithmetic when exact results are required |
| Handshake | Transfer on an edge with valid and ready both high and reset inactive |

A counter reaching a value should produce an enable, not an improvised new clock. Testbench delays are experiment timing, not synthesizable circuit delays. The supplied button stability interval is about 10 ms at 100 MHz. Simulation tests use a shortened interval where needed; do not accidentally program a test-only parameter on the board.

## 7. Freshman bridge and submission

Before Lab 01, spend up to one hour on any unfamiliar item below. Students who completed 161 can reuse their notebooks and Python reference calculations. Everyone meets the same 260 outcomes.

- Convert 0x2A and 0xFF to unsigned decimal; interpret 0xFF as signed eight-bit two's complement. Answers: 42, 255 and -1.
- Predict `127 + 1` with eight-bit signed storage, then compare it with an unbounded Python integer. Stored result: -128; mathematical sum: 128.
- Explain the difference between a button level and one event caused by a press. List what must happen when the button stays held.
- Predict a conditional LED response from a truth table. In 260, identify the hardware inputs and outputs rather than writing a polling loop.
- Save a source revision with Git or the instructor's alternative. Record the changed files and how someone else can rerun the result.

Typical preparation is 30–45 minutes; the meeting is 165 minutes, with about one hour of ordinary cleanup as a design target. Submit the changed RTL/tests, the passing log, completed measurement tables, one useful waveform or board record and 150–250 words of explanation. The instructor may adjust pacing after a pilot. Extensions are optional. If AI is used, record one substantive suggestion, your decision and an independent test that could show the suggestion is wrong.

## 8. Official references and provenance

These workbooks and RTL are original exercises informed by the existing ECE 260 sequence and XUP HDL teaching topics. They do not reproduce XUP solution files. The provided Pico Labs 1–9 and proposed freshman course inform the application bridges; the core needs no Wi-Fi, analog sensor, OLED or external network.

- [Current ECE 260 course and schedule](https://gustybear.github.io/teaching/course_ece260_2027_spring/)
- [ECE 260 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/)
- [AMD/XUP HDL teaching materials](https://www.amd.com/en/corporate/university-program/vivado/vivado-teaching-material/hdl-design.html)
- [Apio installation and platforms](https://fpgawars.github.io/apio/docs/installing-apio-cli/)
- [Apio CLI baseline, 1.7.0 (2026-12-18)](https://github.com/FPGAwars/apio/releases/tag/2026-12-18)
- [Apio project format](https://fpgawars.github.io/apio/docs/project-file/)
- [Apio testbench format](https://fpgawars.github.io/apio/docs/using-testbenches/)
- [openFPGALoader programming commands](https://trabucayre.github.io/openFPGALoader/guide/first-steps.html)
- [Apio quick start](https://fpgawars.github.io/apio/docs/quick-start/)
- [Apio board drivers](https://fpgawars.github.io/apio/docs/board-drivers/)
- [Apio board definitions, including basys3](https://github.com/FPGAwars/apio/blob/main/apio/resources/boards.jsonc)
- [openXC7 distribution and supported platforms](https://github.com/openXC7/distribution)
- [OSS CAD Suite platform coverage](https://github.com/YosysHQ/oss-cad-suite-build)
- [Icarus installation guide](https://steveicarus.github.io/iverilog/usage/installation.html)
- [Basys 3 reference manual](https://digilent.com/reference/_media/reference/programmable-logic/basys-3/basys3_rm.pdf)
- [Digilent Basys 3 master constraints](https://github.com/Digilent/digilent-xdc/blob/master/Basys-3-Master.xdc)

Tool documentation was checked December 29, 2026. Use the same recorded tool and package versions when comparing results; upstream package contents can change.
