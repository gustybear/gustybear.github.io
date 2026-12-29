`timescale 1ns/1ps
module tb_lab02;
 reg [7:0] bits;wire [15:0] z,s;wire u,t;integer k,sv,expected;
 lab02_core dut(bits,z,s,u,t);
 initial begin
   for(k=0;k<256;k=k+1) begin
     bits=k;sv=(k<128)?k:k-256;expected=(sv<0)?65536+sv:sv;#10;
     if(z!==k[15:0] || s!==expected[15:0] || u!==(k<64) || t!==(sv<64))
       $fatal(1,"bits=%h z=%h sign=%h unsigned_lt=%b signed_lt=%b",bits,z,s,u,t);
   end
   $display("PASS lab02: all 256 bit patterns");$finish;
 end
 initial begin #10000;$fatal(1,"watchdog");end
endmodule
