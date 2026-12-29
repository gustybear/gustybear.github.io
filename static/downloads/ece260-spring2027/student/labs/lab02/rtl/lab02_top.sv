`timescale 1ns/1ps
module lab02_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
 wire rst; reset_sync rs(clk,btn[0],rst);
 wire [15:0] z,s;wire u,t;
 lab02_core core(sw[7:0],z,s,u,t);
 assign led={6'b0,t,u,sw[7:0]};
 hex_display disp(clk,rst,sw[8]?s:z,seg,an,dp);
endmodule
