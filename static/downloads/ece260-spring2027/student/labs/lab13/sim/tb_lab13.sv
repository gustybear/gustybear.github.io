`timescale 1ns/1ps
module tb_lab13;
reg clk=0,rst=1;always #5 clk=~clk;
wire h0,h1,rh0,rh1;wire [31:0] c0,c1,n0,n1,s0,s1,f0,f1,rc0,rc1,rn0,rn1;
lab13_pipeline #(0) p0(clk,rst,h0,c0,n0,s0,f0);
lab13_pipeline #(1) p1(clk,rst,h1,c1,n1,s1,f1);
lab13_reference #(0) r0(clk,rst,rh0,rc0,rn0);
lab13_reference #(1) r1(clk,rst,rh1,rc1,rn1);
integer k,i;
initial begin
 repeat(2) @(negedge clk);rst=0;k=0;
 while(!(h0&&h1&&rh0&&rh1) && k<100) begin
  @(posedge clk);#1;k=k+1;
  if(p0.load_stall && p0.id_valid && (p0.id_pc==16 || p0.id_pc==28))
   $fatal(1,"false stall: unused rs2 immediate field or x0");
 end
 if(!(h0&&h1&&rh0&&rh1)) $fatal(1,"pipeline timeout");
 for(i=0;i<32;i=i+1) begin
  if(p0.regs[i]!==r0.regs[i]) $fatal(1,"dependent program register x%0d got%h expected%h",i,p0.regs[i],r0.regs[i]);
  if(p1.regs[i]!==r1.regs[i]) $fatal(1,"independent program register x%0d",i);
 end
 for(i=0;i<64;i=i+1) begin
  if(p0.memory[i]!==r0.memory[i]) $fatal(1,"dependent memory word%0d got%h expected%h",i,p0.memory[i],r0.memory[i]);
  if(p1.memory[i]!==r1.memory[i]) $fatal(1,"independent memory word%0d",i);
 end
 if(p0.memory[11]!==3 || p0.memory[16]!==18 || p0.memory[14]!==10) $fatal(1,"load-to-store data/base or final store");
 if(p0.memory[13]!==32'h13579bdf || p0.regs[18]!==0) $fatal(1,"wrong path escaped flush");
 if(p0.regs[15]!==3 || p0.regs[0]!==0) $fatal(1,"newest producer or x0");
 if(n0!==20 || s0!==4 || f0!==1 || c0!==31) $fatal(1,"dependent counts got retired=%0d stalls=%0d redirects=%0d cycles=%0d",n0,s0,f0,c0);
 if(n1!==20 || s1!==0 || f1!==0 || c1!==25) $fatal(1,"independent cycle contract");
 $display("dependent retired=%0d cycles=%0d CPI=%0f; independent retired=%0d cycles=%0d CPI=%0f",n0,c0,1.0*c0/n0,n1,c1,1.0*c1/n1);
 $display("PASS lab13");$finish;
end
initial begin #10000;$fatal(1,"watchdog lab13");end
endmodule
