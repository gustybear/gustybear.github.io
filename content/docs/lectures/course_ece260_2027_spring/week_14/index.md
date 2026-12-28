---
draft: false
title: 'Week 14: Pipelined RISC and hazards'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Apr 12, 14, 16 | Theme:** Overlap work without changing architectural behavior.

## Connection to the course

**Prerequisite:** Week 13 established instruction semantics, register-file behavior and single-cycle/multicycle datapaths. Each instruction must still produce that same architectural result.

**This week:** Overlap different instructions while carrying their operands, destination IDs, controls and validity through stage registers.

**Next:** Week 15 replaces the simple memory-latency assumption with caches and a hierarchy. Memory stalls will connect processor timing to data movement.

### Learning goals

- Draw a five-stage pipeline and distinguish instruction latency from throughput.
- Diagnose structural, data and control hazards in a cycle-by-cycle trace.
- Derive forwarding, load-use stall and branch-flush control.
- Calculate execution time and CPI under stated memory and branch assumptions.

## Monday Apr 12 — The five-stage pipeline

### Establish the timing model first

Use a single-issue, in-order, five-stage teaching machine with one instruction admitted per cycle when unstalled. Instruction and data access use separate ports. Register reads occur in ID; register writes occur in WB. Assume each memory access finishes within its assigned stage and use a defined register-file write/read or WB-to-ID bypass convention when both occur in one cycle.

An ALU result is available after EX; a loaded value is available after MEM. A conditional branch resolves in EX. These assumptions determine the forwarding, stall and flush counts below. Variable-latency memory or different stage boundaries require different control.

### Follow the instruction through stages

| Stage | Work |
|---|---|
| IF | Fetch the instruction using PC |
| ID | Decode and read source registers |
| EX | Perform ALU operation, calculate address or resolve branch |
| MEM | Access data memory when needed |
| WB | Select and write the register result when enabled |

![Five-stage RISC-V pipeline datapath with registers](fig_pipeline.svg)

*Figure 1. Pipeline registers carry the instruction-specific data/control needed downstream. Some register-file/writeback and branch paths cross stage boundaries. Include a valid bit to distinguish useful instructions from bubbles.*

| Stage register | Selected payload (not exhaustive) |
|---|---|
| IF/ID | PC, instruction, valid |
| ID/EX | PC, operand values, rs1/rs2/rd, immediate, ALU and control, valid |
| EX/MEM | ALU result/address, store data, rd, memory/WB controls, valid |
| MEM/WB | ALU result, memory data, rd, WB selection, RegWrite, valid |

Stage registers advance together at clock edges. Stores and branches can pass through later stages without using them; their valid bits and write controls prevent unintended updates. A bubble is not an instruction that may accidentally write state.

### Worked cycle chart: fill, overlap and drain

![No-hazard five-stage timing diagram](fig_pipeline_timing.svg)

*Figure 2. Four independent instructions fill, overlap and drain; one finishes each cycle once full. For four instructions, eight cycles total.*

For n independent instructions in a k-stage pipeline, ideal completion takes **n+k−1 cycles**. With k=5, steady-state CPI approaches one, but each instruction still spans five stages.

Using stage delays 200/150/180/200/120 ps and 28 ps register overhead, the pipeline period is max(stage delay)+overhead = **228 ps**. The unpipelined sum is 850 ps. Long-stream throughput improves by 850/228≈3.73, while one instruction's latency becomes 5×228=1140 ps rather than 850 ps. For ten instructions, 14×228=3192 ps versus 8500 ps gives speedup≈2.66.

### Checkpoint: calculate a second configuration

An unpipelined design takes 10 ns/instruction. Balanced pipeline stages take 2 ns plus 0.4 ns overhead, so period=2.4 ns and instruction latency=12 ns. For 20 independent instructions, 24×2.4=57.6 ns versus 200 ns gives speedup≈3.47. Steady throughput is about 416.7 million instructions/s versus 100 million/s.

Use **execution time = instruction count × CPI × clock period**. Improving one factor while worsening another need not improve execution time.

### Structural hazards and resource capacity

A structural hazard occurs when simultaneous operations require the same limited resource, such as a single memory port for both IF and MEM. Separate ports, dual-port memory, or arbitration/stalling can resolve the conflict.

A pipelined multiplier may have three-cycle latency but initiation interval II=1: one result takes three cycles, while new work can start each cycle. If data memory adds two nonoverlapped stall cycles on 10% of instructions, it adds 0.2 to CPI. Real caches and out-of-order execution may overlap delays, so state the model before adding penalties.

## Wednesday Apr 14 — RAW hazards, bypass and stall logic

### Identify the value each consumer needs

A RAW (read-after-write) dependence means an instruction needs a previous instruction's result. For `ADD x5,x1,x2` followed by `SUB x6,x5,x3`, SUB needs the new x5 in EX before ADD reaches WB. Forward the completed ALU result from EX/MEM instead of using the stale register value saved in ID/EX.

An older result in MEM/WB is another source. If both match, EX/MEM is the younger producer and takes priority. Require valid, RegWrite and rd≠0; x0 never supplies a produced value. An EX/MEM load contains an **address**, not loaded data, so that address must not be forwarded as the register result.

![Bypass paths and load-use interlock](fig_forward.svg)

*Figure 3. Forward result from EX/MEM if it is an available ALU result or from MEM/WB after result selection. Load-use detection freezes PC and IF/ID and inserts an invalid ID/EX bubble; older stages advance.*

### RTL reference: forwarding selection

| Select | Source |
|---|---|
| 00 | Original ID/EX register operand |
| 10 | Available EX/MEM ALU result |
| 01 | MEM/WB selected writeback result |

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

A matching EX/MEM load deliberately prevents selection of an older MEM/WB value for the same destination. The interlock must keep this unavailable younger dependency from reaching EX. Forwarding changes where a value comes from; it does not change the program's required dependence.

Forwarded B may supply **store data before** the ALUSrc mux selects an immediate for address calculation. Branch comparisons also need current operands. If store data is instead forwarded in MEM, include that additional path and its hazard rule explicitly.

### Worked load-use trace

In the stated timing model, a load produces data at the end of MEM. The immediately following dependent instruction would need it during EX in that same cycle. Insert one bubble: hold PC and IF/ID, invalidate the next ID/EX entry, and let older stages advance.

| Instr / cycle | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| LW x5,0(x1) | IF | ID | EX | MEM | WB | | |
| ADD x6,x5,x2 | | IF | ID | ID(stall) | EX | MEM | WB |
| Independent following | | | IF* | IF* | ID | EX | MEM |
| Injected bubble | | | | EX | MEM | WB | |
IF* indicates fetch/hold or retry in a simple fetch design, not multiple accepted copies. At cycle 5 forward LW data from MEM/WB to ADD EX. Detect loaduse = ID/EX.MemRead && ID/EX.rd≠0 && (source_used_rs1 && rd==IF/ID.rs1 OR source_used_rs2 && rd==IF/ID.rs2). Decode source usage; otherwise immediate bits resembling a source cause unnecessary stalls. Flush priority over stall must be specified for older redirect; hold instructions, clear side effects on bubbles.

![Load-use timing and dependent store](fig_load_timing.svg)

*Figure 4. LW x5,0(x10) → ADD x6,x5,x7 → SW x6,4(x10). ADD remains in ID while LW finishes MEM; a bubble occupies EX. Forward loaded value from MEM/WB, then ADD result to the store (as supported by the data-path contract).*

With Mem32[100]=8, x7=5 and x10=100, the load produces x5=8, ADD produces x6=13, and SW writes 13 to address 104. Forwarding address 100 as the load result would incorrectly make x6=105. Use this as a concrete failing test.

### RTL reference: load-use interlock and redirect priority

Decode which source fields an instruction actually uses. ADDI uses rs1 but not rs2; immediate bits that resemble rs2 must not cause a false stall. SW uses both a base and store data under this forwarding contract.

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

This excerpt controls the front end; it is not a complete CPU. Older stage registers advance in the stated one-cycle-memory model. Valid bits gate side effects. A real memory response may take longer, requiring downstream backpressure and an explicit priority between redirects, exceptions and stalls.

### Checkpoint: newest producer wins

Trace `ADD x4,x1,x2; ADD x4,x4,x3; ADD x5,x4,x0`. Explain which x4 the last instruction needs and why EX/MEM wins a double match unless its result is unavailable.

Test x0, unused source fields, load-to-store data, store-address dependence, branch operands and bubble side effects. WAR and WAW are name dependencies; they do not normally create hazards in this fixed-order five-stage model. Week 16 examines the timing/order changes that make them relevant.

## Friday Apr 16 — Control hazards, branch prediction and verification

### Redirect and flush only younger work

When a branch predicted not-taken resolves taken in EX, two younger instructions can occupy ID and IF. Redirect the PC and invalidate those younger instructions. Keep the branch and older results valid. In particular, a wrong-path store must never reach an enabled memory write.

![EX-stage redirect and two younger flushed instructions](fig_flush.svg)

*Figure 5. Taken branch resolves in EX in cycle 3; younger wrong-path instructions in IF and ID are discarded and target fetch starts next cycle. The precise penalty depends on the implementation.*

This model loses two fetch slots; the penalty depends on where direction and target become known. Redirect wins over a stall that concerns only younger wrong-path instructions. RV32I has no architectural branch delay slot [9]; a delay slot is a different historical ISA choice.

### Predict direction, then recover if wrong

A static predictor may always choose not-taken. A one-bit predictor remembers the last outcome; a repeatedly entered taken loop can mispredict its exit and the first taken branch on reentry. A branch target buffer predicts the target address; direction and target prediction are distinct tasks.

A two-bit saturating counter uses strongly/weakly not-taken (SN/WN) and weakly/strongly taken (WT/ST). Increment on taken, decrement on not-taken, and saturate at the extremes. SN/WN predict N; WT/ST predict T. Two contrary outcomes move a strong prediction to the opposite direction.

### Worked predictor trace

Start in WT. For actual outcomes T,T,N,T,N,N:

| Step | Prediction | Actual | New state | Correct? |
|---:|---|---|---|---|
| 1 | T | T | ST | Yes |
| 2 | T | T | ST | Yes |
| 3 | T | N | WT | No |
| 4 | T | T | ST | Yes |
| 5 | T | N | WT | No |
| 6 | T | N | WN | No |

Accuracy is 3/6. Hysteresis helps common loop patterns, but aliasing and recovery still matter. Prediction is speculative: correctness comes from detecting mismatches and squashing wrong-path effects.

### Worked performance estimates

With branch fraction 0.20, misprediction rate 0.08 and penalty two cycles, nonoverlapping extra CPI=0.20×0.08×2=0.032. Add 0.10 load-use stalls/instruction to base CPI=1 for **CPI=1.132**. Branch accuracy and total CPI are different quantities.

For a second configuration, 25% loads with 40% immediate use add 0.10 stalls/instruction. A 20% branch fraction, 10% misprediction and two-cycle penalty add 0.04. CPI=1.14; at 228 ps, average time is about 259.9 ps/instruction. Both estimates ignore overlapping penalties and cache misses.

### Checkpoint: compare architectural commits

In Ripes, run a short assembly loop using single-cycle and five-stage configurations. Record architectural results, cycles, forwarded values and bubble/flush positions; then compare with forwarding disabled.

A scoreboard compares committed register and memory state with a reference program, not every speculative internal value. Trace a redirect coinciding with a younger load-use stall and verify that wrong-path stores cannot write. AI-proposed control or tests need these independent counterexamples.

Deeper pipelines can raise branch penalties and clock/power overhead. Week 16 develops superscalar and out-of-order execution as ways to exploit instruction-level parallelism after the memory-hierarchy foundation in Week 15.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).


*2026 teaching emphasis: November/December pipeline datapath, stall, bypass and hazard-control lectures.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
