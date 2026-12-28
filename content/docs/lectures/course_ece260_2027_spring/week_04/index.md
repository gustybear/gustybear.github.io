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
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. Tool examples and timing estimates are illustrative.

**Feb 1, 3, 5 | Theme:** Transform logic while preserving the specification.

**Outcomes:** Derive SOP/POS from truth tables; simplify with laws and K-maps; implement NAND-only logic/PLA; reason about don't-cares, hazards and proof by equivalence.

## Monday Feb 1 — Boolean functions as mathematical specifications


Define identity, null, idempotence, complement, commutative, associative, distributive and absorption (A+AB=A). De Morgan: ¬(AB)=¬A+¬B; ¬(A+B)=¬A¬B. XOR=¬AB+A¬B. A minterm describes one input row, maxterm vanishes at one row. Always fix ordering A as MSB, C as LSB.

Example F(A,B,C)=Σm(1,3,5,7): all odd rows correspond to C=1; expand canonical SOP and factor: C(¬A¬B+¬AB+A¬B+AB)=C. F=Σm(0,2,5,7) (from prior exam style) corresponds to ¬A¬C+AC = A XNOR C, independent of B. Convert NAND-only: nA=NAND(A,A), nC=NAND(C,C), t1=NAND(nA,nC), t2=NAND(A,C), F=NAND(t1,t2). Five NANDs in this construction. General proof: NOT from tied inputs; AND from NAND plus NOT; OR using De Morgan.

**Board:** Analyze F(A,B,C)=A(B+C)+AB. Factor=A(B+C); build using one OR then one AND (ignoring fanout). Check input A=0 always zero. Compare factoring vs expanded SOP; equal truth, possible different delay.

## Wednesday Feb 3 — Karnaugh maps and the cost of invalid assumptions


K-maps arrange adjacent input codes in Gray order (00,01,11,10). Group 1s into powers of two, wrapping edges, using largest useful groups, overlap permitted. For F(A,B,C,D)=Σm(0,2,8,10,5,7,13,15), plot rows AB, columns CD. The four cells 0,2,8,10 are B=0,D=0; four cells 5,7,13,15 are B=1,D=1. Therefore F=¬B¬D+BD. A and C are irrelevant. Group 0s for POS.

**Worked BCD example:** Output high when a valid BCD digit is 8 or 9. With A MSB, asserted minterms 8,9 and don't-cares 10…15, simplification F=A. But if an invalid BCD value may enter (e.g., erroneous sensor), F=A erroneously signals 10…15. If requirement is false for invalid codes, F=A¬B¬C. Discuss security/robustness around unspecified values, not assuming don't-care=permission to ignore input errors.

Multi-output example: F1=AB+AC, F2=AB+BC; share P=AB, Q=AC, R=BC, OR selected terms. Compare PLA (common AND plane + programmable OR plane), PAL concept, ROM lookup with 2^n rows × m outputs. FPGA LUT is a small truth-table realization. Share logic across outputs; a minimum individual expression pair may not minimize total cell area/delay.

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

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
