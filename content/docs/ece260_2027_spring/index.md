---
title: "ECE 260 — Lecture Handouts"
subtitle: "Spring 2027 | Modern Digital Systems and Hardware Engineering"
summary: "Student-facing lecture notes, worked examples and design exercises for the full semester."
date: 2026-12-15T00:00:00+00:00
draft: true
authors:
- Yao Zheng
---

# How to use these notes

These are preliminary student-facing handouts, not the final course policy or a substitute for attending lecture. Each meeting introduces a design concept, a worked example and a question to answer independently. Draw the circuit before writing RTL, predict the hardware, test boundary cases, and compare predictions with implementation reports. Unless otherwise stated, all arithmetic examples assume synchronous digital logic and ideal binary simulation. RTL snippets are teaching examples; compile, simulate and inspect synthesis before using them in a project.

# Week 1 — Digital abstraction and RTL {#week-01}

**Outcomes:** distinguish function from implementation; explain the CMOS inverter; recognize combinational RTL.

## Jan 11 — From specifications to silicon

A digital system turns a specification into observable behavior. Separate the specification (what), microarchitecture (how data and control move), RTL (cycle-level behavior), and implementation (cells or FPGA resources). An FPGA uses configurable logic, routing, registers and dedicated blocks; an ASIC uses fabricated standard cells and interconnect.

Example: an eight-bit threshold detector accepts x and produces alarm = 1 when x >= 100. Its specification is independent of implementation; a comparator, subtractor plus carry logic, or LUT network may satisfy it. An output register changes the latency, not the mathematical function.

**In-class task:** draw combinational and registered versions. For inputs 99, 100, 101, mark exactly when the output becomes valid. Define whether x is signed or unsigned.

## Jan 13 — CMOS and digital signals

A CMOS inverter contains a pMOS pull-up and an nMOS pull-down; ideally one conducts in a stable state. A NAND has series nMOS and parallel pMOS; NOR reverses the topology. Real gates have finite propagation delay, finite noise margins and parasitic capacitance. Approximate dynamic switching power is P = alpha C V^2 f, where alpha is the average number of charging transitions per clock, under the stated activity convention.

Worked example: a 10 pF effective capacitance switching with alpha=0.2 at 1 V and 100 MHz consumes approximately 0.2 mW dynamic power. Doubling frequency doubles this estimate; doubling supply voltage quadruples it. This ignores leakage, short-circuit power and voltage-dependent delay.

**Task:** sketch a CMOS NAND; explain why fanout affects delay. Compare dynamic power if supply drops to 0.8 V and frequency stays unchanged.

## Jan 15 — First synthesizable SystemVerilog

A module defines an interface. Continuous assignments and complete combinational procedural assignments describe circuits, not software instructions executed one at a time. Width, signedness, and reset contracts must be explicit.

```systemverilog
module threshold (
  input logic [7:0] x,
  output logic alarm
);
  assign alarm = (x >= 8'd100);
endmodule
```

**Lab:** create a Git repository, simulate all 256 values, synthesize, and identify the inferred comparator or LUT network. Submit source, commands, waveforms, and a short explanation. Do not submit generated tool directories.

# Week 2 — Representation and fixed-point arithmetic {#week-02}

## Jan 20 — Binary, signedness and overflow

An N-bit unsigned value spans 0 to 2^N−1; two's-complement signed values span −2^(N−1) to 2^(N−1)−1. Addition uses the same bit-level operation; interpretation differs. Signed overflow occurs when same-sign operands produce an opposite-sign result; carry-out is not signed overflow.

Example: 8'h7F + 8'h01 = 8'h80. Unsigned 127+1=128 fits; signed 127+1 overflows to −128. Widen before arithmetic when the full result is needed.

```systemverilog
logic signed [7:0] a,b;
logic signed [8:0] sum;
assign sum = $signed({a[7],a}) + $signed({b[7],b});
```

**Task:** predict sum bits and overflow for (−128,−1), (−1,1), (100,100). Write expected values before simulation.

## Jan 22 — Fixed-point, rounding and saturation

Represent a real number as integer code k scaled by 2^−F. For an eight-bit signed format with four fractional bits, range is −8 to 7.9375 and resolution 0.0625. Encode 1.5 as 24 and −0.75 as −12. Their product code −288 has eight fractional bits, representing −1.125. Rescale with a documented rounding rule; an arithmetic right shift rounds toward negative infinity rather than toward zero for negative nonintegral results.

Saturation clamps to the representable range; wraparound discards high bits. For example, integer 140 saturates to signed eight-bit 127 but wraps to −116.

**Lab:** implement a parameterized saturating adder with a widened intermediate; test min/max, exact boundaries, and mixed signs. Compare against a Python model.

# Week 3 — Boolean logic and combinational design {#week-03}

## Jan 25 — Boolean algebra and truth tables

Translate a requirement into truth table, sum of products and simplified expression. A two-input majority-of-three subexpression can be composed as (a&b)|(a&c)|(b&c). De Morgan's laws transform AND/OR under negation; Boolean equivalence is independent of physical delay.

Example: f = ab + a!b simplifies to a. Verify all four input combinations. A don't-care is legal only when the input or output condition is genuinely unspecified; never assume unknown simulation values are automatically safe.

**Task:** design a three-input majority voter, simplify it, and explain how to verify equivalence exhaustively.

## Jan 27 — Muxes, encoders and decoders

A mux selects one data input. A decoder maps a binary address to one-hot selection. A priority encoder resolves multiple asserted inputs and should expose a valid bit for the no-request case. Hardware priority can create a long combinational chain.

```systemverilog
always_comb begin
  y = '0;
  case (sel)
    2'd0: y = a;
    2'd1: y = b;
    2'd2: y = c;
    2'd3: y = d;
    default: y = '0;
  endcase
end
```

**Task:** explain why a missing default or incomplete assignment can infer a latch. Design a four-request priority encoder and test simultaneous requests.

## Jan 29 — Logic synthesis and FPGA LUTs

A k-input LUT realizes any k-input Boolean truth table with 2^k configuration bits; real FPGA LUT packing and routing depend on the device. Synthesis optimizes a network subject to functionality and constraints, then maps it to target resources.

Example: a four-input XOR can fit in one four-input LUT, but a wide reduction can require multiple LUTs and routing levels. Gate count in source is not necessarily mapped area.

**Lab:** compare two equivalent implementations of an eight-input function. Exhaustively test 256 inputs and report LUT count and estimated critical path; explain any identical mapped result.

# Week 4 — Arithmetic architectures {#week-04}

## Feb 1 — Ripple and lookahead carry

A full adder implements s=a xor b xor c_in and c_out=ab+(a xor b)c_in. For bit i, generate g_i=a_i b_i and propagate p_i=a_i xor b_i. Carry recursion is c_(i+1)=g_i+p_i c_i. Expanding c_2 gives g_1+p_1g_0+p_1p_0c_0. Ripple carry has a chain of dependent carries; lookahead computes groups in parallel at additional logic cost.

**Task:** derive c_4; compare its structure to four chained full adders. Explain why dedicated FPGA carry chains may make a simple '+' faster than handwritten lookahead.

## Feb 3 — Multipliers and accumulation

An unsigned multiplier forms shifted partial products and adds them. An N-by-M unsigned product needs N+M bits; signed multiplication also needs a full N+M-bit signed result. A MAC computes acc_next=acc+a*b. For a sum of K signed N-bit by M-bit products, N+M+ceil(log2 K) bits is a conservative accumulator width.

Example: 16 signed INT8 products can use a 20-bit accumulator. The largest positive individual product is 16384 (−128 × −128); sixteen sum to 262144, which exceeds the positive range of a 19-bit signed value.

**Task:** calculate widths for 64 INT8 products; compare repeated addition with a parallel multiplier and DSP mapping.

## Feb 5 — ALU and critical path

An ALU selects operations such as addition, bitwise AND, XOR, and comparison. Separate status flags from data. A critical combinational path may traverse operand mux, arithmetic unit, then output mux. With a 2 ns comparator, 4 ns adder, 1 ns output mux, and 1 ns total register timing overhead, the adder path example gives T >= 6 ns (assuming the stated path excludes any other input mux).

**Lab:** build an eight-bit ALU and compare inferred arithmetic with an explicit implementation. Record functional tests, utilization and timing under the same device/constraints. Explain why the comparison is fair.

# Week 5 — Sequential logic and timing {#week-05}

## Feb 8 — Latches, flip-flops and registers

A level-sensitive latch follows its input while enabled; an edge-triggered flip-flop samples around a clock edge. State changes in a synchronous RTL design are modeled with nonblocking assignments. A register with enable holds its value when enable is false.

```systemverilog
always_ff @(posedge clk) begin
  if (rst) q <= '0;
  else if (en) q <= d;
end
```

**Task:** draw q for a sequence of reset, enable and data values. Explain why using blocking assignments in interacting clocked processes can cause simulation races.

## Feb 10 — Setup and hold

For a same-clock register path and zero skew/uncertainty, setup requires T_clk >= t_cq,max + t_comb,max + t_setup. Hold requires t_cq,min + t_comb,min >= t_hold. Positive capture-clock skew can help setup and hurt hold; real static timing uses clock uncertainty and path-specific arrival/required times.

Worked example: t_cq,max=0.6 ns, combinational max=3.8 ns, setup=0.4 ns gives T>=4.8 ns or f<=208.3 MHz before margin. If min delays sum to 0.25 ns and hold is 0.35 ns, hold slack is −0.10 ns. Lowering clock frequency does not repair this same-edge hold violation.

**Task:** compute setup/hold slack for a second path and identify the correct remedy for each type of violation.

## Feb 12 — Reset, counters and timing reports

Synchronous reset is sampled with the clock; asynchronous reset can act independently but its deassertion must be managed to meet recovery/removal constraints. Define reset polarity and initialization. For a modulo-10 counter, reset to zero and wrap explicitly at nine rather than relying on four-bit overflow at fifteen.

**Lab:** add a clock constraint, synthesize/implement, inspect worst negative slack and path endpoints. Compare counter variants. A positive setup slack does not prove CDC or functional correctness.

# Week 6 — FSMs and synchronization {#week-06}

## Feb 17 — Moore, Mealy and FSM coding

A Moore output depends on state; a Mealy output depends on state and current inputs. Split next-state logic from state update. Specify behavior for invalid states, reset, and every input combination.

```systemverilog
typedef enum logic [1:0] {IDLE, RUN, DONE} state_t;
state_t s, ns;
always_ff @(posedge clk)
  if (rst) s <= IDLE; else s <= ns;
always_comb begin
  ns = s;
  case (s)
    IDLE: if (start) ns = RUN;
    RUN: if (last) ns = DONE;
    DONE: ns = IDLE;
    default: ns = IDLE;
  endcase
end
assign busy = (s == RUN);
assign done = (s == DONE);
```

**Task:** draw the transition graph and timing for start and last asserted in successive cycles. Define whether start while busy is accepted or ignored.

## Feb 19 — Metastability and clock-domain crossing

An asynchronous transition near a sampling edge can create metastability. A two-flop synchronizer reduces (but cannot eliminate) the probability that metastability propagates. Use the receiving clock and appropriate implementation attributes/constraints. It is appropriate for a sufficiently stable single-bit level, not an arbitrary pulse or a multibit bus.

A pulse may be missed; use a toggle or request/acknowledge protocol. A multibit word requires a coherent transfer mechanism, not independent bit synchronizers. Asynchronous FIFO design is optional advanced material.

**Lab:** synchronize a button level and edge-detect it, then use a counter-based debounce if needed. Simulation cannot realistically demonstrate analog metastability; discuss the physical risk separately.

# Week 7 — Register-transfer-level architecture {#week-07}

## Feb 22 — Datapath and controller

Begin with an interface contract, block diagram, and cycle schedule. The datapath contains registers, arithmetic, muxes and status flags; the controller determines enables, select signals and state transitions. Identify inputs that may change while busy.

Example: a four-element dot product uses registers for accumulator and index, operand storage or a streaming interface, multiplier and adder. States IDLE, ACCUMULATE, DONE control clearing, consuming operands and publishing the result.

**Task:** create a control table listing acc_clear, acc_enable, index_enable and done for each state.

## Feb 24 — Multicycle design and resource sharing

If one MAC accepts one pair per cycle, K pairs require K accepted cycles plus setup/output overhead. Stalls increase elapsed time; do not increment the index without consuming a pair. Nonblocking assignments use pre-edge values, so on the final pair publish acc+product or wait until the updated accumulator is available.

**Task:** trace K=3 with products 2, −6 and 9; insert a one-cycle stall. Show accumulator values and valid output. Compare one shared MAC with three parallel multipliers.

## Feb 26 — Integration and Midterm I review

Work from specification to architecture to RTL and tests. Review signedness, combinational completeness, setup/hold, FSM traces and resource sharing. A design that passes ordinary vectors but fails reset or extreme values is incorrect.

**Practice:** design a four-cycle unsigned maximum finder with start, input-valid and done; define accepted inputs and reset behavior. Draw its datapath and controller, compute latency for no stalls, and propose six tests.

**Lab:** implement a sequential MAC with an independent model. Midterm I provisionally February 26–28; details in the final course announcement.

# Week 8 — Verification as an engineering discipline {#week-08}

## Mar 1 — Reference models and directed tests

Verification asks whether the implementation meets the specification. A reference model should be structurally independent from the RTL, e.g., mathematical integer arithmetic rather than copied RTL. Test reset, extremes, legal and illegal protocol combinations, and transition boundaries. A testbench should report failure automatically.

```systemverilog
initial begin
  a = 8'd99; #1;
  assert (!alarm) else $fatal(1, "99 should not alarm");
  a = 8'd100; #1;
  assert (alarm) else $fatal(1, "100 should alarm");
end
```

This delay-based example is simulation-only. Use clock-aware sampling in sequential tests.

## Mar 3 — Randomized tests and scoreboards

A scoreboard tracks expected transactions. On an accepted input, compute and enqueue the expected output; on an accepted output, dequeue and compare. Randomize values and stall patterns using reproducible seeds. Directed corner cases remain necessary because rare extremes may be missed.

Example: if inputs [2,3] and [4,5] enter a two-stage adder pipeline, expect outputs 5 and 9 in order, not necessarily on fixed cycles under backpressure.

**Task:** write pseudocode for a queue-based scoreboard and define what happens if reset flushes in-flight transactions.

## Mar 5 — Assertions and elementary formal reasoning

An assertion describes a required invariant. In ready/valid flow, the producer must keep valid and payload stable during a stall.

```systemverilog
assert property (@(posedge clk) disable iff (rst)
  valid && !ready |=> valid && $stable(data));
```

Simulation checks observed traces. Formal property checking can explore all legal behaviors within stated assumptions/bounds (or prove unbounded properties with suitable engines). Avoid claiming a bounded pass is a complete proof.

**Lab:** introduce a deliberately incorrect design (e.g., update data during a stall). Write a test and assertion that expose it, record the failing trace, and fix the RTL.

# Week 9 — Pipelining and parallelism {#week-09}

## Mar 8 — Latency and throughput

Latency measures time from acceptance to completion; throughput measures completed results per unit time. A pipeline splits long logic into stages separated by registers. Its steady-state initiation interval (II) may be one cycle even with multi-cycle latency. Frequency is constrained by the slowest stage and register overhead.

Example: two combinational blocks of 6 ns and 4 ns with 1 ns overhead give 11 ns unpipelined, or 7 ns pipelined assuming no added routing delay. Pipeline latency is 14 ns, but throughput improves from 90.9 to 142.9 million results/s if II=1.

**Task:** compute both metrics for a three-stage design; discuss why more stages can increase latency.

## Mar 10 — Valid propagation and pipeline alignment

In an always-advancing pipeline, every data stage has an associated valid bit. Reset clears validity, and any sideband information (tag, sign, mode) must travel with the corresponding data. When introducing stalls, all related state must move together under the correct enable; a shift-only valid chain is not an elastic pipeline.

**Task:** trace a two-stage pipeline with valid inputs 1,0,1,1. Add a downstream stall; explain why a nonstallable pipeline needs sufficient buffering or an explicit no-stall contract.

## Mar 12 — Spatial parallelism and architecture tradeoffs

Four MAC lanes ideally process four operand pairs per cycle, but data supply and reduction can limit throughput. A 32-bit memory port can deliver four INT8 operands per cycle; each MAC needs two operands, so both vectors require additional bandwidth or local reuse.

**Lab:** compare sequential and pipelined arithmetic designs with identical arithmetic width and test vectors. Report cycles, clock period, throughput and FPGA resources. Distinguish theoretical throughput from measured throughput under stalls.

# Week 11 — Memory and FIFO {#week-11}

## Mar 22 — Registers, register files and synchronous RAM

Registers are individual state elements; register files expose indexed ports; SRAM/FPGA BRAM provides denser storage with device-specific ports and timing. A synchronous read samples address at the edge and produces the registered value after that edge. Define read-during-write semantics explicitly; do not assume all targets behave identically.

```systemverilog
logic [15:0] mem [0:255];
always_ff @(posedge clk) begin
  if (we) mem[waddr] <= wdata;
  if (re) rdata <= mem[raddr];
end
```

This describes old-data behavior in ordinary RTL simulation for a same-address read/write. Confirm the actual inferred primitive supports the intended behavior.

**Task:** calculate storage capacity and compare a register array with BRAM; predict a two-cycle read trace.

## Mar 24 — Synchronous FIFO

A FIFO preserves insertion order and decouples producer/consumer timing. For depth D, maintain read/write pointers and occupancy in 0..D. Enqueue only if not full; dequeue only if not empty. Decide explicitly whether a full FIFO allows simultaneous pop and push. For non-power-of-two depth, wrap explicitly.

Example: D=4, occupancy=2. Push only →3; pop only →1; both accepted →2; neither →2. The occupancy counter needs three bits, while each pointer needs two.

**Lab:** implement a single-clock FIFO with defined read latency and full/empty behavior. Test wraparound, full, empty, simultaneous operations, reset, and order using a scoreboard. Optional: prove occupancy bounds and no underflow/overflow for legal transfers.

# Week 12 — Digital interfaces {#week-12}

## Mar 29 — Ready/valid contract

A transfer occurs at the rising edge when ready AND valid are asserted. The producer may assert valid without waiting for ready and must hold its payload while stalled; the consumer controls ready. Define reset semantics and avoid combinational cycles between connected modules.

Example: valid=1 for cycles 1–4; ready=0,0,1,1. Two items transfer, at edges 3 and 4. The first payload must remain stable through edge 3. The next item may appear after edge 3.

**Task:** draw a timeline for a producer and consumer with random readiness; count transfers rather than cycles.

## Mar 31 — Backpressure and elastic buffering

A one-entry registered buffer holds a payload and valid bit. With simultaneous replacement allowed, in_ready = !full || out_ready; on an accepted input write data and set full; on an accepted output without input clear full. Otherwise retain state. The combinational ready path may become long when many buffers are chained; an advanced skid buffer or registered-ready design can break it.

**Task:** trace empty→full→stall→simultaneous push/pop. Explain why simply setting full to in_valid every cycle loses data.

## Apr 2 — UART and buses; Midterm II review

UART is asynchronous serial communication, commonly with an idle-high line, start bit, data bits LSB first and stop bit; receiver sampling must tolerate clock mismatch. A memory-mapped bus instead transfers addresses, data and control using a defined transaction protocol. UART can transport bytes for a host interface; ready/valid can connect internal datapaths.

Example: 115200 baud, 8N1 requires 10 serial bits per byte, giving at most 11520 bytes/s before higher-layer overhead. This is far below a typical internal FPGA datapath.

**Lab:** compose a FIFO and ready/valid endpoint, use a supplied UART or simulated host adapter. Test backpressure. Midterm II provisionally April 2–4.

# Week 13 — Introductory RISC-V datapath {#week-13}

## Apr 5 — Instruction-set architecture versus hardware

An ISA defines programmer-visible registers, operations and instruction encodings. The microarchitecture determines the internal implementation. RV32I uses 32-bit integer registers x0–x31, with x0 hardwired to zero, and a 32-bit base instruction encoding. In an R-type instruction, opcode is bits [6:0], rd [11:7], funct3 [14:12], rs1 [19:15], rs2 [24:20], funct7 [31:25].

Example: 0x002081B3 encodes add x3,x1,x2. With x1=7 and x2=9, x3 becomes 16, regardless of whether the implementation uses a single-cycle or multicycle datapath.

**Task:** decode fields and determine how to distinguish ADD from SUB. Consult the official ISA specification.

## Apr 7 — Instruction decode and ALU

Decode instruction fields into control signals: register write enable, ALU operation, operand select, and next-PC behavior. An I-type arithmetic instruction has a sign-extended 12-bit immediate. Unsupported instructions must not accidentally write state.

```systemverilog
assign imm_i = {{20{instr[31]}}, instr[31:20]};
```

**Task:** design a control table for ADD, SUB, AND and ADDI. Test a negative immediate and destination x0. Distinguish arithmetic signedness from the modular bit-level addition used by RV32I.

## Apr 9 — A minimal execution unit

Compose decoder, two-read/one-write register file, ALU and writeback mux. For this teaching unit, instructions are supplied directly and only a specified subset is implemented. Define illegal-instruction behavior. A full CPU also requires PC, fetch, memory and control.

**Lab:** implement a supplied RV32I arithmetic subset, use directed instruction sequences and check the register state after each writeback. Do not build a full pipelined CPU in this course. Submit accelerator project specification and interface.

# Week 14 — System integration and HW/SW co-design {#week-14}

## Apr 12 — Multicycle processor example

A simple multicycle processor may have FETCH, DECODE, EXECUTE, MEMORY and WRITEBACK states. Reuse functional units across cycles while preserving intermediate values. Loads wait for memory response; stores write only when the interface accepts the transaction. Instruction latency depends on instruction type and memory behavior.

**Task:** compare ADD and load cycle schedules using a one-cycle synchronous memory; name registers needed to retain instruction, operands, address and data. Detailed hazards and cache design belong in ECE 361.

## Apr 14 — Memory-mapped I/O

A peripheral appears as addressable registers. A simple accelerator might expose CONTROL at 0x00, STATUS at 0x04, DATA at 0x08 and RESULT at 0x0C. Specify access width, alignment, reset, busy/done semantics, and whether reads/writes have side effects. Do not treat this illustrative address map as a standard.

Example: software writes DATA, writes START, polls STATUS.DONE, and reads RESULT. A new START while BUSY must have defined behavior (ignore, reject, or queue).

**Task:** define a register map and a transaction trace for a four-element dot product. Identify potential races if DONE clears on read.

## Apr 16 — Hardware/software contracts

Use a driver or Python model that follows the same register/stream protocol as hardware. Host software supplies data and controls orchestration; hardware handles repetitive computations. Total acceleration includes transfer and setup overhead, not only compute time.

**Lab:** connect your arithmetic block to a supplied control/interface shell. Demonstrate reset, one transaction, repeated transactions and invalid requests. Optional: use a real FPGA host connection if the board and toolchain are available.

# Week 15 — Digital signal processing and AI acceleration {#week-15}

## Apr 19 — FIR filters and dot products

An FIR filter is y[n]=sum(k=0..K−1) h[k]x[n−k]. A neural-network dense layer similarly uses weighted dot products, plus bias and optional activation. Both share MAC structures. The FIR input delay line stores previous samples; the dense-layer input vector may be buffered.

Example: x=[3,−2,1,4], w=[2,5,−1,3] gives dot product 6−10−1+12=7. Use widened signed arithmetic and declare scaling.

**Task:** map the computation to a sequential MAC and a four-lane parallel architecture; count multiplications and additions.

## Apr 21 — Quantization and accumulation

For symmetric quantization, real x≈s_x q_x and w≈s_w q_w. Accumulate integer products in a wider register; the result is approximately s_x s_w sum(q_x q_w). Requantization applies a chosen scale, rounding and saturation; zero-point handling is required for asymmetric quantization.

Example: with s_x=1/16, s_w=1/8 and integer dot=128, the real estimate is 1.0. For K=16 INT8, use a conservative 20-bit signed accumulator. Include bias at compatible scale if used.

**Task:** derive the minimum safe width for a specified K and operand range. Compare fixed-point error with resource savings. Test −128×−128 explicitly.

## Apr 23 — Accelerator microarchitecture

The required project is a vector dot-product engine, not a complete neural network. Choose sequential, pipelined, or parallel architecture. Store/reuse inputs and weights, use a controller and explicit result-valid signaling. In a streaming version, count only accepted operands. A final output must survive downstream backpressure.

**Lab:** integrate the engine. Verify signed extreme values, zero, K=1, back-to-back jobs and stalls. Measure compute cycles and end-to-end transfer cycles. Optional: matrix multiplication or systolic array.

# Week 16 — FPGA-to-ASIC and PPA {#week-16}

## Apr 26 — Implementation flow

The FPGA flow is elaboration → synthesis → mapping/placement/routing → timing analysis → bitstream → board test. ASIC flows include cell mapping, floorplanning, placement, clock-tree synthesis, routing and sign-off. RTL is portable in principle, but memory/DSP macros, reset choices, technology libraries and physical constraints differ.

**Task:** match RTL constructs to FPGA resources and standard-cell equivalents. Identify why an FPGA LUT count cannot be directly translated into ASIC gate area or mm².

## Apr 28 — Timing closure and design tradeoffs

Timing reports identify startpoint, endpoint, data delay, clock path and slack. Try architecture-level changes: pipeline a long combinational path, reduce fanout, improve locality, or use hard arithmetic blocks. Adding pipeline registers changes latency and requires corresponding control/verification changes.

Example: design A uses 100 LUTs at 100 MHz, II=1; design B uses 160 LUTs at 160 MHz, II=1. B improves ideal throughput 60% at 60% more LUTs; whether it is preferable depends on area, power and latency constraints.

**Task:** for a design with II=2 and 200 MHz, compute effective throughput and compare against A and B.

## Apr 30 — Measuring PPA and reproducibility

Report target device, tool version, clock constraint, synthesis/implementation settings, resource utilization and timing report. Separate requested frequency from achieved timing. Estimated power depends on assumed activity, voltage and environment; it is not equivalent to measured board power. Compare only equivalent functions, precision and interface contracts.

**Lab:** produce a baseline and one optimized variant, both tested with identical vectors. Show latency, II, Fmax estimate, LUT/FF/DSP/BRAM and estimated power if available. Justify tradeoffs. Optional instructor demo: open-source ASIC flow with an appropriate library; not a required tape-out.

# Week 17 — Design defense and review {#week-17}

## May 3 — System demonstration

Show the specification, architecture and implementation. Demonstrate one normal transaction, a corner case, and a stall or repeated job. Explain an actual timing path and at least one bug found by verification. Report both correctness and performance; do not hide failing cases.

**Individual defense:** every student should be able to explain signed widths, state transitions, handshake rules and the performance calculation. Explain any AI-generated code and how it was validated.

## May 5 — Cumulative final review

Practice reading a specification, deriving Boolean logic, interpreting signed arithmetic, tracing nonblocking assignments, computing setup/hold, drawing a controller, checking ready/valid waveforms, reasoning about memory and FIFO, and comparing PPA. Explain which claims are backed by simulation, synthesis, static timing or formal verification.

**Practice problem:** design a streaming signed dot product for K=4. Draw the datapath and FSM, choose widths, define reset and handshake behavior, trace a stall and a final product of −128×−128, propose a reference model and three assertions, and compare a serial MAC with a four-lane design. Keep the output stable until accepted.

Study period May 6–7. Final exam date/time conditional on confirmed section schedule; see syllabus.

# Project checklist and report template

- **Specification:** operand widths/scales, vector length, transaction and reset behavior, latency assumptions.
- **Architecture:** datapath/control/queue block diagram and cycle-level behavior.
- **Verification:** independent model, directed corners, randomized tests and seed, assertions, failing trace and fix.
- **Implementation:** target FPGA and tool version, timing constraint, post-implementation slack, LUT/FF/DSP/BRAM, power assumptions if reported.
- **Comparison:** baseline and optimized architecture; calculate throughput = clock frequency / initiation interval; state where data movement limits results.
- **Demo and defense:** repeatable test, demonstrated output, individual explanation, AI-use disclosure where allowed.

# Supplementary reading

- [MIT Computation Structures](https://6191.mit.edu/)
- [MIT Digital Systems Laboratory](https://fpga.mit.edu/)
- [Stanford Digital System Design](https://bulletin.stanford.edu/courses/ee-108)
- [UC Berkeley EECS 151](https://www-inst.eecs.berkeley.edu/~eecs151/sp26/)
- [Harris & Harris RISC-V digital design resources](https://pages.hmc.edu/harris/ddca/ddcarv.html)
- [RISC-V ISA specifications](https://riscv.org/technical/specifications/)
- [AMD Vivado documentation](https://docs.amd.com/)
- [Verilator documentation](https://verilator.org/guide/latest/)
- [cocotb documentation](https://docs.cocotb.org/)
- [YosysHQ formal verification documentation](https://symbiyosys.readthedocs.io/)
