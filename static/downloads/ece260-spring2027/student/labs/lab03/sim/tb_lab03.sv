`timescale 1ns/1ps
module tb_lab03;
 reg [3:0] x=0;wire alarm,warning;integer k;
 reg [1:0] expected[0:15];
 lab03_core dut(x[3],x[2],x[1],x[0],alarm,warning);
 initial begin
   // Packed answer is {alarm,entry_warning}; independent truth-table oracle.
   expected[0]=0;expected[1]=1;expected[2]=1;expected[3]=1;
   expected[4]=0;expected[5]=2;expected[6]=2;expected[7]=2;
   expected[8]=2;expected[9]=3;expected[10]=3;expected[11]=3;
   expected[12]=2;expected[13]=2;expected[14]=2;expected[15]=2;
   for(k=0;k<16;k=k+1) begin
     x=k;#10;
     if({alarm,warning}!==expected[k])
       $fatal(1,"input=%b expected=%b got=%b",x,expected[k],{alarm,warning});
   end
   $display("PASS lab03: 16 truth-table rows");$finish;
 end
 initial begin #1000;$fatal(1,"watchdog");end
endmodule
