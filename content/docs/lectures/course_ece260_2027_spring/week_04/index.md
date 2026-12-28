---
draft: false
title: 'Week 04: Boolean algebra, minimization and equivalence'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 04 — Boolean algebra, minimization and equivalence.
tags:
- teaching
- ece260
- lecture notes
weight: 4
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Feb 1, 3, 5 | Theme:** Transform logic while preserving the specification.

**Outcomes:** Derive SOP/POS from truth tables; simplify with laws and K-maps; implement NAND-only logic/PLA; reason about don't-cares, hazards and proof by equivalence.

## Monday Feb 1 — Boolean functions as mathematical specifications


Define identity, null, idempotence, complement, commutative, associative, distributive and absorption (A+AB=A). De Morgan: ¬(AB)=¬A+¬B; ¬(A+B)=¬A¬B. XOR=¬AB+A¬B. A minterm describes one input row, maxterm vanishes at one row. Always fix ordering A as MSB, C as LSB.

Example F(A,B,C)=Σm(1,3,5,7): all odd rows correspond to C=1; expand canonical SOP and factor: C(¬A¬B+¬AB+A¬B+AB)=C. F=Σm(0,2,5,7) (from prior exam style) corresponds to ¬A¬C+AC = A XNOR C, independent of B. Convert NAND-only: nA=NAND(A,A), nC=NAND(C,C), t1=NAND(nA,nC), t2=NAND(A,C), F=NAND(t1,t2). Five NANDs in this construction. General proof: NOT from tied inputs; AND from NAND plus NOT; OR using De Morgan.

**Board:** Analyze F(A,B,C)=A(B+C)+AB. Factor=A(B+C); build using one OR then one AND (ignoring fanout). Check input A=0 always zero. Compare factoring vs expanded SOP; equal truth, possible different delay.

### Canonical forms and implementation

In Boolean algebra + means OR, juxtaposition (or ·) AND, and an overbar or ~ means complement. These symbols do not mean ordinary integer arithmetic: A+A=A, not 2A. De Morgan's laws allow a multi-level network to be transformed from AND/OR/NOT into NAND/NOR structures. A bubble on an input means inversion; pushing bubbles across a gate swaps AND and OR.

F(A,B,C)=1 for rows 0,2,5,7, with A the most significant index bit. Derive minterms ~A~B~C, ~AB~C, A~BC and ABC. Factoring yields ~A~C(~B+B)+AC(~B+B)=~A~C+AC. The canonical POS lists maxterms where F=0: (A+B+~C)(A+~B+~C)(~A+B+C)(~A+~B+C). The simplified POS is (A+~C)(~A+C).

| A | B | C | minterm | F |
|---:|---:|---:|---|---:|
| 0 | 0 | 0 | 0 | 1 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 2 | 1 |
| 0 | 1 | 1 | 3 | 0 |
| 1 | 0 | 0 | 4 | 0 |
| 1 | 0 | 1 | 5 | 1 |
| 1 | 1 | 0 | 6 | 0 |
| 1 | 1 | 1 | 7 | 1 |

![Five-NAND XNOR implementation](fig_nand.svg)

*Figure 1. Tied-input NANDs implement NOT. Two product NANDs feed the final NAND. B has no effect on F.*

```systemverilog
module xnor_nand(input logic a,c, output wire f);
    wire na,nc,t0,t1;
    nand (na,a,a); nand (nc,c,c);
    nand (t0,na,nc); nand (t1,a,c);
    nand (f,t0,t1);
endmodule
```

NAND-only functional completeness follows because NOT, AND and OR can all be built from NAND. For example OR(A,B)=NAND(NAND(A,A),NAND(B,B)). Four NAND gates implement XOR via t=NAND(a,b), u=NAND(a,t), v=NAND(b,t), y=NAND(u,v); a fifth inverter gives XNOR. Counting gates is an estimate; different fanout, load and cell variants affect physical cost.

## Wednesday Feb 3 — Karnaugh maps and the cost of invalid assumptions


K-maps arrange adjacent input codes in Gray order (00,01,11,10). Group 1s into powers of two, wrapping edges, using largest useful groups, overlap permitted. For F(A,B,C,D)=Σm(0,2,8,10,5,7,13,15), plot rows AB, columns CD. The four cells 0,2,8,10 are B=0,D=0; four cells 5,7,13,15 are B=1,D=1. Therefore F=¬B¬D+BD. A and C are irrelevant. Group 0s for POS.

**Worked BCD example:** Output high when a valid BCD digit is 8 or 9. With A MSB, asserted minterms 8,9 and don't-cares 10…15, simplification F=A. But if an invalid BCD value may enter (e.g., erroneous sensor), F=A erroneously signals 10…15. If requirement is false for invalid codes, F=A¬B¬C. Discuss security/robustness around unspecified values, not assuming don't-care=permission to ignore input errors.

Multi-output example: F1=AB+AC, F2=AB+BC; share P=AB, Q=AC, R=BC, OR selected terms. Compare PLA (common AND plane + programmable OR plane), PAL concept, ROM lookup with 2^n rows × m outputs. FPGA LUT is a small truth-table realization. Share logic across outputs; a minimum individual expression pair may not minimize total cell area/delay.

### K-map design, multi-output logic, ROM and PLA

![Four-variable K-map with two wraparound groups](fig_kmap.svg)

*Figure 2. Columns and rows are Gray ordered. The four corners group across both boundaries (B=0,D=0); the central four 1s give B=1,D=1. The adjacency is logical, not ordinary numeric order.*

Work from the specification to all output columns. Example environmental alarm with A=armed, W=window alarm, D=door alarm. Output siren S=A(W+D); output log L=W+D. Share the term P=W+D. In a PLA, however, products are AND terms, so one can share W and D directly as literals or form P1=AW and P2=AD for S, P3=W and P4=D for L. A ROM addresses input A,W,D and stores two output bits {S,L}.

| A W D | ROM {S,L} |
|---|---|
| 000 | 00 |
| 001 | 01 |
| 010 | 01 |
| 011 | 01 |
| 100 | 00 |
| 101 | 11 |
| 110 | 11 |
| 111 | 11 |

```systemverilog
module alarm_rom(input logic a,w,d, output logic siren,log_event);
    always_comb begin
        case ({a,w,d})
            3'b000,3'b100: {siren,log_event}=2'b00;
            3'b001,3'b010,3'b011: {siren,log_event}=2'b01;
            3'b101,3'b110,3'b111: {siren,log_event}=2'b11;
            default: {siren,log_event}=2'b00;
        endcase
    end
endmodule
```

![Multi-output AND/OR array and ROM lookup](fig_pla.svg)

*Figure 3. Both implement the same truth table. PLA realizes selected products and OR connections; ROM selects one complete stored output word per address. An FPGA LUT is a small programmable truth table.*

For a four-input two-output ROM, 16 words ×2=32 configuration/output bits in the ideal model. An 8-input 4-output ROM requires 1024 bits; an input count increase by one doubles the number of addresses. Logic minimization may exploit sparse truth tables, but a LUT is flexible and may map irregular equations more efficiently than a gate-level drawing suggests.

#### Design exercise: robust digital lock

A new six-switch lock opens for codes 101011 or 110010, and for no other code. The exact expression is the OR of two six-input minterms. The valid codes differ in three positions: compare 101011 XOR 110010 = 011001, weight 3, so no adjacent K-map grouping. A decoder followed by OR of outputs 43 and 50 implements it, or compare equality twice. Do not group invalid codes as don't-cares in an access-control function.

```systemverilog
assign open = (code==6'b101011) | (code==6'b110010);
```

Check all 64 binary inputs. In a real safety/security design define startup, timing, fault and unknown behavior as well as the comparison; a toy digital lock is not a security system.

## Friday Feb 5 — From minimization to equivalence checking


For F=AB+¬AC with B=C=1, F should remain 1 when A toggles. Unequal path delays may temporarily turn both terms off (static-1 hazard). Consensus term BC preserves the stable function and bridges that transition under suitable single-input-change assumptions. Synchronous capture can mask brief glitches if setup/hold are met; asynchronous controls can be sensitive. Real circuits with multiple transitions require care.

**Board:** Miter m=F_gold XOR F_candidate. For combinational equivalence, prove m=0 for all allowed inputs. 4 inputs require only 16 tests; 32 inputs require over four billion. SAT asks whether any satisfying assignment exists with m=1, yielding a counterexample or UNSAT under the model. Formal check proves specified property under stated assumptions; it does not establish analog timing.

Case candidate simplification of F=AB+¬AC to A(B+C). Test A=0,B=0,C=1: gold=1, candidate=0. Teach why a plausible algebraic explanation is not proof. For a 4-bit comparator, exhaustively test 256 pairs using numeric equality or ordering as independent reference.
```systemverilog
// In testbench only, outputs settle before check.
for (int i=0; i<16; i++) begin
  {a,b,c,d} = i[3:0]; #1;
  assert (gold === candidate) else $fatal(1,"Mismatch at %0d",i);
end
```
Explain case equality detects X/Z mismatches, but if both are X an equality may falsely pass; oracle should be a known intended 0/1.

**Suggested practice:** pick one two-output circuit; canonical expressions, minimized shared implementation, case/ROM alternative, full test including invalid patterns. Synthesis report compare implementation rather than manually counting idealized gates only.
**Extension:** Boolean networks, AIGs and optimization passes internal to logic synthesis; no necessity to manually K-map 20 inputs.

### Hazards and equivalence: two notions of correctness

![Static-1 hazard when A changes](fig_hazard.svg)

*Figure 4. In this illustrative path timing, A rises, ~AC falls before AB rises, and OR output briefly falls. Adding BC holds the output high for B=C=1. The time scale is illustrative.*

Consensus theorem: XY+~XZ+YZ = XY+~XZ. Proof by expanding YZ into XYZ+~XYZ, each part absorbed by the corresponding existing term. So the third term preserves steady-state truth yet can prevent a static-1 glitch on the single-variable transition. This is why minimum algebraic term count is not necessarily the best implementation.

A full self-checking exhaustive comparison for the three-variable function can use an integer index independent of the minimized circuit:

```systemverilog
module tb_xnor;
    logic a,b,c;
    wire f;
    logic expected;
    xnor_nand dut(.a(a),.c(c),.f(f));
    initial begin
        for(int i=0;i<8;i++) begin
            {a,b,c}=i[2:0]; #1;
            expected=(i==0 || i==2 || i==5 || i==7);
            if(f !== expected) $fatal(1,"bad row %0d",i);
        end
        $display("all eight rows passed"); $finish;
    end
endmodule
```

For larger circuits, a formal equivalence checker builds a model of both networks and asks whether any allowed input makes outputs differ. If SAT, inspect the counterexample before changing the spec. If UNSAT, combinational equivalence holds under that model. Do not promise sequential equivalence by only comparing output in the same cycle after adding pipeline registers; timing and state alignment are then part of the contract.

**Practice:** simplify Y=AB+A~B+~AC to A+C (combine first two terms to A and then absorb ~AC). Implement NAND-only and compare against original truth table. For a four-input LUT, write all 16 address rows. Identify which combination would expose a wrong simplification of a BCD invalid-input requirement.


*2026 teaching emphasis: Boolean algebra, NAND-only implementation, shared terms, PLA/ROM and verification.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

