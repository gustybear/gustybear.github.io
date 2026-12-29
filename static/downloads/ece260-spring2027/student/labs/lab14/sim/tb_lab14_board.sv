`timescale 1ns/1ps
// Optional board-adapter integration test. The original tb_lab14 remains required.
module tb_lab14_board;
reg clk=0;always #5 clk=~clk;
reg [15:0] sw=0;reg [4:0] btn=1;
wire [15:0] led;wire [6:0] seg;wire [3:0] an;wire dp;
lab14_top dut(clk,sw,btn,led,seg,an,dp);
task select_display;
 input [2:0] selection;input [15:0] expected;
 begin
  @(negedge clk);sw=selection;
  repeat(4) @(negedge clk);
  if(dut.shown!==expected) $fatal(1,"display selection %0d got %h expected %h",selection,dut.shown,expected);
 end
endtask
initial begin
 repeat(5) @(negedge clk);btn=0;
 repeat(250) @(negedge clk);
 if(!dut.d0 || !dut.d1 || dut.e0 || dut.e1) $fatal(1,"trace incomplete or wrong returned data");
 select_display(0,16'd3);select_display(1,16'd11);
 select_display(2,16'd47);select_display(3,16'd14);
 select_display(4,16'd8);select_display(5,16'd6);
 select_display(6,16'd32);select_display(7,16'd14);
 @(negedge clk);btn=1;repeat(5) @(negedge clk);
 if(dut.rst!==1) $fatal(1,"reset conditioner did not assert");
 btn=0;repeat(250) @(negedge clk);
 select_display(7,16'd14);
 $display("PASS lab14 board adapter");$finish;
end
initial begin #10000;$fatal(1,"board adapter watchdog");end
endmodule
