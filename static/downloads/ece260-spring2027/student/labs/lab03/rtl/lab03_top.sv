`timescale 1ns/1ps
module lab03_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
 wire rst; reset_sync rs(clk,btn[0],rst);
 wire alarm,warning;
 lab03_core core(sw[3],sw[2],sw[1],sw[0],alarm,warning);
 assign led={14'b0,warning,alarm};
 hex_display disp(clk,rst,{10'b0,sw[3:0],warning,alarm},seg,an,dp);
endmodule
