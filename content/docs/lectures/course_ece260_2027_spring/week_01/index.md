---
draft: false
title: 'Week 01: From a specification to hardware'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 01 — From a specification to hardware.
tags:
- teaching
- ece260
- lecture notes
weight: 1
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Jan 11, 13, 15 | Theme:** A computer is a physical system implementing a digital contract.

**Outcomes:** Explain levels of abstraction; distinguish combinational from sequential behavior; read a simple HDL module; describe the verification/implementation pipeline; evaluate AI-generated candidates. 

## Monday Jan 11 — What is digital design?


Consider an RF sensor that raises an alert only if a sample exceeds a threshold and the sensor is enabled. What must exist physically between the sensor and an LED?

```text
physical signal → ADC → binary word → comparator → AND → register → output
                                 ↑                    ↑
                              threshold              clock
```

The ADC is outside our digital-design scope. The comparator, logic and register are not software executed in order; they are circuits. Introduce voltage → transistor → gate → Boolean function → RTL → processor/accelerator → application. A 0/1 is an abstraction over voltage ranges, not literally always 0 V/1 V. The abstraction succeeds only when timing and noise margins are satisfied. A processor uses many interconnected combinational and state elements to execute instructions; a dedicated accelerator uses similar elements arranged for a narrower workload.

**Board:** Define valid as V, threshold exceeded as H, fault as F. Alert = V·H·¬F. Write the full truth table. Only (V,H,F)=(1,1,0) alerts; all other seven entries are zero. A sticky alert, unlike that simple equation, needs one bit of state: q_next = (q OR alert) AND NOT clear, with clear having priority. Equal inputs can produce different q depending on old state.

Close with the difference between **function** (what is computed), **microarchitecture** (which blocks, storage and timing implement it), and **technology** (how those blocks are physically realized). An FPGA is reconfigurable; an ASIC has fixed fabricated circuitry, although programmability may be built into its architecture.

### The abstraction ladder, from a transistor to a processor

![Abstraction ladder and verification flow](fig_abstraction.svg)

*Figure 1. Each abstraction hides physical details but creates a contract for the next level. Verification compares behavior against a specification; physical implementation separately checks whether the circuit can meet timing.*

Consider an electronic door lock with four input switches and a green LED. A software solution might poll input, compare a value, and set an output. In hardware a four-bit comparator continuously evaluates the switches; it does not wait for a software instruction. Add a register that remembers an unlock until reset and we now have a system with state.

| Level | Example in our sensor system | Engineering question |
|---|---|---|
| Electrical | Voltage at a MOSFET gate | Is it a valid logic level? |
| Gate | NOT, NAND, AND | What is the truth table? |
| Combinational block | Comparator | What is its function and delay? |
| Sequential block | Alert register | What changes on the active edge? |
| RTL system | Sensor controller | When is each result valid? |
| Processor | Programmable sensor processing | What instructions and resources are needed? |
| Physical chip | Standard cells or FPGA LUTs | Does the design meet area, power and timing? |

#### Worked example: specification, table and state

An alert should be high only when input data are valid, the threshold flag is high, and no fault is present. A second output remembers past alerts until a synchronous reset. Define V, H, F and A.

| V | H | F | A |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 0 |

The first output is computed as `V & H & ~F`. The sticky output is different: after an alert, it stays high even if H becomes 0. At an edge, if clear=1 then sticky=0; otherwise sticky becomes its previous value OR A. At reset the memory is initialized. Distinguish the asynchronous comparator output (subject to propagation delay) from the registered sticky output.

A chip designer specifies not only truth, but also width, signedness, valid data, latency, reset, throughput, and the operating environment. In later weeks we use this same process for ALUs, SPI, memory, processors and matrix engines.

## Wednesday Jan 13 — HDL is a description of concurrent hardware


Translate yesterday's contract into a small module. HDL continuous assignments coexist; order in the listing is not an execution sequence.

```systemverilog
module alert_logic(input logic valid, high, fault,
                   output logic alert);
  assign alert = valid & high & ~fault;
endmodule
```

Show a waveform with valid=1, high=0 initially, then high=1; alert becomes 1 after the modeled delay (zero-delay RTL updates in simulation scheduling, unlike a real gate). Fault set to 1 makes alert 0. Distinguish bitwise & from logical && for vectors: 4'b1010 & 4'b1100 = 4'b1000, whereas both nonzero operands of && yield 1. Explain testbench-only constructs: stimuli, clock generator and display/checks do not describe the DUT hardware.

**Board challenge:** Two implementations of a multiplexer: y=(~s&a)|(s&b) or y=s?b:a. Test all eight combinations and compare. For a=0,b=1, s=0→0 and s=1→1. A simple reference expression and exhaustive test make the comparison independent of code style.

**Demo:** In Vivado or another approved simulator, add a module and testbench, elaborate the hierarchy, change inputs, inspect waveform. Next open synthesized schematic. Show that simulation tests behavior; synthesis maps realizable RTL onto gates or LUTs, implementation places/routes them. Bitstream is for FPGA configuration; GDSII is a layout deliverable, not a bitstream.

### SystemVerilog foundations: write hardware, not a C program

The 2026 lectures introduced the SystemVerilog vocabulary used throughout this course. A module declares a reusable hardware component, its interface and implementation. A module instance creates hardware, not a function call; multiple instances coexist. A packed vector represents bits laid out in a defined order. A slice does not copy data sequentially; it selects wires.

| HDL construct | Hardware interpretation |
|---|---|
| `logic [7:0] a` | Eight bits; a declaration alone does not imply storage |
| `assign y = a & b;` | Bitwise combinational gates |
| `assign y = &a;` | AND-reduction of all bits |
| `assign y = {a[3:0],b[3:0]};` | Wire concatenation |
| `always_comb` | Combinational process; all written signals assigned on all paths |
| `always_ff @(posedge clk)` | Edge-triggered state |
| `<=` in clocked process | Nonblocking assignment; old input/state sampled together |

Legacy Verilog uses `wire`, `reg`, `always @(*)` and `always @(posedge clk)`. In SystemVerilog, use `logic` for a single driver as appropriate; ordinary nets are still necessary for multi-driver resolution. `reg` in legacy code does not automatically create a physical register.

#### Complete implementation and exhaustive testbench

Save these in separate SystemVerilog files. Set `tb_alert` as the simulation top and `alert_monitor` as the synthesis top. The testbench drives inputs away from the sampling edge, predicts outputs independently, and fails on mismatch. Simulation delays and system tasks belong in the testbench, not in the circuit.

```systemverilog
module alert_monitor (
    input logic clk, rst, valid, high, fault,
    output logic alert, sticky
);
    assign alert = valid & high & ~fault;
    always_ff @(posedge clk) begin
        if (rst) sticky <= 1'b0;
        else     sticky <= sticky | alert;
    end
endmodule
```

```systemverilog
`timescale 1ns/1ps
module tb_alert;
    logic clk=0, rst=1, valid=0, high=0, fault=0;
    logic alert, sticky, expected_sticky;
    alert_monitor dut(.*);
    always #5 clk = ~clk;
    initial begin
        @(posedge clk); #1;
        if (sticky !== 0) $fatal(1,"reset");
        expected_sticky=0;
        for (int i=0; i<8; i++) begin
            @(negedge clk);
            rst=0; {valid,high,fault}=i[2:0];
            #1;
            if (alert !== (i==6)) $fatal(1,"truth row %0d",i);
            @(posedge clk); #1;
            expected_sticky = expected_sticky || (i==6);
            if (sticky !== expected_sticky) $fatal(1,"state %0d",i);
        end
        @(negedge clk); rst=1;
        @(posedge clk); #1;
        if (sticky !== 0) $fatal(1,"clear");
        $display("PASS: 8 truth rows and sticky state");
        $finish;
    end
endmodule
```

![DUT and testbench roles](fig_testbench.svg)

*Figure 2. The testbench drives and observes the DUT, then independently predicts the intended output. Only the DUT represents synthesizable hardware.*

#### First tool workflow

1. Open the course's Vivado tutorial; choose the FPGA board or part specified by the lab.
2. Add the DUT as a design source, and the testbench as a simulation source. Check the top module and file type.
3. Run behavioral simulation. Inspect the transcript, zoom to the reset and alert event, and compare the sticky output with the expected state.
4. Synthesize the DUT, inspect the schematic: combinational cells feed one flip-flop. Use device-specific pin constraints only with the actual board documentation.
5. Record tool versions, warnings, input assumptions, and whether a result is simulated, synthesized, or implemented.

**Check your understanding.** If two separate modules compute A+B and C+D, can they operate simultaneously? Yes; both are instantiated circuits. Whether two expressions inside one block end up sharing an adder depends on the microarchitecture and synthesis.

## Friday Jan 15 — Engineering with AI, not trusting AI


Present spec: a 3-input majority voter returns 1 iff at least two inputs are 1. First humans produce expected values (000→0, 001→0, 010→0, 011→1, 100→0, 101→1, 110→1, 111→1). Derive y=ab+ac+bc. An AI may propose y=a&b|c, which passes the other seven binary inputs but fails 001; test all eight rows. Do not ask the same model for both the oracle and solution.

Prompt for a candidate: “Implement a synthesizable one-bit majority voter, combinational only. Use 3 input bits, one output, no inferred latches; include a description of assumptions and no testbench.” Students examine any generated candidate; write the independent table, run test, document failures, and compare schematic. Discuss VerilogEval as a research example of evaluating generated HDL through independent behavioral checks [10]. A high benchmark pass rate does not establish reliability for a new design.

**Live demo:** Show a real lint warning or an instructor-prepared example (missing signal assignment). Ask AI to explain possible causes, then manually inspect HDL and waveform. Do not suppress a warning merely to pass a check. Show the iteration loop:

```text
requirements → reference tests → candidate RTL → lint/simulate
                                       ↑            ↓
                               explain and fix ← counterexample
                                               ↓
                                     synthesize / time / measure
```

**Suggested practice:** Create and simulate a majority voter, submit truth table, waveform, artifact/tool version and one failure case. Optional AI log or manual peer comparison. 
**Exit answers:** A combinational block has no history; a register captures state; simulation does not ensure timing closure. 
**Extension:** Compare a fixed-function accelerator with a software loop; both implement the same mathematical mapping, but throughput and energy differ.

### AI-collaborative engineering: a specification is the authority

A strong prompt includes the required bit widths, reset and interface, and explicitly excludes timing delays/initial stimulus in synthesizable code. For example: "Generate an eight-bit unsigned saturating adder; output the exact sum if it fits, otherwise 255; no sequential state; independent verification required." Do not ask for a performance estimate without a target and measured synthesis or implementation reports.

```systemverilog
module sat_add8(input logic [7:0] a,b, output logic [7:0] y);
    logic [8:0] full_sum;
    assign full_sum = {1'b0,a}+{1'b0,b};
    assign y = full_sum[8] ? 8'hff : full_sum[7:0];
endmodule
```

A naïve generated version may store the sum in eight bits and compare it against 255. That comparison can never detect overflow after truncation. Inputs 250 and 20 are a counterexample: exact 270, wrapped 14, correct saturated 255. An independent checker uses an integer sum and clamps it.

```systemverilog
// Testbench fragment, not synthesis.
for (int ia=0; ia<256; ia++)
    for (int ib=0; ib<256; ib++) begin
        a=ia[7:0]; b=ib[7:0]; #1;
        if (y !== ((ia+ib>255) ? 8'hff : 8'(ia+ib)))
            $fatal(1,"a=%0d b=%0d",ia,ib);
    end
```

This exhaustive test has 65,536 combinations. It is practical for this small circuit but would be infeasible for a large stateful design. Later we use invariants and test sequences, formal verification, and an independent reference model.

**Design notebook.** Save specification, candidate, counterexample, correction, test result, and mapped resource report. Distinguish AI suggestions from your verified conclusions. A passing generated test does not prove correctness if it repeats the design's bug.

**Further hands-on resources used in 2026:** [Code: The Hidden Language of Computer Hardware and Software](https://www.codehiddenlanguage.com/), [Nand2Tetris](https://www.nand2tetris.org/), and the [first-week lecture recording](https://www.youtube.com/watch?v=RtppPuw2Thw). The recording is a historical resource; follow the 2027 syllabus for logistics.

## References and further reading

- [10] Liu et al., [VerilogEval (2023)](https://arxiv.org/abs/2309.07544); Pinckney et al., [Revisiting VerilogEval (2025)](https://www.csl.cornell.edu/~cbatten/pdfs/pinckney-revisiting-verilogeval-todaes2025.pdf). Use as case studies of test-based HDL evaluation, not a model leaderboard.


*2026 teaching emphasis: Introductory lecture, first FPGA modeling and self-checking testbench, SystemVerilog lecture detour and recommended hands-on resources.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

