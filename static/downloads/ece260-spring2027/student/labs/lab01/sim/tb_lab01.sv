`timescale 1ns/1ps
module tb_lab01;
 reg a=0,b=0; wire y; integer k; reg expected;
 lab01_core dut(a,b,y);
 initial begin
   for(k=0;k<4;k=k+1) begin
     {a,b}=k[1:0]; expected=(k==1 || k==2); #10;
     if(y!==expected) $fatal(1,"case %0d expected %b got %b",k,expected,y);
   end
   $display("PASS lab01: all four input combinations");$finish;
 end
 initial begin #1000; $fatal(1,"watchdog");end
endmodule
