module lab13_interlock(input wire id_valid,ex_valid,ex_is_load,
 input wire [4:0] ex_rd,id_rs1,id_rs2,
 input wire id_uses_rs1,id_uses_rs2,
 output wire stall);
// TODO L13: stall only for a live load whose nonzero destination is
// actually read by the live decoded instruction. Immediate bits are not rs2.
assign stall=1'b0;
endmodule
