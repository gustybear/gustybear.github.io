---
draft: false
title: 'Week 09: Registers, counters, serial links and CDC'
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

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Mar 8, 10, 12 | Theme:** Moving and storing data reliably is as important as computing it.

**Outcomes:** Design enabled registers, counters, shifters; interpret serial timing waveforms; explain Gray encoding and safe event/bus transfer; estimate buffering demand.

## Monday Mar 8 — Registers, counters and shifters


N-bit register uses N storage bits, a load enable through feedback mux or dedicated FF enable. Counter next-state Q_next = enable ? Q+1 : Q. Mod-M counter resets/wraps at M−1; width ceil(log2 M), for M>1. For modulo 10, 4 bits, valid states 0–9; invalid 10–15 must be handled if required. At 100 MHz, a count of 0…99999 produces a tick every 100000 cycles =1ms; width 17 (2^16<100000≤2^17). Counter uses synchronous clock enable to avoid clock glitch issues; not a new asynchronous clock domain.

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

Shift-in: serial input enters low bit in MSB-first receive, q_next={q[6:0],bit_in}. Starting 00000000, input sequence 1 0 1 1 0 0 1 0 reconstructs 0xB2 after eight shifts. For load parallel and serial shift, define control priority. 
**Board:** a PWM generator counts 0…255; high iff count<duty for 8-bit duty. Duty=64 produces 25% high; duty=255 gives 255/256 not 100%. If full-scale must reach 100%, need explicit mode or 9-bit duty. A useful example of boundary contracts.

### Enabled registers, decimal counters and shift directions

![Register with feedback MUX, counter, and serial shift register](fig_registers.svg)

*Figure 1. A D register selects new data or feedback; a counter feeds Q+1 back into the register, and a shift register moves each old bit into its adjacent position.*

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

## Wednesday Mar 10 — SPI waveforms: why a correct simulation fails on a PCB


Revisit the SPI case study (conceptual screenshots, not calibrated measurements). Draw clock, CS_n, MOSI, MISO and sample/shift edge. CPOL determines idle, CPHA determines sample-edge selection relative to leading/trailing transitions; verify device-specific timing. In mode 0, input is sampled on rising SCLK; data changes around falling edge. If data changes just 1ns before a rising edge but receiver demands 3ns setup, fail by 2ns. Slower clock can help if timing derives from opposite edges, not if data and sample change together.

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

**Board:** At 10 MHz half-period 50ns, output R≈1kΩ and C=100pF gives τ100ns, threshold .7VDD≈120ns for isolated rising step; receiver may never see sufficient high during phase. Not a full periodic steady-state waveform. Suggest lower frequency and correct driver/termination as discriminating experiments.

### SPI waveform laboratory — eight failure mechanisms from October 2026

![Mode-0 SPI transaction, launch and sample edges](fig_spi.svg)

*Figure 2. CS_n frames the transaction; Mode 0 has idle-low clock, samples on rising edges and normally changes data on falling edges. Device-specific setup, hold and chip-select requirements must come from its data sheet.*

| Mode | CPOL | CPHA | First (leading) edge | Sample edge |
|---:|---:|---:|---|---|
| 0 | 0 | 0 | rising | rising |
| 1 | 0 | 1 | rising | falling |
| 2 | 1 | 0 | falling | falling |
| 3 | 1 | 1 | falling | rising |

A clock leading/trailing edge is defined relative to its idle polarity. CPHA=0 samples on the leading edge, CPHA=1 samples on trailing edge. Verify actual target timing; controller and peripheral must agree, and the first bit in CPHA=0 must already be stable at the first sample edge.

![Eight conceptual SPI failure waveforms](fig_spi_failures.svg)

*Figure 3. Original pedagogical redraws based on the eight conceptual failure cases analyzed in 2026, not calibrated measurements or screenshots. Each panel labels the observable symptom.*

1. **Rounded clock (RC “shark fin”).** Driver resistance and load capacitance limit charging rate. V(t)=VDD(1−exp(−t/RC)); 70% takes 1.204RC. For R=1 kΩ, C=100 pF, τ=100 ns, 70% requires 120 ns. At 10 MHz half-cycle 50 ns, an isolated rise from zero reaches only 39% of VDD. Use a suitable output driver and lower capacitive loading. Model long/fast traces as transmission lines rather than only capacitance.
2. **Slow rise and fast fall (open drain).** The NMOS actively discharges, but the pull-up resistor passively charges. Verify whether the hardware really supports open-drain and the required pull-up values. SPI generally uses push-pull clock/data; a mistaken mode/direction can produce asymmetric edges.
3. **Ringing and overshoot.** An electrically long trace or impedance discontinuity reflects part of the incident edge. A ringing clock crossing a threshold more than once can create extra counted edges. Measure near receiver, use appropriate probing and controlled termination/geometry; assess permitted voltage limits from data sheet.
4. **Crosstalk.** Capacitive/inductive coupling from a fast adjacent clock can induce a transient on data. Errors occur if induced spikes cross the threshold during the sampling window. Keep return paths continuous, improve routing, spacing, termination and sample timing.
5. **Bus contention/high-Z.** Two selected peripherals can drive MISO oppositely, producing ambiguous level and excessive current. A deselected peripheral should release MISO if specified. Ensure CS selections are exclusive; inspect each driver separately and check enable timing. High-Z is not a high level.
6. **Ground bounce/supply droop.** Simultaneous switching through package/interconnect inductance creates voltage shift approximately L·di/dt; supply impedance can cause droop. Probe ground and supply locally, improve decoupling and return path; not every noisy waveform is caused by the same mechanism.
7. **Wrong sampling edge or setup/hold violations.** Signals may look square but sample at the data transition. Use correct CPOL/CPHA and compare data-valid intervals against the receiving edge. A half-cycle budget: at 20 MHz half is 25 ns; peripheral clock-to-data 12 ns, flight/settling 5 ns, setup 4 ns, skew margin 2 ns total 23 ns, slack only 2 ns. At 25 MHz half 20 ns fails by 3 ns. This is illustrative, not a particular part's specification.
8. **Premature deassertion of CS_n.** Software sees transmit FIFO empty while shift register is still sending the final word. CS released before final clock or required hold interval truncates transaction. Wait for the documented transfer-complete/busy status, not merely input FIFO empty.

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

**Important:** this design clears the output byte on deselection, so downstream logic must capture it while selected or use a different mailbox architecture. CS_n deassertion/async-clear release and the incoming SCLK must meet the implementation's recovery/removal constraints. A production design follows the device interface, constraints and reset plan.

**Diagnosis:** case A clock edges rounded only on rising → inspect pull-up/open-drain; case B glitches correlated with SCLK → measure at receiver and adjacent traces; case C removing one peripheral restores MISO → inspect contention/selection; case D failure starts above certain rate → check setup/hold and electrical settling; case E last bit lost with early CS rise → distinguish buffer-empty from shift-done.

## Friday Mar 12 — Gray code, CDC and ordering


Gray conversion g=b XOR (b>>1). 4-bit binary 7=0111→0100, 8=1000→1100 (one-bit transition). Decode by prefix XOR: b3=g3, b2=b3 XOR g2, etc. Gray counter values differ by one bit for adjacent counts, including cyclic power-of-two wrap; not a guarantee that arbitrary changes are one-bit. A combinational Gray conversion can glitch if raw bits change at different times; register it at source and constrain crossing/skew appropriately.

**Handshake:** source latches payload and toggles req only when not outstanding; destination synchronizes req, detects change, captures held stable payload after sufficient timing margin, toggles/updates ack; source synchronizes ack before overwriting data. Requires reset alignment and defined timing/bundled data constraints. Asynchronous FIFO uses separate clock-domain read/write pointers, commonly Gray pointer synchronization, full/empty in local domains; not simply independently synchronized data bits. Teach concept; full async FIFO implementation is extension.

**Board:** source emits one-cycle pulse 5ns wide into 20ns clock period. It can fall wholly between edges. Two FFs don't guarantee capture. Toggle handshake helps only if source waits for ack; two rapid toggles may cancel. 
**AI critique:** “use two synchronizers for a data bus” is incomplete. Ask students for counterexample and safe redesign, with assumptions. For hardware beyond class, use vetted CDC IP and CDC tools. 
**Suggested practice:** shift register and programmable counter plus logic-analyzer-style trace; design event handshake or conceptual CDC map. No required assignment during spring recess.
**Extension:** compare local clock synchronization with communication/collective barriers in large-scale AI training; the common principle is ordering and wait costs, not identical circuitry.

### Gray code and clock domain crossing

![Request/acknowledge held-data mailbox](fig_cdc.svg)

*Figure 4. Source holds the multi-bit word stable and toggles a request; destination synchronizes the request and captures the bus only once its bundled-data timing requirement is guaranteed. Acknowledgement is synchronized back before the source changes the data.*

Binary-to-Gray conversion g=b XOR (b>>1), Gray-to-binary b[MSB]=g[MSB], b[i]=b[i+1] XOR g[i]. Gray coding a counter reduces bit change count between adjacent codes, useful for FIFO pointer crossing. Example binary 0111→1000 changes four bits; Gray 0100→1100 changes one bit. Gray alone does not guarantee CDC safety: synchronize Gray pointer bits, constrain inter-bit skew so destination doesn't observe multiple source transitions incorrectly, and use an asynchronous FIFO algorithm with separate read/write clocks.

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

Verify loopback bin(gray(b))=b for every code. In a source-domain pulse transfer, a one-cycle toggle can be used when events are separated enough to be observed; for arbitrary event rate use acknowledgment or FIFO. Independently synchronizing eight data wires does not ensure an atomic word. A button, external interrupt, SPI and asynchronous FIFO are different interfaces; select appropriate CDC strategy rather than applying the two-flop synchronizer indiscriminately.


*2026 teaching emphasis: October SPI waveform analysis, registers/counters/shift registers and CDC.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

