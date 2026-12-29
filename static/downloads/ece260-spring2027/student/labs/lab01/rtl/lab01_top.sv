`timescale 1ns/1ps
module lab01_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
 wire rst; reset_sync rs(clk,btn[0],rst);
 wire y;lab01_core core(sw[1],sw[0],y);
 assign led={13'b0,sw[1:0],y};
 hex_display disp(clk,rst,{13'b0,sw[1:0],y},seg,an,dp);
endmodule
