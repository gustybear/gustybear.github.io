---
draft: false
title: 'Week 13: Programmable processors, ISA and datapath/control'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 13 — Programmable processors, ISA and datapath/control.
tags:
- teaching
- ece260
- lecture notes
weight: 13
---

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Apr 5, 7, 9 | Theme:** An instruction is a programmable contract for an RTL machine.

## Connection to the course

**Prerequisite:** Registers preserve values, combinational datapaths transform them, and an FSM sequences operations. Review the controller/datapath examples from Weeks 11–12.

**This week:** Replace a fixed algorithm's control sequence with instructions stored in memory. The same RTL building blocks now execute a program.

**Next:** Week 14 overlaps several instructions in a pipeline. Keep the distinction between an instruction's required result and the cycles used to produce it.

### Learning goals

- Distinguish an instruction-set architecture (ISA) from its datapath and microarchitecture.
- Trace arithmetic, load/store and branch instructions through a teaching RV32I subset and compare their A64 equivalents.
- Derive control signals and compare single-cycle and multicycle execution.
- Explain how a processor coordinates an accelerator through memory-mapped I/O.

## Monday Apr 5 — ISA as an abstraction

### The programmer-visible contract

A hardwired controller follows one particular algorithm. A stored-program processor fetches an instruction using the program counter (PC), decodes its fields, and updates architectural state. The ISA defines the observable registers, instruction operations and encodings, memory behavior, and exceptional conditions. A single-cycle, multicycle, pipelined or out-of-order implementation can implement the same ISA.

RV32I has 32 integer registers, x0–x31, each 32 bits wide, plus the PC [9]. Reads of x0 return zero; writes to x0 are discarded. Our teaching subset uses ADD, SUB, ADDI, LW, SW and BEQ. Its instructions occupy 32 bits, so the next sequential address is PC+4 bytes. This is a learning subset, not a complete compatible RISC-V processor.

Addresses are byte addresses. Assume naturally aligned 32-bit word accesses and four-byte-aligned instruction targets in these examples. Distinguish an address such as 100 from a word-array index.

### Instruction formats and immediate values

![RISC-V instruction fields](fig_isa.svg)

*Figure 1. RV32I R, I, S and B layouts; fields in the instruction word are not always contiguous immediate values. B offsets have a low zero bit.*

| Format | High to low bits (31…0) |
|---|---|
| R | funct7 (7 bits), rs2 (5 bits), rs1 (5 bits), funct3 (3 bits), rd (5 bits), opcode (7 bits) |
| I | imm[11:0] (12 bits), rs1 (5 bits), funct3 (3 bits), rd (5 bits), opcode (7 bits) |
| S | imm[11:5], rs2 (5 bits), rs1 (5 bits), funct3 (3 bits), imm[4:0], opcode (7 bits) |
| B | imm[12], imm[10:5], rs2 (5 bits), rs1 (5 bits), funct3 (3 bits), imm[4:1], imm[11], opcode (7 bits) |


For `ADD x5,x1,x2`, the fields are funct7=0000000, rs2=00010, rs1=00001, funct3=000, rd=00101 and opcode=0110011. The encoded instruction is **0x002082B3**. SUB uses funct7=0100000.

ADDI and LW use a signed 12-bit I immediate. ADDI adds it to rs1; LW forms the byte address rs1 + sign-extended offset. For `ADDI x5,x0,-1`, imm=0xFFF expands to 0xFFFFFFFF. SW uses the S immediate for its address and rs2 for store data; it has no destination-register write.

BEQ compares rs1 and rs2. Its B immediate is reconstructed from split fields with an implicit low zero bit. A taken branch adds this signed displacement to the **current instruction PC**. BEQ at PC=0x40 with offset +8 targets 0x48, not PC+4+8. Base RV32I still requires four-byte instruction alignment; an encoded two-byte displacement does not by itself guarantee a valid target.

### Worked instruction trace

Start with x1=10, x2=3, x10=100 and Mem32[100]=40.

| Instruction | Outcome |
|---|---|
| ADD x5,x1,x2 | x5=13 |
| SUB x6,x5,x2 | x6=10 |
| ADDI x7,x6,-2 | x7=8 |
| LW x8,0(x10) | x8=40 |
| SW x7,4(x10) | memory[104]=8 |
| BEQ x6,x1,target | taken |

Instruction-level simulation establishes these results; it does not determine the cycle count.

### Checkpoint: trace before simulating

```assembly
# Teaching trace; assume x10=100, x7=5, Mem32[100]=8
lw  x5,0(x10)       # x5 = 8
add x6,x5,x7        # x6 = 13
sw  x6,4(x10)       # Mem32[104] = 13
beq x6,x0,done      # not taken
addi x6,x6,-1       # x6 = 12
done:
```

Predict every register and memory update first. Then use [Ripes](https://ripes.dk/) / [Ripes project](https://github.com/mortbopet/Ripes) or [Venus](https://kvakil.github.io/venus/) to check the trace. An ISA simulator checks architectural values; a microarchitecture visualizer also shows cycles and datapath activity. Inspect the selected processor configuration rather than assuming all tools have identical timing.

## Wednesday Apr 7 — Single-cycle datapath and controller design

### Follow operands, control and results

![Single-cycle RISC-V datapath and controller](fig_cpu.svg)

*Figure 2. PC feeds instruction memory, decode extracts control, register file supplies operands, ALUSrc chooses rs2 or immediate, data memory receives address and write data, result mux feeds rd. Branch decision selects the next PC.*

Trace each instruction:

- ADD: RF read rs1,rs2 → ALU addition → WB mux ALU → RegWrite; PC+4.
- LW: RF read rs1 → add I immediate → memory read → WB mux memory → RegWrite.
- SW: RF read base and rs2 → S immediate and ALU address → memory write rs2 data (no register write).
- BEQ: compare rs1,rs2 → branch decision → select PC+immB if equal (no memory or register writes).


The register file supplies two read operands and writes rd at the active edge when RegWrite is enabled, except for x0. Separate instruction/data ports avoid simultaneous-access conflicts in this teaching machine. Split physical paths or caches do not require separate programmer-visible address spaces.

ALUSrc selects the second ALU operand: 0 means rs2; 1 means the immediate. The result mux selects the ALU result or loaded data. The branch logic uses **PCNext = (Branch && equal) ? PC+immB : PC+4**.

### Derive the control table

| Instr | ALUSrc | ALUOp | MemRead | MemWrite | RegWrite | Result | Branch |
|---|---:|---|---:|---:|---:|---|---:|
| ADD | 0 | ADD | 0 | 0 | 1 | ALU | 0 |
| SUB | 0 | SUB | 0 | 0 | 1 | ALU | 0 |
| ADDI | 1 | ADD | 0 | 0 | 1 | ALU | 0 |
| LW | 1 | ADD | 1 | 0 | 1 | MEM | 0 |
| SW | 1 | ADD | 0 | 1 | 0 | — | 0 |
| BEQ | 0 | EQ or SUB | 0 | 0 | 0 | — | 1 |

The decoder is a multi-output combinational circuit. Default all side effects off and `illegal=1`; only supported opcode/funct3/funct7 combinations enable an operation. Unsupported instructions must signal the teaching core's error/trap behavior rather than silently perform a valid operation.

### RTL reference: instruction decoder

```systemverilog
module rv_ctrl(input logic [31:0] instr,
    output logic regwrite,memread,memwrite,memtoreg,alusrc,branch,illegal,
    output logic [1:0] aluop,
    output logic [31:0] imm);
    logic [6:0] opcode,funct7;
    logic [2:0] funct3;
    assign opcode=instr[6:0];
    assign funct3=instr[14:12];
    assign funct7=instr[31:25];
    always_comb begin
        regwrite=0; memread=0; memwrite=0; memtoreg=0;
        alusrc=0; branch=0; aluop=0; imm=0; illegal=1;
        case(opcode)
          7'b0110011: if(funct3==0) begin
            if(funct7==7'b0000000 || funct7==7'b0100000) begin
                regwrite=1; aluop=(funct7==7'b0100000)?2'd1:2'd0;
                illegal=0;
            end
          end
          7'b0010011: if(funct3==0) begin
            regwrite=1; alusrc=1; illegal=0;
            imm={{20{instr[31]}},instr[31:20]};
          end
          7'b0000011: if(funct3==3'b010) begin
            regwrite=1; alusrc=1; memread=1; memtoreg=1; illegal=0;
            imm={{20{instr[31]}},instr[31:20]};
          end
          7'b0100011: if(funct3==3'b010) begin
            alusrc=1; memwrite=1; illegal=0;
            imm={{20{instr[31]}},instr[31:25],instr[11:7]};
          end
          7'b1100011: if(funct3==0) begin
            branch=1; aluop=2'd1; illegal=0;
            imm={{19{instr[31]}},instr[31],instr[7],instr[30:25],
                 instr[11:8],1'b0};
          end
          default: begin end
        endcase
    end
endmodule
```

### RTL reference: register file

```systemverilog
module rf32(input logic clk,
    input logic [4:0] rs1,rs2,rd,input logic we,
    input logic [31:0] wd,
    output logic [31:0] r1,r2);
    logic [31:0] regs[0:31];
    assign r1=(rs1==0)?32'b0:regs[rs1];
    assign r2=(rs2==0)?32'b0:regs[rs2];
    always_ff @(posedge clk) if(we && rd!=0) regs[rd]<=wd;
endmodule
```

Other registers require initialization through the program or system contract; x0 is always defined. During the board trace, identify rs1, rs2, rd, immediate, ALUSrc and write enables for each instruction before following the data arrows.

### Timing model and critical path

The single-cycle diagram assumes combinational instruction and data reads. A synchronous FPGA block RAM has different timing and may require staging or a multicycle controller. A diagram with combinational memories is therefore not automatically a directly mappable FPGA implementation.

For an illustrative LW path, add PC C-Q 0.4 + instruction memory 2 + decode/register file 1.5 + operand mux 0.3 + ALU 1.2 + data memory 2.5 + writeback mux 0.3 + setup 0.3 = **8.5 ns**, or about **117.6 MHz**. This assumes a serialized critical path and simplified delays, not actual static timing analysis. Every instruction uses that clock period even when its own path is shorter.

### Checkpoint: verify the decoder contract

Trace a negative immediate, an untaken BEQ, a write to x0 and an SW. Explain why SW never writes the register file. Compare the decode table with the RISC-V specification [9], and construct a counterexample to an overly broad opcode-only decoder. AI-generated tables require the same independent checks.

### Arm AArch64 comparison: the same task, a different ISA

**In-class comparison — 10 minutes:** 2 minutes for names/registers, 4 for the trace, and 4 for the datapath checkpoint. Reuse the RISC-V load/add/store example to keep the focus on architectural differences.

Armv8-A and Armv9-A are A-profile architecture generations; Armv9-A builds on Armv8-A [19]. **AArch64** is an execution state; **A64** is its instruction set. A64 instructions are 32 bits long even when operating on 64-bit values [18]. This comparison covers A64, not the separate A32/T32 instruction sets or every Arm processor.

| Feature | Our RV32I subset | A64 comparison |
|---|---|---|
| Integer registers | x0–x31, 32 bits each | X0–X30, with 32-bit W0–W30 views |
| Zero value | x0 always reads zero | X0 is ordinary; XZR/WZR supply zero |
| Stack pointer and PC | x2 is the conventional stack pointer; PC is separate | SP has restricted operand uses; PC is separate |
| Data movement | LW/SW; register arithmetic | LDR/STR; register arithmetic |
| Equality branch | BEQ compares two registers directly | CMP then B.EQ can use saved condition flags |

Wn is the low half of Xn, not another register. Writing Wn clears Xn's upper 32 bits [18]. Do not treat register encoding 31 as an ordinary X31: its zero-register/SP meaning depends on the instruction.

#### Worked A64 trace

Assume X10=100, W7=5 and Mem32[100]=8, with ordinary accessible, aligned memory.

```assembly
LDR W5, [X10]       // Load 32 bits: W5 = 8
ADD W6, W5, W7      // W6 = 13
STR W6, [X10, #4]   // Mem32[104] = 13
CMP W6, #13        // Compare 13 with 13: Z = 1
B.EQ equal         // Taken
MOV W6, #0         // Skipped
equal:
```

The W destinations give 32-bit operations while X10 supplies the address [20]. CMP updates flags without retaining its subtraction result. N/Z/C/V record negative, zero, carry and signed-overflow conditions; B.EQ tests Z. ADD leaves flags unchanged, while ADDS updates them. A64 also has CBZ/CBNZ, which test a register directly, so not every conditional branch needs a preceding flag-setting operation [18,20].

#### Checkpoint: transfer the datapath reasoning

Identify the address adder, register reads, ALU, memory port and writeback path for the first three instructions. To model CMP/B.EQ, add condition-flag state and a flag-write enable; the RISC-V BEQ path instead compares its source operands directly.

Predict what happens if the loaded value is 9: W6 becomes 14, Mem32[104] receives 14, Z clears, the branch falls through, and MOV leaves W6=0. Explain why this architectural trace does not establish a cycle count or prove either ISA faster. The existing `rv_ctrl` decoder and Ripes RISC-V configuration do not execute A64; this is a separate ISA comparison.

## Friday Apr 9 — Multicycle controller and accelerators as peripherals

### Reuse hardware across cycles

A multicycle processor can reuse one ALU for PC+4, effective addresses and arithmetic. IR, A/B, ALUOut and MDR preserve intermediate values. The controller selects operands and enables writes at each state.

![Multicycle datapath: shared ALU and intermediate registers](fig_multicycle.svg)

*Figure 3. Partial register-flow view of a multicycle CPU. IR, A/B, ALUOut and MDR preserve values. Immediate generation, constant-4 inputs, the PC/ALUOut memory-address mux and most control wiring are omitted; include them when drawing a complete datapath.*

The ALU-input muxes must select the appropriate PC, saved register operand, constant 4 or generated immediate. A memory-address mux selects PC during instruction fetch and ALUOut for data accesses. The controller generates IRWrite, RFWrite, ALUSrc, ALUOutWrite, MemoryWrite, MDRWrite and PCWrite.

### Worked state schedules

| Instruction | State sequence | Main result |
|---|---|---|
| ADD | IF → ID → EX → WB | ALU result written to rd |
| LW | IF → ID → EX → MEM → WB | Effective address, then loaded word |
| SW | IF → ID → EX → MEM | rs2 written to memory |
| BEQ | IF → ID → compare/branch | Next PC selected from comparison |

IF fetches/latches the instruction and updates PC; ID reads register operands; EX performs arithmetic or address calculation. Preserve the original instruction PC when it is needed for a branch target after the PC+4 update. Different instructions take different paths, so CPI varies.

Using illustrative stage durations 200/150/180/200/120 ps, the single-cycle ideal period is 850 ps. A multicycle implementation needs at least 200 ps per cycle, plus register overhead. For 40% ALU at 4 cycles, 25% LW at 5, 20% SW at 4 and 15% BEQ at 3, average CPI is **4.10**. Ignoring overhead, 4.10×200=820 ps/instruction. A shorter clock does not automatically imply proportionally faster execution.

### Connect an accelerator through memory-mapped registers

A hypothetical interface places control/start at BASE+0, busy/result-valid status at BASE+4, eight operand words at BASE+8 through BASE+0x24, and the result at BASE+0x28. Software writes four operand pairs, checks ready, and writes start. The accelerator captures inputs, computes, and raises result-valid; software reads and acknowledges the result.

Define alignment, write enables, reset, illegal addresses, read side effects and how result-valid clears. Status must not promise a result before the data is stable. Clock-domain crossings may require synchronization; system memory ordering may require barriers. No particular bus standard is assumed.

### Checkpoint and transition to pipelining

Compare architectural register/memory state after each instruction with an independent reference, whether tracing blocks or simulating a teaching CPU. Identify which intermediate register must retain each value between states.

**Next week's core topic is the five-stage pipeline and its basic hazards.** Deeper pipelines, CSR/exception implementation, interrupts, address translation and full RISC-V compliance extend beyond this teaching subset. A complete CPU RTL build is a larger implementation exercise; the required reasoning here is instruction semantics, datapath/control, state schedules and their timing assumptions.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).
- [18] Arm, [A64 Instruction Set Architecture Guide](https://documentation-service.arm.com/static/656f49c7130be919349bb533), especially instruction sets, registers, simple sequential execution, and program flow.
- [19] Arm, [A-profile architectures: Armv8-A and Armv9-A](https://www.arm.com/architecture/cpu/a-profile).
- [20] Arm instruction references: [LDR (immediate)](https://support.arm.com/documentation/100069/0607/A64-Data-Transfer-Instructions/LDR--immediate-?lang=en) and [CMP (immediate)](https://support.arm.com/documentation/100076/0100/A64-Instruction-Set-Reference/A64-General-Instructions/CMP--immediate-?lang=en).


**Optional industry reading:** James Ashton’s [*The Everything Blueprint*](../../../../teaching/course_ece260_2027_spring/#everything-blueprint) gives the Arm company story behind this week’s architectural comparison.

*2026 teaching emphasis: November single-cycle/multicycle RISC-V lectures and instruction/datapath traces.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
