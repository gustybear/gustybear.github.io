---
draft: false
title: 'Week 13: Programmable processors, ISA and datapath/control'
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

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Apr 5, 7, 9 | Theme:** An instruction is a programmable contract for an RTL machine.

**Outcomes:** Distinguish ISA, datapath and microarchitecture; trace arithmetic, load/store and branch; derive control signals; understand memory-mapped I/O and accelerator coordination. Core uses a teaching subset of RV32I, not a complete compatible machine.

## Monday Apr 5 — ISA as an abstraction


A hardwired controller computes one specific algorithm. A CPU fetches instructions and selects a new operation each instruction. ISA defines observable registers, operations, encoding, memory and exceptions; implementation may use single-cycle, multicycle, pipelined or OoO microarchitecture. RV32I has 32 32-bit integer registers x0–x31; x0 always zero, plus PC [9]. Regular instructions are 32 bits, PC advances by 4 bytes unless control flow changes. Use a minimal subset ADD, SUB, ADDI, LW, SW, BEQ, for learning. Full ISA includes more instructions, traps, etc.; no conformance claim.

R-type ADD x5,x1,x2: opcode and function fields identify operation, rs1/rs2 read, rd write. I-type ADDI has signed 12-bit immediate; LW address=rs1+sign-extended offset. S-type SW uses base+offset; source data rs2, no destination WB. BEQ uses PC plus encoded sign-extended branch offset if equal (target base is current instruction PC). Do not confuse byte addresses with word indices. Assume naturally aligned 32-bit word addresses in examples.

**Board trace:** x1=10, x2=3, memory word at address 100=40, x10=100.
| Instruction | Outcome |
|---|---|
| ADD x5,x1,x2 | x5=13 |
| SUB x6,x5,x2 | x6=10 |
| ADDI x7,x6,-2 | x7=8 |
| LW x8,0(x10) | x8=40 |
| SW x7,4(x10) | memory[104]=8 |
| BEQ x6,x1,target | taken |
Instruction-level simulation says what happens, not how many cycles.

### Instruction set architecture and the programmer-visible machine

A stored program processor fetches an instruction using PC, decodes its opcode and operand fields, and modifies architectural state according to the instruction. A RISC-V RV32I instruction in this subset occupies 32 bits; addresses are byte addresses, naturally aligned for our word accesses. Registers x0…x31 contain 32-bit values; writes to x0 are discarded and reads return zero. PC+4 is the next sequential address for these 32-bit instructions. RISC-V is an ISA specification, not one hardware architecture.

![RISC-V instruction fields](fig_isa.svg)

*Figure 1. RV32I R, I, S and B layouts; fields in the instruction word are not always contiguous immediate values. B offsets have a low zero bit.*

| Format | High to low bits (31…0) |
|---|---|
| R | funct7[7], rs2[5], rs1[5], funct3[3], rd[5], opcode[7] |
| I | imm[12], rs1[5], funct3[3], rd[5], opcode[7] |
| S | imm[11:5], rs2[5], rs1[5], funct3[3], imm[4:0], opcode[7] |
| B | imm[12], imm[10:5], rs2[5], rs1[5], funct3[3], imm[4:1], imm[11], opcode[7] |

For add x5,x1,x2, fields funct7=0000000, rs2=00010, rs1=00001, funct3=000, rd=00101, opcode=0110011; hex 0x002082B3. In SUB the funct7 becomes 0100000. ADDI x5,x0,−1 uses imm=0xFFF, sign-extended to 0xFFFFFFFF. For a B instruction, branch displacement is relative to current instruction PC and has implicit low zero bit. For BEQ at PC=0x40 with offset +8, taken target=0x48, not PC+4+8.

```assembly
# Teaching trace; assume x10=100, x7=5, Mem32[100]=8
lw  x5,0(x10)       # x5 = 8
add x6,x5,x7        # x6 = 13
sw  x6,4(x10)       # Mem32[104] = 13
beq x6,x0,done      # not taken
addi x6,x6,-1       # x6 = 12
done:
```

Try the trace using [Ripes](https://ripes.dk/) / [Ripes project](https://github.com/mortbopet/Ripes) (educational visualizer) or [Venus](https://kvakil.github.io/venus/) (instruction-level simulator). The simulator or configuration may differ; recognize that an ISA simulator checks architectural values, whereas a microarchitecture visualizer shows cycles and datapath. Avoid relying on screenshots from a particular version; inspect the actual settings and trace.

## Wednesday Apr 7 — Single-cycle datapath and controller design

```text
PC → instruction memory → decode → register file read rs1/rs2
 ↓                               ↓                 ↓
PC+4        imm generator → ALU operand mux → ALU result → data memory
  \                      branch decision              \       /
   → next-PC mux ← PC+branch offset                    WB mux → rd
```
Register file reads two operands; writes rd on edge when RegWrite, except x0. Separate instruction/data ports (Harvard-like physical paths) avoid simultaneous access conflict in this teaching machine. Unified-programmer-visible memory can still use split caches/ports. 
Control table:
| Instr | ALUSrc | ALUOp | MemRead | MemWrite | RegWrite | Result | Branch |
|---|---:|---|---:|---:|---:|---|---:|
| ADD | 0 | ADD | 0 | 0 | 1 | ALU | 0 |
| SUB | 0 | SUB | 0 | 0 | 1 | ALU | 0 |
| ADDI | 1 | ADD | 0 | 0 | 1 | ALU | 0 |
| LW | 1 | ADD | 1 | 0 | 1 | MEM | 0 |
| SW | 1 | ADD | 0 | 1 | 0 | — | 0 |
| BEQ | 0 | EQ or SUB | 0 | 0 | 0 | — | 1 |
ALUSrc 1 means immediate. PCNext = (Branch && equal) ? PC+immB : PC+4. For illegal instructions in teaching core suppress writes and signal trap/error; don't silently execute as valid. For a real synchronous-read memory block a single-cycle architecture with combinational read may not map directly; use a multicycle FSM or pipeline stages.

**Board path:** illustrative delays PC C-Q .4 + IM 2 + decode/RF 1.5 + operand mux .3 + ALU 1.2 + DM 2.5 + WB mux .3 + setup .3 =8.5ns, f≈117.6MHz. Sum assumes serialized critical path and simplified delays, not actual STA. All instructions share that clock budget even if their own paths are shorter.

### Single-cycle RV32I subset implementation

![Single-cycle RISC-V datapath and controller](fig_cpu.svg)

*Figure 2. PC feeds instruction memory, decode extracts control, register file supplies operands, ALUSrc chooses rs2 or immediate, data memory receives address and write data, result mux feeds rd. Branch decision selects the next PC.*

Trace each instruction:

- ADD: RF read rs1,rs2 → ALU addition → WB mux ALU → RegWrite; PC+4.
- LW: RF read rs1 → add I immediate → memory read → WB mux memory → RegWrite.
- SW: RF read base and rs2 → S immediate and ALU address → memory write rs2 data (no register write).
- BEQ: compare rs1,rs2 → branch decision → select PC+immB if equal (no memory or register writes).

The combinational decoder is a multi-output circuit; each instruction pattern has control signals. Default all side effects disabled and illegal=1. Only exact supported opcode/funct3/funct7 combinations enable the effect. The following fragment is a decoder for this limited subset, not a complete ISA implementation.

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

Other registers need initialization by program or system contract; x0 is always defined. In a single-cycle classroom design, instruction and data read are often combinational for diagram clarity. A synchronous block RAM has different timing and can require architectural staging. The LW critical path includes both memory accesses, ALU and writeback selection; every instruction pays that cycle length even if shorter.

## Friday Apr 9 — Multicycle controller and accelerators as peripherals


Multicycle machine can reuse a single ALU for PC+4, effective address and arithmetic. Intermediate registers IR, A/B, ALUOut, MDR hold results as needed. Example LW: IF(fetch/latch IR, increment PC)→ID(read registers/imm)→EX(address)→MEM(read)→WB(update rd). Different instructions need different state paths (SW no WB). CPI varies; shorter clock may compensate extra cycles. Pipelining overlaps different instructions next week.

Memory-mapped I/O example (hypothetical interface): BASE+0 control start, +4 status busy/result-valid, +8..+0x24 operands, +0x28 result. CPU writes four pairs, writes start only if ready; accelerator latches operands, computes, raises valid; CPU reads result, acknowledges valid per spec. Define word alignment, write enables, reset, illegal addresses and read side effects. No particular bus standard is assumed. An accelerator has datapath+controller, like earlier FSMs; a CPU orchestrates it.

**AI exercise:** ask for a decode table for subset; independently verify each instruction with reference trace including negative immediate, BEQ untaken, x0 writes and SW should never modify register file. Construct counterexample to ambiguous decode. Use RISC-V spec [9] rather than accepting invented instruction encodings.
**Suggested practice:** block-level datapath/control trace or simulate a tiny provided teaching CPU; compare architectural state after each instruction against golden model. CPU full RTL project optional, not required.
**Extension:** pipeline, CSR/exceptions, interrupts, address translation and full RISC-V compliance belong mainly to ECE 361 or architecture courses.

### Multicycle CPU and peripheral hardware

![Multicycle datapath: shared ALU and intermediate registers](fig_multicycle.svg)

*Figure 3. IR, A/B, ALUOut and MDR preserve values between states. Controller dispatches different instruction classes through different state paths.*

A multicycle CPU reuses hardware across IF, ID, EX, MEM and WB cycles. ADD takes IF→ID→EX→WB, LOAD IF→ID→EX→MEM→WB, SW IF→ID→EX→MEM. BEQ can decide after operand read/compare. The PC used for a branch may need to be saved before PC+4 update. A controller generates IRWrite, RFWrite, ALUSrc, ALUOutWrite, MemoryWrite, MDRWrite and PCWrite according to state.

Using illustrative durations 200,150,180,200,120 ps for IF,ID,EX,MEM,WB, single-cycle minimum ideal period 850 ps; multicycle can use period at least 200 ps plus register overhead. If dynamic mix is 40% ALU (4 cycles), 25% LW (5), 20% SW (4), 15% BEQ (3), average CPI=4.10. At 200 ps ignoring overhead that is 820 ps per instruction, close to the 850 ps single-cycle baseline, while reusing hardware. Pipeline overlap changes throughput next week.

A hardware accelerator is another RTL system connected via registers: software writes inputs and command, hardware computes while busy, hardware exposes done/valid, software reads and acknowledges. Define MMIO ordering, illegal access, reset and side effects. A status bit should not become valid before data is stable; memory-mapped communication may need synchronizing and ordering barriers depending on system architecture.

## References and further reading

- [9] RISC-V International, [RV32I base integer ISA v2.1](https://docs.riscv.org/reference/isa/unpriv/rv32.html).


*2026 teaching emphasis: November single-cycle/multicycle RISC-V lectures and instruction/datapath traces.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

