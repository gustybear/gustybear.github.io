---
draft: false
title: 'Week 02: Number systems, arithmetic and quantization'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 02 — Number systems, arithmetic and quantization.
tags:
- teaching
- ece260
- lecture notes
weight: 2
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Jan 20, 22 (Jan 18 holiday) | Theme:** Bits have no meaning until a representation is defined.

**Outcomes:** Convert binary/hex/decimal; explain two's complement and overflow; extend and truncate; compute fixed-point values and accumulation width; explain AI inference precision without assuming all models use it.

## Wednesday Jan 20 — Binary, hexadecimal, signed arithmetic


Write unsigned value U=Σ(b_i·2^i). Binary 10110110 = 128+32+16+4+2 = 182 = 0xB6. Hex groups four bits; 0x3A = 58. N bits have 2^N codes. Unsigned range 0…2^N−1. Two's complement signed value S=−b_(N−1)·2^(N−1)+Σ(lower bits·2^i), range −2^(N−1)…2^(N−1)−1. Thus the same 0xB6 interpreted signed 8-bit is 182−256=−74. To negate 18: 00010010→11101101+1=11101110 (−18). Most-negative signed number cannot be negated in the same width without overflow.

**Board:** 4-bit 0111 + 0011 = 1010. Unsigned 7+3=10, no carry out; signed 7+3 should be 10 but 1010 means −6, so signed overflow. 1100+0101=1_0001: unsigned 12+5=17, carry; signed −4+5=1, no overflow. Carry and overflow are different. For addition, signed overflow occurs when same-sign operands yield opposite-sign result. In subtraction a−b, overflow occurs when signs differ and result sign differs from a.

Show zero extension: 8'b11110000 → 16'h00F0 = 240. Sign extension → 16'hFFF0 = −16. Truncation reduces modulo 2^n; saturation instead limits to representable range. Explain sized literals and casting. A common AI-generated bug is to assign an N-bit intermediate before widening, losing the carry.

```systemverilog
logic [7:0] a, b;
logic [8:0] total;
assign total = {1'b0,a} + {1'b0,b};
```

**Quick check:** 0x80 as signed 8-bit = −128; unsigned =128. 8-bit 0xFF + 1 wraps to 0. Require students distinguish target width from mathematical result.

### Numbers are interpretations of bit patterns

A positional number in radix r is the sum of each digit times its power of r. For example, binary 101101.101 is 32+8+4+1+1/2+1/8 = 45.625. Hexadecimal groups four bits per digit; 1101 0110 is 0xD6. Convert decimal 173 by successive division by 2 (remainders read backward) to 10101101, or by division by 16 to 0xAD.

![Bit pattern, weights and interpretations](fig_numbers.svg)

*Figure 1. The bits 11010110 represent 214 unsigned or −42 signed in two's complement. The bits themselves have not changed.*

| Representation, 8 bits | Range | Meaning of 10000000 |
|---|---|---|
| Unsigned | 0…255 | 128 |
| Sign magnitude | −127…127 (two zeros) | Negative zero |
| Ones' complement | −127…127 (two zeros) | −127 |
| Two's complement | −128…127 | −128 |

Two's complement uses the negative weight of the MSB. Evaluate the actual bit weights, not just the apparent sign. To negate 42 = 00101010, complement and add one → 11010110. Negating 0x80 in eight bits returns 0x80 because +128 does not fit.

#### Worked arithmetic: carry is not overflow

| A | B | 8-bit result | Carry out | Signed overflow |
|---|---|---|---:|---:|
| 0x7F (+127) | 0x01 (+1) | 0x80 | 0 | 1 |
| 0xFF (−1) | 0x01 (+1) | 0x00 | 1 | 0 |
| 0x80 (−128) | 0xFF (−1) | 0x7F | 1 | 1 |
| 0x20 (+32) | 0x10 (+16) | 0x30 | 0 | 0 |

Addition wraps modulo 256 if the result is truncated. Signed overflow occurs when both inputs have the same sign and the result has a different sign. The carry-out reflects *unsigned* range; for subtraction by A+~B+1, carry-out=1 indicates no unsigned borrow.

Subtraction 5−9 in eight bits: 00000101 + 11110111 = 11111100 = −4 signed, 252 unsigned. For sign extension, copy the sign into all new high bits: 8'hD6 becomes 16'hFFD6; zero extension becomes 16'h00D6.

```systemverilog
module arithmetic_flags(input logic [7:0] a,b,
    output logic [7:0] sum,
    output logic carry, overflow);
    assign {carry,sum} = {1'b0,a}+{1'b0,b};
    assign overflow = ~(a[7]^b[7]) & (sum[7]^a[7]);
endmodule
```

### Verilog vector operators from 2026 lectures

Use `logic [7:0]` for bits, `logic signed [7:0]` when a signed arithmetic interpretation is needed. A part-select or concatenation can be unsigned even when its source is signed; use explicit casts or signed intermediate variables. Avoid relying on unsized literal width. `>>` shifts in zeros, `>>>` replicates the sign only if the left operand is signed.

| Expression | Result |
|---|---|
| `4'b1010 & 4'b1100` | 1000 |
| `4'b1010 ^ 4'b1100` | 0110 |
| `&4'b1110` | 0 (AND all bits) |
| `^4'b1011` | 1 (odd parity) |
| `{2'b01,2'b11}` | 0111 |
| `{4{1'b1}}` | 1111 |
| `$signed(8'hF0) >>> 2` | 8'hFC (−4) |

**Practice.** Convert −37 to eight-bit two's complement (0xDB). Add −100 and −50 using eight bits (result 0x6A, signed overflow). Convert 0x9B to unsigned and signed (155, −101).

## Friday Jan 22 — Fixed point, rounding and AI arithmetic


For today's signed 8-bit fixed-point format, define 4 fractional bits explicitly, value = signed integer/16. Range −8…7.9375, step 0.0625. This is a chosen format, not a universal Q naming convention. 2.375 is 38 = 0x26. −1.5 is −24 = 0xE8. Multiplying raw integers yields a signed 16-bit product with 8 fractional bits: 38×(−24)=−912, or −3.5625. Divide by 16 (rounding policy) before storing again with 4 fractional bits: raw −57 exactly. Non-exact examples require round-to-nearest or truncation; arithmetic shift of negative rounds toward negative infinity, not toward zero.

**Quantization example:** Use scale s=0.1, zero point 0; q=clip(round(x/s),−128,127), x_hat=s·q. x=0.26→3→0.3 (error +0.04). x=20→127→12.7 (saturation). A real neural network needs calibration or training and accuracy testing; smaller formats are not automatically equivalent. Contrast INT8 arithmetic with FP16/BF16/FP8/FP4 (exponent/fraction dynamic range). FP4 is not four-bit integer, and vendor tensor operations may accumulate at another precision [12].

**Design problem:** Four signed INT8 products summed into one exact signed dot product. A product covers −16256 to 16384, requires 16 signed bits. Worst positive sum =4×16384=65536; signed 17-bit max=65535, so **18 bits** are required for all inputs. Worst negative sum −65024. Sign-extend products to 18 bits before adding. Compare 4 parallel multipliers/adder tree versus 1 MAC reused four cycles; defer architectural details to weeks 6 and 15.

**AI-collaborative verification:** Ask for signed dot-product candidates. Tests: all pairs (−128,−128)→65536; all (−128,127)→−65024; all zeros→0; mixed signed pairs (2,−3), (−4,5), (1,1), (3,2) → −19. Verify with Python integer math and an explicit two's complement conversion. Students must catch silent truncation and signedness errors even when happy-path tests pass.

**Suggested practice:** Convert input switch patterns; build 8-bit unsigned adder + carry and signed-overflow LED; run 0x7F+1, 0xFF+1, 0x80+0x80, 0+0; do a fixed-point reference calculation.
**Extension:** Gray code encodes consecutive counts so adjacent values differ in one bit; introduce Gray conversion later for CDC, not as ordinary arithmetic.

### Fixed-point arithmetic is integer hardware plus an agreed scale

Use the convention that a signed W-bit raw value R represents R/2^F. For W=8 and F=4 the step is 0.0625 and range is −8 to 7.9375. The pattern 0xEC has raw value −20, hence −1.25. Adding two values of the same scale requires a widened sum; multiplying two raw values produces a 16-bit signed product with eight fractional bits. To return to F=4, shift four bits with a specified rounding rule. An arithmetic right shift rounds negative values toward negative infinity; truncation toward zero differs.

Example: 1.5 (raw 24) × (−0.75) (raw −12) = raw −288 at F=8, represented by 16'hFEE0; after shifting by 4 the raw value is −18, or −1.125. For 0.1, raw 1.6 rounds to 2, representing 0.125. With nearest rounding, error ≤ 0.5 LSB before clipping.

![Fixed point multiplication and requantization](fig_quant.svg)

*Figure 2. Keep the full product and align the binary point before range-checking and clipping. A bit slice without a signedness or rounding convention is ambiguous.*

```systemverilog
module q44_mul(input logic signed [7:0] a,b,
              output logic signed [7:0] y);
    logic signed [15:0] p, scaled;
    always_comb begin
        p = a*b;                    // F=8, exact 16-bit product
        scaled = p >>> 4;           // floor, F=4
        if (scaled > 16'sd127) y = 8'sd127;
        else if (scaled < -16'sd128) y = 8'sh80;
        else y = scaled[7:0];
    end
endmodule
```

Test negative fractional products, extreme range, zero, maximum positive, and values whose scaled product exceeds +127 or falls below −128. Saturation is a contract, not an automatic property of Verilog arithmetic.

AI inferencing often stores data and weights in compact formats, multiplies them, then accumulates into a wider value. For four signed 8-bit terms, each product is signed 16 bits; an 18-bit signed accumulator safely represents all sums of four. For asymmetric quantization with scale s and zero point z, real x≈s(q−z), so zero point must be taken into account. Low-precision arithmetic saves storage/bandwidth, but quantization errors and saturation must be evaluated on the workload. Distinguish integer INT8 from floating-point formats; a four-bit format is not automatically a signed fixed-point integer.

**Practice.** For eight unsigned 12-bit ADC samples, maximum sum 8×4095=32760, needing 15 bits. For a power-of-two count the floored mean is a right shift by three; use wider arithmetic before shifting.

## References and further reading

- [12] NVIDIA, [Blackwell architecture technical overview](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief?ncid=no-ncid); [Tensor Cores](https://www.nvidia.com/en-us/data-center/tensor-cores/). Use as a real product case study without requiring hardware or relying on unverified 2027 specifications.


*2026 teaching emphasis: Arithmetic conversion and bit widths, SV vector operations, signed arithmetic and number-system labs.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

