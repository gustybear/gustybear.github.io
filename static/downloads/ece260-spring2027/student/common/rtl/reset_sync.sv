`timescale 1ns/1ps
// Supplied synchronous reset conditioner, including startup reset for FPGA.
module reset_sync(input wire clk,raw,output wire rst);
 (* ASYNC_REG="TRUE" *) reg [2:0] stages=3'b111;
 always @(posedge clk) stages<={stages[1:0],raw};
 assign rst=stages[2];
endmodule
