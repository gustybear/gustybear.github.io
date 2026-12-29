module lab12_cpu(input wire clk,rst,
 output reg [31:0] pc, output wire [31:0] instruction,
 output reg halted,illegal_stop, output reg [31:0] cycles,retired);
reg [31:0] regs[0:31];
reg [31:0] memory[0:63];
wire rw,mr,mw,mtr,asrc,br,sub,ill;
wire [31:0] imm;
wire [4:0] rs1=instruction[19:15],rs2=instruction[24:20],rd=instruction[11:7];
wire [31:0] a=(rs1==0)?0:regs[rs1];
wire [31:0] b=(rs2==0)?0:regs[rs2];
wire [31:0] operand=asrc?imm:b;
wire [31:0] alu=sub?(a-operand):(a+operand);
wire address_fault=(mr||mw) && (alu[1:0]!=0 || alu>=256);
lab12_rom rom(pc,instruction);
lab12_decode decoder(instruction,rw,mr,mw,mtr,asrc,br,sub,ill,imm);
integer i;
always @(posedge clk) begin
 if(rst) begin
  pc<=0;halted<=0;illegal_stop<=0;cycles<=0;retired<=0;
  for(i=0;i<32;i=i+1) regs[i]<=0;
  for(i=0;i<64;i=i+1) memory[i]<=0;
  memory[1]<=32'ha5a5a5a5;
 end else if(!halted) begin
  cycles<=cycles+1;
  if(ill || address_fault || (br && a==b && ((pc+imm)&3)!=0)) begin
   halted<=1;illegal_stop<=1; // no register or memory side effect
  end else begin
   if(mw) memory[alu[7:2]]<=b;
   if(rw && rd!=0) regs[rd]<=mtr?memory[alu[7:2]]:alu;
   pc<=(br && a==b)?pc+imm:pc+4;
   retired<=retired+1;
  end
 end
end
endmodule
