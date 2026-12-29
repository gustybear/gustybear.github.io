`timescale 1ns/1ps
module tb_lab12;
reg clk=0,rst=1;always #5 clk=~clk;
wire [31:0] pc,instruction,cycles,retired;wire halted,illegal_stop;
lab12_cpu dut(clk,rst,pc,instruction,halted,illegal_stop,cycles,retired);
reg [31:0] probe=0;wire rw,mr,mw,mtr,asrc,br,sub,ill;wire [31:0] imm;
lab12_decode dec(probe,rw,mr,mw,mtr,asrc,br,sub,ill,imm);
integer k;
initial begin
 repeat(2) @(negedge clk);rst=0;
 k=0;
 while(!halted && k<40) begin
  @(posedge clk);#1;k=k+1;
  $display("trace cycle=%0d next_pc=%0d retired=%0d halt=%0b",cycles,pc,retired,halted);
 end
 if(!halted) $fatal(1,"processor timeout");
 if(pc!==48 || !illegal_stop) $fatal(1,"expected unsupported-instruction stop at byte PC48");
 if(retired!==11 || cycles!==12) $fatal(1,"cycle contract: expected 11 retired,12 cycles");
 if(dut.regs[0]!==0 || dut.regs[1]!==32'hfffffff9) $fatal(1,"x0/negative immediate");
 if(dut.regs[3]!==32'hfffffffc || dut.regs[4]!==10 || dut.regs[5]!==32'hfffffffc) $fatal(1,"arithmetic/load");
 if(dut.regs[6]!==42 || dut.memory[0]!==32'hfffffffc || dut.memory[2]!==42) $fatal(1,"store or untaken branch");
 if(dut.memory[1]!==32'ha5a5a5a5 || dut.memory[3]!==0) $fatal(1,"taken branch or instruction after stop leaked side effect");
 @(negedge clk);probe=32'hfff00293;#1;
 if(ill || !rw || !asrc || mr || mw || br || imm!==32'hffffffff) $fatal(1,"ADDI -1 decode");
 @(negedge clk);probe=32'h00101293;#1; // SLLI is outside this teaching subset.
 if(!ill || rw || mw || mr || br) $fatal(1,"unsupported funct3 must have no side effects");
 @(negedge clk);probe=32'hffffffff;#1;
 if(!ill || rw || mw || mr || br) $fatal(1,"illegal default controls");
 $display("PASS lab12");$finish;
end
initial begin #10000;$fatal(1,"watchdog lab12");end
endmodule
