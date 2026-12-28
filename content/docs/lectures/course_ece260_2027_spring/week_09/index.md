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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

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

## Friday Mar 12 — Gray code, CDC and ordering


Gray conversion g=b XOR (b>>1). 4-bit binary 7=0111→0100, 8=1000→1100 (one-bit transition). Decode by prefix XOR: b3=g3, b2=b3 XOR g2, etc. Gray counter values differ by one bit for adjacent counts, including cyclic power-of-two wrap; not a guarantee that arbitrary changes are one-bit. A combinational Gray conversion can glitch if raw bits change at different times; register it at source and constrain crossing/skew appropriately.

**Handshake:** source latches payload and toggles req only when not outstanding; destination synchronizes req, detects change, captures held stable payload after sufficient timing margin, toggles/updates ack; source synchronizes ack before overwriting data. Requires reset alignment and defined timing/bundled data constraints. Asynchronous FIFO uses separate clock-domain read/write pointers, commonly Gray pointer synchronization, full/empty in local domains; not simply independently synchronized data bits. Teach concept; full async FIFO implementation is extension.

**Board:** source emits one-cycle pulse 5ns wide into 20ns clock period. It can fall wholly between edges. Two FFs don't guarantee capture. Toggle handshake helps only if source waits for ack; two rapid toggles may cancel. 
**AI critique:** “use two synchronizers for a data bus” is incomplete. Ask students for counterexample and safe redesign, with assumptions. For hardware beyond class, use vetted CDC IP and CDC tools. 
**Suggested practice:** shift register and programmable counter plus logic-analyzer-style trace; design event handshake or conceptual CDC map. No required assignment during spring recess.
**Extension:** compare local clock synchronization with communication/collective barriers in large-scale AI training; the common principle is ordering and wait costs, not identical circuitry.

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
