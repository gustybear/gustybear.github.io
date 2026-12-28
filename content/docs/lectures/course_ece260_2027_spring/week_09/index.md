---
draft: false
title: 'Week 09: Registers, counters, serial links and CDC'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 09 — Registers, counters, serial links and CDC.
tags:
- teaching
- ece260
- lecture notes
weight: 9
---

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Mar 8, 10, 12 | Theme:** Moving and storing data reliably is as important as computing it.

## Connection to the course

**Builds on:** [Week 8](../week_08/) used a controller and previewed a byte register, shifter and bit counter. Week 7 established the timing and metastability rules.

**This week:** Develop those reusable primitives and connect their logical behavior to actual serial-interface timing.

**Next connection:** After spring recess, [Week 11](../week_11/) combines registers, counters, control and ready/valid interfaces into scheduled datapaths and a FIFO.

### Learning goals

- Design enabled registers, modulo counters and shift registers, including their boundary cases.
- Interpret SPI sample/launch edges and distinguish protocol faults from electrical faults.
- Explain Gray code and safe event/word transfer across clock domains; identify when buffering or acknowledgment is needed.

## Monday Mar 8 — Registers, counters and shifters

### A register stores a word

An N-bit register uses N storage bits. A load enable selects new data or feedback, either through a mux or a dedicated flip-flop enable. When enable is low, the word holds its previous value.

![Register with feedback MUX, counter, and serial shift register](fig_registers.svg)

*Figure 1. A D register selects new data or feedback; a counter feeds Q+1 back into the register, and a shift register moves each old bit into its adjacent position.*

### Count accepted events and define wraparound

For a 2-bit enabled binary counter, q0 toggles if enable, q1 toggles if enable AND old q0. Hence D0=q0 XOR en, D1=q1 XOR (en·q0). A mod-10 counter needs 4 bits, with explicit wrap at 9 and a recovery policy for unused states 10–15. A tick is a one-cycle event at wrap, not a clock to distribute in ordinary RTL.

```systemverilog
module decade(input logic clk,rst,en,
    output logic [3:0] q, output logic tick);
    always_ff @(posedge clk) begin
        if(rst) begin q<=0; tick<=0; end
        else begin
            tick<=0;
            if(en) begin
                if(q==9) begin q<=0; tick<=1; end
                else if(q>9) q<=0;
                else q<=q+4'd1;
            end
        end
    end
endmodule
```

At enable samples starting from q=8, the first edge gives 9,tick=0; second gives 0,tick=1; next disabled edge remains 0,tick=0. Asynchronous ripple counters clock each stage from another stage; transient bit patterns appear due to cumulative delay. In FPGA RTL, use a common clock and synchronous enables, not ripple clocks unless a deliberately engineered clocking solution is needed.

For a modulo-M counter with M>1, the minimum width is ceil(log2 M). Define wrap at M−1 and decide whether unused encodings require recovery. The decade example recovers from 10–15 when enabled; when disabled, it holds.

#### Worked example: one millisecond tick

At 100 MHz, counting 0 through 99,999 takes 100,000 clocks, or 1 ms. Seventeen bits are required because 2^16 < 100,000 ≤ 2^17. Use the tick as a clock enable/event in the same clock domain, not as an ordinary fabric-distributed clock.

```systemverilog
always_ff @(posedge clk) begin
  if (rst) begin count <= '0; tick <= 1'b0; end
  else begin
    tick <= 1'b0;
    if (count == 17'd99999) begin count <= '0; tick <= 1'b1; end
    else count <= count + 17'd1;
  end
end
```
Trace count=99998→99999 (tick0)→0 (tick1)→1 (tick0). Output pulse is one cycle. If reset near edge must follow synchronous timing rules.

### Shift bits and choose the direction

Shift example q<= {q[2:0],serial_in}: old q0 goes to q1, and new input enters q0. From 0000, inputs 1,0,1,1 produce 0001,0010,0101,1011. A rotate returns bits around, arithmetic shift replicates sign on right shift when signed, logical shift fills zeros. A serial-in/parallel-out shift register converts time-ordered bits into a word; a parallel-in/serial-out shift register loads a word, then shifts one bit per clock. The controller must agree on MSB-first/LSB-first.

```systemverilog
module shift4(input logic clk,rst,load,shift,serial_in,
    input logic [3:0] parallel_in,
    output logic [3:0] q, output logic serial_out);
    assign serial_out=q[3];
    always_ff @(posedge clk) begin
        if(rst) q<='0;
        else if(load) q<=parallel_in;
        else if(shift) q<={q[2:0],serial_in};
    end
endmodule
```

Test loading and shifting concurrently (load has priority), reset, and shift with known old data. This is a reusable datapath primitive, useful for SPI transmission.

For an 8-bit MSB-first receiver, q_next={q[6:0],bit_in}. Starting at 00000000, the eight samples 1,0,1,1,0,0,1,0 reconstruct 0xB2. The transmitter and receiver must agree on bit order and on which event causes a shift.

### Check: PWM at its boundary

a PWM generator counts 0…255; high iff count<duty for 8-bit duty. Duty=64 produces 25% high; duty=255 gives 255/256 not 100%. If full-scale must reach 100%, need explicit mode or 9-bit duty. A useful example of boundary contracts.

## Wednesday Mar 10 — SPI waveforms: why a correct simulation fails on a PCB

### Establish the protocol before diagnosing a waveform

Draw CS_n, SCLK, MOSI and MISO; identify the sampling and launch edges. The following conceptual diagrams are not calibrated measurements. CPOL determines idle polarity; CPHA selects the leading or trailing sampling edge.

![Mode-0 SPI transaction, launch and sample edges](fig_spi.svg)

*Figure 2. CS_n frames the transaction; Mode 0 has idle-low clock, samples on rising edges and normally changes data on falling edges. Device-specific setup, hold and chip-select requirements must come from its data sheet.*

| Mode | CPOL | CPHA | First (leading) edge | Sample edge |
|---:|---:|---:|---|---|
| 0 | 0 | 0 | rising | rising |
| 1 | 0 | 1 | rising | falling |
| 2 | 1 | 0 | falling | falling |
| 3 | 1 | 1 | falling | rising |

A clock leading/trailing edge is defined relative to its idle polarity. CPHA=0 samples on the leading edge, CPHA=1 samples on trailing edge. Verify actual target timing; controller and peripheral must agree, and the first bit in CPHA=0 must already be stable at the first sample edge.

### Recognize eight failure mechanisms

![Eight conceptual SPI failure waveforms](fig_spi_failures.svg)

*Figure 3. Original pedagogical redraws based on the eight conceptual failure cases analyzed in 2026, not calibrated measurements or screenshots. Each panel labels the observable symptom.*

#### 1. Rounded clock (RC “shark fin”).

Driver resistance and load capacitance limit charging rate. V(t)=VDD(1−exp(−t/RC)); 70% takes 1.204RC. For R=1 kΩ, C=100 pF, τ=100 ns, 70% requires 120 ns. At 10 MHz half-cycle 50 ns, an isolated rise from zero reaches only 39% of VDD. Use a suitable output driver and lower capacitive loading. Model long/fast traces as transmission lines rather than only capacitance.

#### 2. Slow rise and fast fall (open drain).

The NMOS actively discharges, but the pull-up resistor passively charges. Verify whether the hardware really supports open-drain and the required pull-up values. SPI generally uses push-pull clock/data; a mistaken mode/direction can produce asymmetric edges.

#### 3. Ringing and overshoot.

An electrically long trace or impedance discontinuity reflects part of the incident edge. A ringing clock crossing a threshold more than once can create extra counted edges. Measure near receiver, use appropriate probing and controlled termination/geometry; assess permitted voltage limits from data sheet.

#### 4. Crosstalk.

Capacitive/inductive coupling from a fast adjacent clock can induce a transient on data. Errors occur if induced spikes cross the threshold during the sampling window. Keep return paths continuous, improve routing, spacing, termination and sample timing.

#### 5. Bus contention/high-Z.

Two selected peripherals can drive MISO oppositely, producing ambiguous level and excessive current. A deselected peripheral should release MISO if specified. Ensure CS selections are exclusive; inspect each driver separately and check enable timing. High-Z is not a high level.

#### 6. Ground bounce/supply droop.

Simultaneous switching through package/interconnect inductance creates voltage shift approximately L·di/dt; supply impedance can cause droop. Probe ground and supply locally, improve decoupling and return path; not every noisy waveform is caused by the same mechanism.

#### 7. Wrong sampling edge or setup/hold violations.

Signals may look square but sample at the data transition. Use correct CPOL/CPHA and compare data-valid intervals against the receiving edge. A half-cycle budget: at 20 MHz half is 25 ns; peripheral clock-to-data 12 ns, flight/settling 5 ns, setup 4 ns, skew margin 2 ns total 23 ns, slack only 2 ns. At 25 MHz half 20 ns fails by 3 ns. This is illustrative, not a particular part's specification.

#### 8. Premature deassertion of CS_n.

Software sees transmit FIFO empty while shift register is still sending the final word. CS released before final clock or required hold interval truncates transaction. Wait for the documented transfer-complete/busy status, not merely input FIFO empty.

In the RC example, the 39% level assumes an isolated rise from zero; it is not a full periodic steady-state waveform. At a 10 MHz clock, the 50 ns half-period is shorter than the 120 ns required to reach 70% of VDD under that model.

As a separate setup check, data arriving 1 ns before a rising sample edge fails a 3 ns setup requirement by 2 ns. Slowing the clock can help when launch and sample occur on opposite edges; it need not help if both change together.

### Use measurements to distinguish hypotheses

Troubleshooting table:

| Observation | Possible explanation | Independent check |
|---|---|---|
| Rounded “shark-fin” edges | RC loading / weak drive | Probe receiver, compare rise time and load |
| Slow rise vs fast fall | Open drain vs push-pull | Check pin mode and pull-up |
| Overshoot/ringing | Reflections, poor termination/probing | Probe correctly; compare trace length/drive/termination |
| Glitches on adjacent signal | Crosstalk or supply bounce | Observe quiet victim, ground/power and neighboring edges |
| MISO intermediate voltage | Contention, bad CS or high-Z without bias | Select one device; confirm direction and idle mode |
| One-bit shifted word | Wrong mode, first-bit setup or frame issue | Compare exact edges and first bit |
| Last bit/byte absent | CS too early or transfer not actually done | Check busy/complete and frame timing |

RC model and measurement must be matched to edge time and electrical length. An oscilloscope probe can itself load a circuit. Digital analyzer sees threshold transitions, scope shows analog behavior. Neither alone establishes root cause.

A calibrated scope at the receiving pin can show thresholds, setup and edge quality; a logic analyzer decodes logical symbols but may hide analog defects. Use short probe return and account for probe capacitance. Change one hypothesis at a time. Lowering clock can improve some timing/RC problems but does not prove the actual cause; contention and voltage violations may persist.

### HDL receiver: separate frame validity from byte assembly

The following small teaching block assumes CS_n and MOSI are properly timed to a clean SCLK, and frame ends always include CS_n returning high long enough for the asynchronous clear. Output byte and one-SCLK-cycle strobe are in the SCLK domain; a separate valid/ready handshake is required to safely consume them elsewhere. It reports each full byte during a long selected frame; CS_n clears a partial byte or strobe. Do not assume every SPI device uses this framing.

```systemverilog
module spi_rx_mode0(input logic sclk,cs_n,mosi,
    output logic [7:0] byte_data, output logic byte_valid);
    logic [7:0] sh;
    logic [2:0] count;
    always_ff @(posedge sclk or posedge cs_n) begin
        if(cs_n) begin sh<=0; count<=0; byte_valid<=0; byte_data<=0; end
        else begin
            sh<={sh[6:0],mosi};
            byte_valid<=(count==3'd7);
            if(count==3'd7) byte_data<={sh[6:0],mosi};
            count<=count+3'd1;
        end
    end
endmodule
```

**Output lifetime:** this teaching block clears the output byte and strobe when CS_n rises. Downstream logic must capture the result while selected, or use a persistent mailbox architecture. It is a byte-assembly example, not a complete SPI-to-system-clock interface.

**Reset timing:** CS_n high asserts the asynchronous clear. Falling CS_n selects the frame and releases that clear; this release must satisfy recovery/removal timing relative to the first rising SCLK edge. A production design follows the device interface, clock constraints and reset plan.

### Check: choose the next diagnostic measurement

| Case | Next check |
|---|---|
| Only rising clock edges are rounded | Inspect pull-up/open-drain configuration. |
| Data glitches correlate with SCLK | Measure at the receiver and adjacent traces. |
| Removing one peripheral restores MISO | Inspect contention and selection. |
| Failure begins above a particular rate | Check setup/hold and electrical settling. |
| Early CS rise loses the last bit | Distinguish transmit-buffer-empty from shift-complete. |

## Friday Mar 12 — Gray code, CDC and ordering

### Encode adjacent counts with Gray code

Binary-to-Gray conversion is g=b XOR (b>>1). Decode with prefix XOR: b[MSB]=g[MSB], then b[i]=b[i+1] XOR g[i]. Binary 0111→1000 changes four bits; the corresponding Gray transition 0100→1100 changes one.

Adjacent counts in a cyclic power-of-two Gray sequence differ by one bit, including wraparound. Arbitrary jumps need not. Combinational conversion can glitch as binary bits settle; register a Gray value in its source domain before using it for a crossing.

```systemverilog
module gray_convert #(parameter int N=4)(
    input logic [N-1:0] b,g,
    output logic [N-1:0] gray,bin);
    assign gray=b^(b>>1);
    always_comb begin
        bin[N-1]=g[N-1];
        for(int i=N-2;i>=0;i--) bin[i]=bin[i+1]^g[i];
    end
endmodule
```

**Check:** connect the converter outputs appropriately and verify bin(gray(b))=b for every input code.

### Transfer a complete word with a handshake

![Request/acknowledge held-data mailbox](fig_cdc.svg)

*Figure 4. Source holds the multi-bit word stable and toggles a request; destination synchronizes the request and captures the bus only once its bundled-data timing requirement is guaranteed. Acknowledgement is synchronized back before the source changes the data.*

The source latches the payload and toggles req only when no transaction is outstanding. The destination synchronizes req, detects its change and captures the held word after the required bundled-data timing margin. It returns an acknowledgment; the source synchronizes that acknowledgment before overwriting the payload. Define reset alignment and timing constraints explicitly.

### Choose a strategy for pulses and streams

**Pulse example:** source emits one-cycle pulse 5ns wide into 20ns clock period. It can fall wholly between edges. Two FFs don't guarantee capture. Toggle handshake helps only if source waits for ack; two rapid toggles may cancel.

A toggle is a persistent change of state, not a one-clock high pulse. It can convey events if successive changes are separated enough to be observed. For a producer that may otherwise outrun the receiver, use acknowledgment with rate control, or a FIFO sized for the traffic contract.

An asynchronous FIFO has separate read/write clocks and clock-local full/empty decisions. It commonly synchronizes Gray-coded pointers; it does not simply synchronize each data bit independently. Constrain pointer inter-bit skew so the destination does not mix multiple source transitions. The full asynchronous FIFO implementation is an extension.

### Check the CDC contract

**AI critique:** “use two synchronizers for a data bus” is incomplete. Ask students for counterexample and safe redesign, with assumptions. For hardware beyond class, use vetted CDC IP and CDC tools.
**Suggested practice:** shift register and programmable counter plus logic-analyzer-style trace; design event handshake or conceptual CDC map. No required assignment during spring recess.
**Extension:** compare local clock synchronization with communication/collective barriers in large-scale AI training; the common principle is ordering and wait costs, not identical circuitry.

A button, an interrupt, SPI and an asynchronous FIFO have different interface contracts. Choose a CDC strategy for the actual contract instead of applying two flip-flops indiscriminately.

*2026 teaching emphasis: October SPI waveform analysis, registers/counters/shift registers and CDC.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
