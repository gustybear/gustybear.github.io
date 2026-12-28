---
draft: false
title: 'Week 14: Pipelined RISC and hazards'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 14 — Pipelined RISC and hazards.
tags:
- teaching
- ece260
- lecture notes
weight: 14
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Apr 12, 14, 16 | Theme:** Overlap work without changing architectural behavior.

**Outcomes:** Draw a five-stage pipeline and cycle chart; distinguish structural/data/control hazards; design forwarding/stall/flush control; compute CPI and branch prediction costs.

## Monday Apr 12 — The five-stage pipeline


Split instruction into IF(fetch), ID(decode/register reads), EX(ALU/branch in model), MEM(data access), WB(register write). Pipeline registers IF/ID, ID/EX, EX/MEM, MEM/WB hold data, destination register, PC and relevant control/valid. Registers advance simultaneously at clock edges. Even SW and branch flow through a pipeline (many stages unused); valid bits and write controls prevent unintended updates.
```text
         1  2  3  4  5  6  7
ADD      IF ID EX ME WB
SUB         IF ID EX ME WB
AND            IF ID EX ME WB
```
For N independent instructions and K=5 stages ideal cycles N+4; steady CPI→1, not latency 1 cycle. If unpipelined clock is 10ns and balanced stages 2ns+0.4ns overhead, pipeline period 2.4ns, latency 12ns vs 10ns, throughput ~416.7M instructions/s vs 100M/s. For N=20, 24×2.4=57.6ns vs 200ns, speedup ~3.47. Different memory delays, branch/hazards change results. CPU execution time=instruction count×CPI×clock period; do not optimize one metric at expense of others blindly.

Structural hazards arise when simultaneous operations need a resource (single instruction/data memory port). Separate ports or caches, or stall arbitration. A pipelined multiply may have latency 3 cycles but II=1. Distinguish latency (waiting for a result) from capacity. 
**Board:** If data memory stalls 2 extra cycles on 10% of instructions without overlap, additional CPI=.2. Real caches and OoO overlap alter arithmetic.

### Pipeline datapath: latency versus throughput

![Five-stage RISC-V pipeline datapath with registers](fig_pipeline.svg)

*Figure 1. Pipeline registers carry the instruction-specific data/control needed downstream. Some register-file/writeback and branch paths cross stage boundaries. Include a valid bit to distinguish useful instructions from bubbles.*

| Stage register | Selected payload (not exhaustive) |
|---|---|
| IF/ID | PC, instruction, valid |
| ID/EX | PC, operand values, rs1/rs2/rd, immediate, ALU and control, valid |
| EX/MEM | ALU result/address, store data, rd, memory/WB controls, valid |
| MEM/WB | ALU result, memory data, rd, WB selection, RegWrite, valid |

Without hazards, a k-stage pipeline processing n instructions takes n+k−1 cycles in the ideal single-issue model. The 2026 example stage delays were 200/150/180/200/120 ps. Sum=850 ps unpipelined; assume 28 ps register overhead per pipelined stage, period=228 ps. Ideal long-stream throughput speedup 850/228=3.73; single instruction latency=5×228=1140 ps, slower than 850 ps. For 10 instructions, 14×228=3192 ps versus 8500 ps, speedup≈2.66. Throughput, not necessarily latency, improves.

![No-hazard five-stage timing diagram](fig_pipeline_timing.svg)

*Figure 2. Four independent instructions fill, overlap and drain; one finishes each cycle once full. For four instructions, eight cycles total.*

Structural hazard: two instructions need the same limited resource simultaneously, e.g. one single-port memory used for IF and MEM. Use separate instruction/data ports, dual-port memory, or arbitration/stall. A pipeline is not parallel execution of all operations with no dependencies.

## Wednesday Apr 14 — RAW hazards, bypass and stall logic


RAW (read-after-write) true dependence: ADD x5,x1,x2 then SUB x6,x5,x3. Without forwarding SUB's reg read may be old. Bypass from EX/MEM result to ALU input if destination matches rs and RegWrite=1 and rd≠0, or MEM/WB result; prioritize latest matching producer (EX/MEM) when valid and data available. Include store-data and branch operand cases in a real design. Forwarding doesn't change program order, just where value is obtained.
```text
ADD x5     IF ID EX ME WB
SUB x6,x5     IF ID EX ME WB
                       ↑ prior ADD result forwarded into SUB EX
```
Load produces data at end of MEM in conventional model; next EX needs it during same cycle, too soon. Insert bubble: freeze PC and IF/ID; inject invalid into ID/EX; older load proceeds. 
| Instr / cycle | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| LW x5,0(x1) | IF | ID | EX | MEM | WB | | |
| ADD x6,x5,x2 | | IF | ID | ID(stall) | EX | MEM | WB |
| Independent following | | | IF* | IF* | ID | EX | MEM |
| Injected bubble | | | | EX | MEM | WB | |
IF* indicates fetch/hold or retry in a simple fetch design, not multiple accepted copies. At cycle 5 forward LW data from MEM/WB to ADD EX. Detect loaduse = ID/EX.MemRead && ID/EX.rd≠0 && (source_used_rs1 && rd==IF/ID.rs1 OR source_used_rs2 && rd==IF/ID.rs2). Decode source usage; otherwise immediate bits resembling a source cause unnecessary stalls. Flush priority over stall must be specified for older redirect; hold instructions, clear side effects on bubbles.

**Exercise:** ADD x4,x1,x2; ADD x4,x4,x3; ADD x5,x4,x0. Last instruction needs most recent x4. If both EX/MEM and MEM/WB match, newer EX/MEM wins (unless result not available, requiring stall).
WAR and WAW name dependencies generally do not cause hazard in ordinary in-order five-stage with register reads in ID and writes in WB in order; introduced in Week 16 for varied completion/order.

### RAW hazards: forwarding, load-use stall, and store data

For instructions I1 ADD x5,x1,x2 and I2 SUB x6,x5,x3, the consumer needs x5 in EX before I1 reaches WB. Because I1 has already produced the ALU result at the previous EX stage, forward from EX/MEM instead of stale ID/EX operand. A result from an older instruction in MEM/WB is eligible when register matches; if both match, the younger EX/MEM producer takes priority. x0 must never be treated as a producer. For load, EX/MEM contains the effective address, not yet the loaded data: do not forward a load's address as its result.

![Bypass paths and load-use interlock](fig_forward.svg)

*Figure 3. Forward result from EX/MEM if it is an available ALU result or from MEM/WB after result selection. Load-use detection freezes PC and IF/ID and inserts an invalid ID/EX bubble; older stages advance.*

Assume 2'b00 selects original register operand, 10 selects EX/MEM ALU result, 01 selects MEM/WB writeback data. "MEM and WB mode 2" refers to control selection, not two architectural instructions. Forwarded B for arithmetic may also be required for store data before the ALUSrc MUX selects immediate; if store data is forwarded in MEM, explicit additional path and hazard rule are needed.

```systemverilog
module fwd_unit(input logic [4:0] ex_rs1,ex_rs2,
    input logic xm_valid,xm_we,xm_is_load,
    input logic [4:0] xm_rd,
    input logic mw_valid,mw_we,
    input logic [4:0] mw_rd,
    output logic [1:0] forward_a,forward_b);
    function automatic logic [1:0] pick(input logic [4:0] rs);
        if(xm_valid && xm_we && xm_rd!=0 && xm_rd==rs)
            pick=xm_is_load ? 2'b00 : 2'b10;
        else if(mw_valid && mw_we && mw_rd!=0 && mw_rd==rs)
            pick=2'b01;
        else pick=2'b00;
    endfunction
    assign forward_a=pick(ex_rs1);
    assign forward_b=pick(ex_rs2);
endmodule
```

The load match deliberately does not select an older MEM/WB producer; a correct interlock prevents this unavailable younger dependency from reaching EX. In a five-stage pipeline with one-cycle data memory, immediate load-use requires one stall. Detect true sources of consumer (ADDI uses rs1, not rs2 bits; SW uses both).

```systemverilog
assign load_use =
    id_valid && ex_valid && ex_is_load && ex_rd!=0 &&
    ((id_uses_rs1 && id_rs1==ex_rd) ||
     (id_uses_rs2 && id_rs2==ex_rd));

always_ff @(posedge clk) begin
    if(rst) begin pc<=RESET_PC; ifid_valid<=0; idex_valid<=0; end
    else if(redirect) begin
        pc<=target; ifid_valid<=0; idex_valid<=0;
    end else if(load_use) begin
        idex_valid<=0; // hold pc and IF/ID
    end else begin
        pc<=pc+4;
        ifid_valid<=fetch_valid;
        // Capture IF/ID data into ID/EX and fetch into IF/ID here.
        idex_valid<=ifid_valid;
    end
end
```

This is front-end control excerpt, not a complete CPU; older stage registers advance normally in the simplified model unless another downstream stall changes priority. A valid bit gates side effects. Real memory can take variable latency and must backpressure the whole affected chain.

![Load-use timing and dependent store](fig_load_timing.svg)

*Figure 4. LW x5,0(x10) → ADD x6,x5,x7 → SW x6,4(x10). ADD remains in ID while LW finishes MEM; a bubble occupies EX. Forward loaded value from MEM/WB, then ADD result to the store (as supported by the data-path contract).*

Trace with Mem32[100]=8, x7=5, x10=100: load result x5=8; ADD sees 8+5=13; store computes 104 and writes 13. If the pipeline mistakenly forwards the effective address 100 as x5, x6 becomes 105, a detectable counterexample. Test same source and destination, double matches, x0, load-to-store, store address dependency, and bubble side effects.

## Friday Apr 16 — Control hazards, branch prediction and verification


Assume branch resolved in EX. If predict-not-taken but actual taken, younger IF/ID and ID/EX candidates on wrong path must be invalidated, target PC selected. Do not kill branch or older valid results; wrong-path stores must not write memory. Approx penalty two fetch slots in this simplified 5-stage; depends on design. Branch delay slot is an historical ISA technique, not an architectural delay slot in RV32I [9].

Predictor: static not-taken; 1-bit last outcome; 2-bit saturating counter states SN/WN/WT/ST predict N in first two, T in latter two; increment taken, decrement not-taken, saturate. Starting WT, actual T,T,N,T,N,N gives predictions T,T,T,T,T,T; states ST,ST,WT,ST,WT,WN. There are three correct predictions at positions 1,2,4 →3/6; position 3,5,6 mispredict. Loop branch behavior often benefits hysteresis; aliasing and recovery matter. Branch target buffer stores predicted target, separate from direction logic.

**Performance board:** branch fraction .20, misprediction .08, penalty 2 cycles, nonoverlapping extra CPI=.032; base 1→1.032. Add load-use stalls averaging .10/instruction →1.132 under additive no-overlap assumption. Distinguish branch accuracy from total CPI.
**AI verification:** give candidate forwarding logic and ask for tests. Humans independently trace dependencies including double match, x0, load-use where a source field is unused, branch flush while younger load/stall exists. Scoreboard compares architectural commits, not internal speculative values; ensure wrong-path store not applied.
**Suggested practice:** cycle diagrams and a hazard-controller truth table, optionally small provided RTL; score against reference program and report performance counters. 
**Extension:** deeper pipelines may increase branch penalty and clock/power overhead; superscalar and OoO seek instruction level parallelism.

### Control hazards and branch prediction

A branch changes the next PC. If conditional direction/target is resolved in EX, two younger instructions may already occupy ID and IF. On taken branch (when predicted not-taken), redirect PC and clear both younger valid bits. Older operations remain valid. The branch itself may advance with no memory or register effect. Redirect wins over a stall involving only younger wrong-path instructions. If memory responses or exceptions complicate control, define an explicit priority system.

![EX-stage redirect and two younger flushed instructions](fig_flush.svg)

*Figure 5. Taken branch resolves in EX in cycle 3; younger wrong-path instructions in IF and ID are discarded and target fetch starts next cycle. The precise penalty depends on the implementation.*

A one-bit predictor remembers last outcome and mispredicts first and last iterations of typical taken-loop sequence if interleaved. A two-bit saturating counter uses strongly/weakly not-taken, weakly/strongly taken. Increment on taken, decrement on not-taken, saturate; predict taken in states 2,3. It takes two contrary outcomes to move from a strong prediction to the opposite direction. Branch target buffer caches a target; direction and target are distinct. Prediction is speculative; correctness requires squash/recovery on mismatch.

For base CPI=1, 25% loads with 40% immediate-use cause 0.10 stalls/instruction; 20% branches, 10% mispredict rate and two-cycle penalty cause 0.04; estimated CPI=1.14 neglecting overlap and cache misses. At 228 ps average 259.9 ps/instruction. Verify with instruction trace and cycle counter rather than only peak frequency.

**Simulator exercise:** use Ripes single-cycle and five-stage processor configurations, select a short assembly loop and record architectural results, cycles, forwarded values and bubble/flush positions. Compare disabling forwarding. A functional model and timing model must agree on retired register and memory state, not every intermediate speculative value.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).


*2026 teaching emphasis: November/December pipeline datapath, stall, bypass and hazard-control lectures.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

