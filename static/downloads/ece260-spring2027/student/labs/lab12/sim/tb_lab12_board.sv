`timescale 1ns/1ps
// Optional board-adapter integration test. The original tb_lab12 remains required.
module tb_lab12_board;
reg clk=0;always #5 clk=~clk;
reg [15:0] sw=0;reg [4:0] btn=1;
wire [15:0] led;wire [6:0] seg;wire [3:0] an;wire dp;
lab12_top dut(clk,sw,btn,led,seg,an,dp);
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
 if(led[1:0]!==2'b11) $fatal(1,"expected intentional illegal-instruction halt");
 select_display(0,16'd48);select_display(1,16'hffff);
 select_display(2,16'd12);select_display(3,16'd11);
 select_display(6,16'd0);
 @(negedge clk);btn=1;repeat(5) @(negedge clk);
 if(dut.rst!==1) $fatal(1,"reset conditioner did not assert");
 btn=0;repeat(250) @(negedge clk);
 select_display(3,16'd11);
 $display("PASS lab12 board adapter");$finish;
end
initial begin #10000;$fatal(1,"board adapter watchdog");end
endmodule
