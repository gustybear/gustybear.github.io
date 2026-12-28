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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Jan 11, 13, 15 | Theme:** A computer is a physical system implementing a digital contract.

**Outcomes:** Explain levels of abstraction; distinguish combinational from sequential behavior; read a simple HDL module; describe the verification/implementation pipeline; evaluate AI-generated candidates. 

## Monday Jan 11 — What is digital design?


Open with an RF sensor that raises an alert only if a sample exceeds a threshold and the sensor is enabled. Ask what must exist physically between the sensor and an LED. Draw:

```text
physical signal → ADC → binary word → comparator → AND → register → output
                                 ↑                    ↑
                              threshold              clock
```

The ADC is outside our digital-design scope. The comparator, logic and register are not software executed in order; they are circuits. Introduce voltage → transistor → gate → Boolean function → RTL → processor/accelerator → application. A 0/1 is an abstraction over voltage ranges, not literally always 0 V/1 V. The abstraction succeeds only when timing and noise margins are satisfied. A processor uses many interconnected combinational and state elements to execute instructions; a dedicated accelerator uses similar elements arranged for a narrower workload.

**Board:** Define valid as V, threshold exceeded as H, fault as F. Alert = V·H·¬F. Ask students to write the full truth table. Only (V,H,F)=(1,1,0) alerts; all other seven entries are zero. A sticky alert, unlike that simple equation, needs one bit of state: q_next = (q OR alert) AND NOT clear, with clear having priority. Show examples where equal inputs produce different q.

Close with the difference between **function** (what is computed), **microarchitecture** (which blocks, storage and timing implement it), and **technology** (how those blocks are physically realized). An FPGA is reconfigurable; an ASIC has fixed fabricated circuitry, although programmability may be built into its architecture.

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

## References and further reading

- [10] Liu et al., [VerilogEval (2023)](https://arxiv.org/abs/2309.07544); Pinckney et al., [Revisiting VerilogEval (2025)](https://www.csl.cornell.edu/~cbatten/pdfs/pinckney-revisiting-verilogeval-todaes2025.pdf). Use as case studies of test-based HDL evaluation, not a model leaderboard.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
