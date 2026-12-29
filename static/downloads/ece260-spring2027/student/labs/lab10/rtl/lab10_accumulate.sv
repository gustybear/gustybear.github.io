// STUDENT FILE: the single missing datapath update.
module lab10_accumulate (
    input wire [15:0] accumulator,shifted_a,
    input wire bit_b,
    output wire [15:0] next_accumulator
);
    // TODO: add the shifted multiplicand exactly when the current multiplier bit is one.
    assign next_accumulator=accumulator;
endmodule
