`timescale 1ns/1ps
module lab02_core(input wire [7:0] bits,
 output wire [15:0] zero_ext,sign_ext,output wire lt_unsigned,lt_signed);
 // TODO: zero extend and sign extend to sixteen bits.
 assign zero_ext=16'h0000;
 assign sign_ext=16'h0000;
 // TODO: compare each interpretation with positive decimal 64.
 assign lt_unsigned=1'b0;
 assign lt_signed=1'b0;
endmodule
