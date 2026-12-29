`timescale 1ns/1ps
// Optional board-adapter integration test. The original tb_lab13 remains required.
module tb_lab13_board;
reg clk=0;always #5 clk=~clk;
reg [15:0] sw=0;reg [4:0] btn=1;
wire [15:0] led;wire [6:0] seg;wire [3:0] an;wire dp;
lab13_top dut(clk,sw,btn,led,seg,an,dp);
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
 if(led[0]!==1) $fatal(1,"pipeline did not halt");
 select_display(0,16'd31);select_display(1,16'd20);
 select_display(2,16'd4);select_display(3,16'd1);
 select_display(4,16'd0);
 @(negedge clk);btn=1;repeat(5) @(negedge clk);
 if(dut.rst!==1) $fatal(1,"reset conditioner did not assert");
 btn=0;repeat(250) @(negedge clk);
 select_display(2,16'd4);
 $display("PASS lab13 board adapter");$finish;
end
initial begin #10000;$fatal(1,"board adapter watchdog");end
endmodule
