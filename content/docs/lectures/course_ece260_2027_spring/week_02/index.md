---
draft: false
title: 'Week 02: Number systems, arithmetic and quantization'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Jan 20, 22 (Jan 18 holiday) | Theme:** Bits have no meaning until a representation is defined.

## Connection to the course

- **Bring forward:** Week 1 established truth tables, concurrent RTL and the need to specify bit widths.
- **This week:** Give the same bit pattern an explicit numeric meaning, then preserve that meaning through arithmetic, scaling and HDL operations.
- **Next connection:** The width rules return in [Week 6 arithmetic circuits](../week_06/) and the dot-product system later in the course. Week 3 connects the logic abstraction to transistors.

### Learning goals

- Convert binary, hexadecimal and decimal values; distinguish signed overflow from unsigned carry.
- Extend, truncate, round and saturate values according to an explicit representation.
- Compute fixed-point products and safe accumulation widths, and explain what low precision changes in AI arithmetic.

## Wednesday Jan 20 — Binary, hexadecimal, signed arithmetic

### Place value and conversion

A positional number in radix r is the sum of each digit times its power of r. For example, binary 101101.101 is 32+8+4+1+1/2+1/8 = 45.625. Hexadecimal groups four bits per digit; 1101 0110 is 0xD6. Convert decimal 173 by successive division by 2 (remainders read backward) to 10101101, or by division by 16 to 0xAD.

For unsigned bits, `U = Σ(i=0…N−1) b[i] × 2^i`. For example, `10110110` is 128+32+16+4+2 = 182 = `0xB6`; `0x3A` is 3×16+10 = 58. The prefix `0x` denotes hexadecimal.

To convert decimal 173 to hexadecimal, divide until the quotient is zero and read remainders upward:

| Division | Quotient | Remainder |
|---|---:|---:|
| 173 ÷ 16 | 10 | 13 = D |
| 10 ÷ 16 | 0 | 10 = A |

Thus 173 = `0xAD` = `1010 1101`. Division by 2 uses the same remainder method for binary. To convert back, add the weights of the 1 bits.

### Signed and unsigned interpretations

N bits have `2^N` codes. Unsigned interpretation gives the range 0 through `2^N-1`. In two’s complement the most significant bit has negative weight:

`S = −b[N−1] × 2^(N−1) + Σ(i=0…N−2) b[i] × 2^i`.

The signed range is `-2^(N-1)` through `2^(N-1)-1`. Thus `0xB6` as signed eight-bit data is 182−256 = −74. The bits have not changed; their interpretation has.

![Bit pattern, weights and interpretations](fig_numbers.svg)

*Figure 1. The bits 11010110 represent 214 unsigned or −42 signed in two's complement. The bits themselves have not changed.*

| Representation, 8 bits | Range | Meaning of 10000000 |
|---|---|---|
| Unsigned | 0…255 | 128 |
| Sign magnitude | −127…127 (two zeros) | Negative zero |
| Ones' complement | −127…127 (two zeros) | −127 |
| Two's complement | −128…127 | −128 |

Two's complement uses the negative weight of the MSB. Evaluate the actual bit weights, not just the apparent sign. To negate 42 = 00101010, complement and add one → 11010110. Negating 0x80 in eight bits returns 0x80 because +128 does not fit.

To negate 18 in eight bits, complement `00010010` and add one: `11101101 + 1 = 11101110` (−18). Perform the complement and addition within the chosen width; signed interpretation determines the resulting value.

### Worked arithmetic: carry is not overflow

For four-bit addition, `0111 + 0011 = 1010`. Unsigned 7+3=10 fits and has no carry-out. Signed 7+3 overflows because `1010` represents −6. Conversely, `1100 + 0101 = 1_0001`: unsigned 12+5 needs a carry, while signed −4+5=1 does not overflow.

| A | B | 8-bit result | Carry out | Signed overflow |
|---|---|---|---:|---:|
| 0x7F (+127) | 0x01 (+1) | 0x80 | 0 | 1 |
| 0xFF (−1) | 0x01 (+1) | 0x00 | 1 | 0 |
| 0x80 (−128) | 0xFF (−1) | 0x7F | 1 | 1 |
| 0x20 (+32) | 0x10 (+16) | 0x30 | 0 | 0 |

Addition wraps modulo 256 if the result is truncated. Signed overflow occurs when both inputs have the same sign and the result has a different sign. The carry-out reflects *unsigned* range; for subtraction by A+~B+1, carry-out=1 indicates no unsigned borrow.

Subtraction 5−9 in eight bits: `00000101 + 11110111 = 11111100` = −4 signed, 252 unsigned.

For subtraction A−B, signed overflow occurs when the operand signs differ and the result sign differs from A. Carry-out and signed overflow answer different questions.

```systemverilog
module arithmetic_flags(input logic [7:0] a,b,
    output logic [7:0] sum,
    output logic carry, overflow);
    assign {carry,sum} = {1'b0,a}+{1'b0,b};
    assign overflow = ~(a[7]^b[7]) & (sum[7]^a[7]);
endmodule
```

### Extension, truncation and literal widths

Copy the sign into every new high bit when sign-extending. For example, `8'hD6` becomes `16'hFFD6`; zero extension instead gives `16'h00D6`.

Zero extension preserves an unsigned value: `8'b11110000` becomes `16'h00F0` = 240. Sign extension preserves a signed value: the same eight bits interpreted as −16 become `16'hFFF0`.

Truncation reduces the encoded integer modulo `2^n`; saturation limits it to the chosen representable range. Widen **before** computing if all result bits must be preserved. Assigning a narrow intermediate and widening afterward cannot recover a lost carry.

```systemverilog
logic [7:0] a, b;
logic [8:0] total;
assign total = {1'b0,a} + {1'b0,b};
```

**Quick check:** 0x80 as signed 8-bit = −128; unsigned =128. 8-bit 0xFF + 1 wraps to 0. Require students distinguish target width from mathematical result.

### SystemVerilog vector operations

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

### Define the fixed-point scale

Let signed W-bit raw integer R represent `R/2^F`. With W=8 and F=4, the step is 0.0625 and the range is −8 through 7.9375. This definition avoids ambiguity in Q-format naming. For example, `0xEC` has raw value −20, hence represents −1.25.

Adding values of the same scale requires a widened raw sum. Multiplying two eight-bit raw values produces a signed 16-bit result with eight fractional bits. Returning to four fractional bits requires rescaling and an explicit rounding policy.

### Worked products and rounding

For 2.375 × (−1.5), the raw operands are 38 (`0x26`) and −24 (`0xE8`). Their product is −912 at F=8, representing −3.5625. Rescaling by 16 gives raw −57 at F=4 exactly.

For 1.5 × (−0.75), the raw operands are 24 and −12. Their product is −288 (`16'hFEE0`) at F=8. Rescaling gives raw −18 at F=4, representing −1.125.

An arithmetic right shift of a negative signed value rounds toward negative infinity, which differs from truncation toward zero. Nearest rounding is another policy: 0.1 has ideal raw value 1.6, rounded to 2, so it is represented by 0.125. Nearest-rounding error is at most half an LSB before clipping.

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

### Quantization in AI arithmetic

With scale s=0.1 and zero point 0, use `q = clip(round(x/s), −128, 127)` and reconstructed value `x_hat = s·q`. Then x=0.26 maps to 3 and reconstructs as 0.3 (error +0.04); x=20 saturates at 127 and reconstructs as 12.7.

For asymmetric quantization, `x≈ s(q-z)`, so the zero point z must be included. Compact formats can reduce storage and bandwidth, but require calibration or training and workload accuracy tests. Saturation and quantization error must be measured.

INT8 is an integer format. FP16, BF16, FP8 and FP4 use exponent/fraction representations with different range and precision; FP4 is not a four-bit integer. Vendor tensor operations can accumulate in a different precision [12].

### EdgeDot-4: exact width for four signed products

**EdgeDot-4** is our recurring example: sum four products of signed eight-bit inputs. One product ranges from −16256 to 16384 and needs 16 signed bits. Four products range from −65024 to +65536. Seventeen signed bits stop at +65535, so the exact result needs **18 signed bits**.

Sign-extend each product to 18 bits before addition. Four parallel multipliers and an adder tree can implement the sum; one multiplier/accumulator can be reused over four cycles. Week 6 develops the arithmetic structures, and later lectures add storage and scheduling.

**AI-collaborative verification:** Ask for signed dot-product candidates. Tests: all pairs (−128,−128)→65536; all (−128,127)→−65024; all zeros→0; mixed signed pairs (2,−3), (−4,5), (1,1), (3,2) → −19. Verify with Python integer math and an explicit two's complement conversion. Students must catch silent truncation and signedness errors even when happy-path tests pass.

### Practice and checks

**Suggested practice:** Convert input switch patterns; build 8-bit unsigned adder + carry and signed-overflow LED; run 0x7F+1, 0xFF+1, 0x80+0x80, 0+0; do a fixed-point reference calculation.

**Extension:** Gray code encodes consecutive counts so adjacent values differ in one bit; introduce Gray conversion later for CDC, not as ordinary arithmetic.

**Practice.** For eight unsigned 12-bit ADC samples, maximum sum 8×4095=32760, needing 15 bits. For a power-of-two count the floored mean is a right shift by three; use wider arithmetic before shifting.

## References and further reading

- [12] NVIDIA, [Blackwell architecture technical overview](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief?ncid=no-ncid); [Tensor Cores](https://www.nvidia.com/en-us/data-center/tensor-cores/). Use as a real product case study without requiring hardware or relying on unverified 2027 specifications.

*2026 teaching emphasis: Arithmetic conversion and bit widths, SV vector operations, signed arithmetic and number-system labs.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
